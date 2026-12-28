#!/usr/bin/env node
import crypto from "node:crypto";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const RAW_DIR = path.join(ROOT, "fotos-bruto");
const OUTPUT_MEDIA_DIR = path.join(ROOT, "public", "recursos", "media");
const CATALOG_PATH = path.join(ROOT, "src", "data", "media.json");
const ENV_LOCAL_PATH = path.join(ROOT, ".env.local");
const GITIGNORE_PATH = path.join(ROOT, ".gitignore");

const SUPPORTED_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const HEIC_EXTS = new Set([".heic", ".heif"]);
const VALID_CATEGORIES = new Set([
  "pista_azul",
  "obstaculos",
  "fondo_pista",
  "campeonato",
  "cross_ruta",
  "retrato",
  "equipo",
  "otro",
]);

const DEFAULT_MAX_API_CALLS = 80;
const API_DELAY_MS = 1500;
const MIN_QUALITY_EXPORT = 6;
const MAX_RETRY_429 = 3;

function parseCliArgs(argv) {
  let dryRun = false;
  let force = false;
  let maxCalls = DEFAULT_MAX_API_CALLS;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--force") {
      force = true;
    } else if (arg === "--max") {
      const next = argv[i + 1];
      if (!next || !/^\d+$/.test(next) || Number(next) <= 0) {
        throw new Error(
          'Valor inválido para --max. Usa un entero positivo (ejemplo: --max 80).',
        );
      }
      maxCalls = Number(next);
      i++;
    } else if (arg.startsWith("--max=")) {
      const rawVal = arg.slice(6);
      if (!/^\d+$/.test(rawVal) || Number(rawVal) <= 0) {
        throw new Error(
          'Valor inválido para --max. Usa un entero positivo (ejemplo: --max=80).',
        );
      }
      maxCalls = Number(rawVal);
    }
  }

  return { dryRun, force, maxCalls };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Elimina cualquier rastro de la clave API antes de imprimir logs o errores.
 */
function redactSecret(text, secret) {
  let safe = String(text ?? "");
  if (secret && secret.length > 0) {
    safe = safe.split(secret).join("[REDACTED]");
  }
  safe = safe.replace(/(key=)[^&\s"']+/gi, "$1[REDACTED]");
  safe = safe.replace(/(AIza[0-9A-Za-z_-]{10,})/g, "[REDACTED]");
  return safe;
}

/**
 * Verifica que .gitignore ignore explícitamente .env.local (o .env*).
 */
function assertEnvLocalIgnoredByGit() {
  if (!fs.existsSync(GITIGNORE_PATH)) {
    console.error(
      "❌ Seguridad: no existe .gitignore en la raíz del proyecto. Abortando para proteger tus claves.",
    );
    process.exit(1);
  }

  const lines = fs
    .readFileSync(GITIGNORE_PATH, "utf8")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith("#"));

  const ignoresEnvLocal = lines.some((pattern) => {
    const cleaned = pattern.replace(/^\//, "");
    return (
      cleaned === ".env.local" ||
      cleaned === ".env*" ||
      cleaned === ".env.*" ||
      cleaned === "*.local"
    );
  });

  if (!ignoresEnvLocal) {
    console.error(
      "❌ Seguridad: .env.local no figura en .gitignore. Añade .env.local (o .env*) a .gitignore antes de ejecutar este script.",
    );
    process.exit(1);
  }
}

/**
 * Parsea .env.local directamente sin dependencias externas y exige GEMINI_API_KEY en .env.local.
 */
function loadAndValidateEnvLocal() {
  if (!fs.existsSync(ENV_LOCAL_PATH)) {
    console.error(
      "❌ Falta el archivo .env.local en la raíz del proyecto. Crea .env.local con GEMINI_API_KEY antes de continuar.",
    );
    process.exit(1);
  }

  const parsed = {};
  const content = fs.readFileSync(ENV_LOCAL_PATH, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const cleaned = line.startsWith("export ") ? line.slice(7).trim() : line;
    const eqIndex = cleaned.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = cleaned.slice(0, eqIndex).trim();
    let value = cleaned.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    parsed[key] = value;
  }

  const apiKey = parsed.GEMINI_API_KEY?.trim() ?? "";
  if (!apiKey) {
    console.error(
      "❌ Falta GEMINI_API_KEY en .env.local. Añade tu clave en .env.local y vuelve a ejecutar el comando.",
    );
    process.exit(1);
  }

  const model =
    parsed.GEMINI_MODEL?.trim() ||
    process.env.GEMINI_MODEL?.trim() ||
    "gemini-flash-latest";

  return { apiKey, model };
}

function normalizeText(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function slugify(value) {
  return normalizeText(value)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

function computeSourceHash(relPath, size, mtimeMs) {
  return crypto
    .createHash("sha1")
    .update(`${relPath}|${size}|${Math.trunc(mtimeMs)}`)
    .digest("hex")
    .slice(0, 16);
}

function getOrientation(width, height) {
  const ratio = width / Math.max(1, height);
  if (ratio > 1.08) return "landscape";
  if (ratio < 0.92) return "portrait";
  return "square";
}

function sanitizeFocalPoint(value) {
  if (typeof value !== "string") return "50% 30%";
  const match = value.trim().match(/^(\d{1,3})%\s+(\d{1,3})%$/);
  if (!match) return "50% 30%";
  const x = Math.max(0, Math.min(100, Number(match[1])));
  const y = Math.max(0, Math.min(100, Number(match[2])));
  return `${x}% ${y}%`;
}

async function scanRawDirectory(dir, baseDir = dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  const entries = await fsp.readdir(dir, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));

  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await scanRawDirectory(fullPath, baseDir, results);
      continue;
    }

    const ext = path.extname(entry.name).toLowerCase();
    const relPath = path.relative(baseDir, fullPath).split(path.sep).join("/");

    if (HEIC_EXTS.has(ext)) {
      console.warn(
        `⚠️  Archivo HEIC omitido (conviértelo a JPG/PNG para analizarlo): fotos-bruto/${relPath}`,
      );
      continue;
    }

    if (!SUPPORTED_EXTS.has(ext)) continue;

    const folderDir = path.dirname(relPath);
    const folder = folderDir === "." ? "General" : folderDir;
    const stat = await fsp.stat(fullPath);

    results.push({
      fullPath,
      relPath,
      folder,
      size: stat.size,
      mtimeMs: stat.mtimeMs,
      sourceHash: computeSourceHash(relPath, stat.size, stat.mtimeMs),
    });
  }

  return results;
}

async function readExistingCatalog() {
  try {
    const raw = await fsp.readFile(CATALOG_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return {
      updatedAt: parsed.updatedAt ?? null,
      slots: {
        galeria: Array.isArray(parsed.slots?.galeria)
          ? parsed.slots.galeria
          : [],
        ...(parsed.slots ?? {}),
      },
      items: Array.isArray(parsed.items) ? parsed.items : [],
    };
  } catch {
    return {
      updatedAt: null,
      slots: { galeria: [] },
      items: [],
    };
  }
}

async function callGeminiVision({
  apiKey,
  model,
  jpegBase64,
  folder,
  fileName,
  budget,
}) {
  // Usa la cabecera x-goog-api-key para que la clave nunca aparezca en URLs ni trazas
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model,
  )}:generateContent`;

  const prompt = [
    "Eres un editor gráfico deportivo para la web oficial de Deriman Santos Santana (atleta español sub-23 de 3000 m obstáculos, club Tenerife CajaCanarias).",
    `Contexto real de la carpeta donde el atleta guardó esta foto: "${folder}" (archivo: "${fileName}").`,
    "Analiza la imagen con criterio editorial sobrio (estilo On Running / Nike) y responde EXCLUSIVAMENTE con un JSON válido con estas claves exactas:",
    "{",
    '  "category": "pista_azul" | "obstaculos" | "fondo_pista" | "campeonato" | "cross_ruta" | "retrato" | "equipo" | "otro",',
    '  "qualityScore": número entero del 1 al 10 evaluando nitidez real, luz, foco y encuadre deportivo (sé exigente: 8-10 solo fotos nítidas y bien compuestas; <=5 fotos borrosas, movidas o mal encuadradas),',
    '  "isMainSubject": booleano indicando si el atleta protagonista destaca con claridad en la escena,',
    '  "focalPoint": posición CSS object-position en porcentajes "X% Y%" (ej. "50% 25%") para no cortar la cabeza ni la acción principal en recortes,',
    '  "alt": descripción sobria y precisa en español de lo que se ve (máx 110 caracteres),',
    '  "caption": pie de foto breve y editorial en español (máx 65 caracteres).',
    "}",
    "REGLAS ESTRICTAS: Nunca inventes marcas, tiempos, posiciones ni fechas que no aparezcan en el nombre de la carpeta. Nada de exageraciones ni tono publicitario.",
  ].join("\n");

  const body = {
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inline_data: {
              mime_type: "image/jpeg",
              data: jpegBase64,
            },
          },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.2,
    },
  };

  for (let attempt = 0; attempt <= MAX_RETRY_429; attempt++) {
    if (budget.used >= budget.max) {
      const limitErr = new Error("MAX_API_CALLS_REACHED");
      limitErr.code = "MAX_API_CALLS_REACHED";
      throw limitErr;
    }

    budget.used += 1;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(body),
    });

    if (res.status === 429 || res.status === 503) {
      if (attempt === MAX_RETRY_429 || budget.used >= budget.max) {
        const errText = redactSecret(await res.text(), apiKey);
        throw new Error(`HTTP ${res.status} tras reintentos: ${errText}`);
      }
      const retryAfterHeader = res.headers.get("retry-after");
      const waitMs = retryAfterHeader
        ? Math.max(5000, Number(retryAfterHeader) * 1000)
        : 15000 * (attempt + 1);
      console.warn(
        `⏳ Límite de tasa (${res.status}) en "${fileName}". Esperando ${Math.round(
          waitMs / 1000,
        )} s antes de reintentar...`,
      );
      await sleep(waitMs);
      continue;
    }

    if (
      res.status === 400 ||
      res.status === 401 ||
      res.status === 403 ||
      res.status === 404
    ) {
      const errText = redactSecret(await res.text(), apiKey);
      const fatalErr = new Error(`Gemini API HTTP ${res.status}: ${errText}`);
      fatalErr.code = "FATAL_API_ERROR";
      fatalErr.status = res.status;
      throw fatalErr;
    }

    if (!res.ok) {
      const errText = redactSecret(await res.text(), apiKey);
      throw new Error(`Gemini API HTTP ${res.status}: ${errText}`);
    }

    const payload = await res.json();
    const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      throw new Error("Respuesta vacía de Gemini API.");
    }

    const cleaned = rawText
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/, "");
    const parsed = JSON.parse(cleaned);

    const category = VALID_CATEGORIES.has(parsed.category)
      ? parsed.category
      : "otro";
    const scoreRaw = Number(parsed.qualityScore);
    const qualityScore = Number.isFinite(scoreRaw)
      ? Math.max(1, Math.min(10, Math.round(scoreRaw)))
      : 5;

    return {
      category,
      qualityScore,
      isMainSubject: Boolean(parsed.isMainSubject),
      focalPoint: sanitizeFocalPoint(parsed.focalPoint),
      alt:
        typeof parsed.alt === "string" && parsed.alt.trim()
          ? parsed.alt.trim().slice(0, 140)
          : `Deriman Santos en ${folder}`,
      caption:
        typeof parsed.caption === "string" && parsed.caption.trim()
          ? parsed.caption.trim().slice(0, 90)
          : folder,
    };
  }

  throw new Error("No se pudo completar la llamada a Gemini.");
}

function buildUniqueId(relPath, usedIds) {
  const withoutExt = relPath.replace(/\.[^.]+$/, "");
  const base = slugify(withoutExt) || "foto";
  let candidate = base;
  let counter = 2;
  while (usedIds.has(candidate)) {
    candidate = `${base}-${counter}`;
    counter++;
  }
  usedIds.add(candidate);
  return candidate;
}

function pickBest(items, scorer) {
  let best = null;
  let bestScore = -Infinity;
  for (const item of items) {
    const score = scorer(item);
    if (score === null) continue;
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }
  return best;
}

function assignSlots(exportedItems, previousSlots, previousById) {
  const validItems = exportedItems.filter((item) => !item.rejected);
  const byId = new Map(validItems.map((item) => [item.id, item]));

  const resolveManualSlot = (slotName) => {
    const prevId = previousSlots?.[slotName];
    if (!prevId) return undefined;
    const item = byId.get(prevId);
    const prevMeta = previousById.get(prevId);
    if (item && (item.manualOverride || prevMeta?.manualOverride)) {
      return item.id;
    }
    return undefined;
  };

  const folderNorm = (item) => normalizeText(item.folder);

  const heroId =
    resolveManualSlot("hero") ??
    pickBest(validItems, (item) => {
      const f = folderNorm(item);
      let s = item.qualityScore * 2;
      if (item.category === "pista_azul") s += 5;
      if (f.includes("anoeta")) s += 4.5;
      if (item.isMainSubject) s += 3;
      if (item.orientation === "landscape") s += 1.5;
      if (item.orientation === "portrait") s += 0.8;
      return s;
    })?.id;

  const anoeta3000Id =
    resolveManualSlot("anoeta3000") ??
    pickBest(validItems, (item) => {
      const f = folderNorm(item);
      const isAnoeta = f.includes("anoeta") || item.category === "pista_azul";
      if (!isAnoeta) return null;
      let s = item.qualityScore * 2;
      if (f.includes("anoeta")) s += 5;
      if (item.isMainSubject) s += 2.5;
      if (item.id !== heroId) s += 0.6;
      return s;
    })?.id;

  const obstaculos3000Id =
    resolveManualSlot("obstaculos3000") ??
    pickBest(validItems, (item) => {
      const f = folderNorm(item);
      const matchesFolder =
        f.includes("obstac") ||
        f.includes("ria") ||
        f.includes("valla") ||
        f.includes("liga") ||
        f.includes("jornada");
      if (item.category !== "obstaculos" && !matchesFolder) return null;
      let s = item.qualityScore * 2;
      if (item.category === "obstaculos") s += 6;
      if (matchesFolder) s += 3;
      if (item.isMainSubject) s += 2.5;
      return s;
    })?.id;

  const fondo5000Id =
    resolveManualSlot("fondo5000") ??
    pickBest(validItems, (item) => {
      const f = folderNorm(item);
      const is5000 = f.includes("5000");
      if (!is5000 && item.category !== "fondo_pista") return null;
      let s = item.qualityScore * 2;
      if (is5000) s += 6;
      if (item.category === "fondo_pista") s += 2.5;
      if (item.isMainSubject) s += 2;
      return s;
    })?.id;

  const nacionalSub23Id =
    resolveManualSlot("nacionalSub23") ??
    pickBest(validItems, (item) => {
      const f = folderNorm(item);
      const isSub23 =
        f.includes("sub 23") ||
        f.includes("sub23") ||
        f.includes("sub-23") ||
        f.includes("campeonato") ||
        f.includes("nacional");
      if (!isSub23 && item.category !== "campeonato") return null;
      let s = item.qualityScore * 2;
      if (isSub23) s += 6;
      if (item.category === "campeonato") s += 2;
      if (item.isMainSubject) s += 2;
      return s;
    })?.id;

  const marcasPerfilId =
    resolveManualSlot("marcasPerfil") ??
    pickBest(validItems, (item) => {
      let s = item.qualityScore * 2;
      if (item.isMainSubject) s += 4;
      if (item.category === "retrato") s += 3.5;
      if (
        item.category === "obstaculos" ||
        item.category === "pista_azul" ||
        item.category === "campeonato"
      ) {
        s += 2;
      }
      if (item.category === "equipo") s -= 3;
      if (item.orientation === "portrait" || item.orientation === "square") {
        s += 1.2;
      }
      if (item.id !== heroId) s += 1.5;
      return s;
    })?.id;

  const galleryPool = validItems
    .filter((item) => item.id !== heroId)
    .sort(
      (a, b) =>
        b.qualityScore +
        (b.isMainSubject ? 1.5 : 0) -
        (a.qualityScore + (a.isMainSubject ? 1.5 : 0)),
    );

  const galeria = [];
  const usedFolders = new Set();
  const usedIds = new Set();

  for (const item of galleryPool) {
    if (galeria.length >= 8) break;
    if (!usedFolders.has(item.folder)) {
      galeria.push(item.id);
      usedFolders.add(item.folder);
      usedIds.add(item.id);
    }
  }
  for (const item of galleryPool) {
    if (galeria.length >= 8) break;
    if (!usedIds.has(item.id)) {
      galeria.push(item.id);
      usedIds.add(item.id);
    }
  }

  return {
    ...(heroId ? { hero: heroId } : {}),
    ...(anoeta3000Id ? { anoeta3000: anoeta3000Id } : {}),
    ...(obstaculos3000Id ? { obstaculos3000: obstaculos3000Id } : {}),
    ...(fondo5000Id ? { fondo5000: fondo5000Id } : {}),
    ...(nacionalSub23Id ? { nacionalSub23: nacionalSub23Id } : {}),
    ...(marcasPerfilId ? { marcasPerfil: marcasPerfilId } : {}),
    galeria,
  };
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function main() {
  const { dryRun, force, maxCalls } = parseCliArgs(process.argv.slice(2));

  // Comprobaciones estrictas de seguridad antes de procesar nada
  assertEnvLocalIgnoredByGit();
  const { apiKey, model } = loadAndValidateEnvLocal();

  await fsp.mkdir(RAW_DIR, { recursive: true });
  await fsp.mkdir(OUTPUT_MEDIA_DIR, { recursive: true });

  const files = await scanRawDirectory(RAW_DIR);
  if (files.length === 0) {
    console.log(
      "ℹ️  No se encontraron fotos (.jpg, .jpeg, .png, .webp) en fotos-bruto/.",
    );
    console.log(
      "   Copia tus carpetas originales en fotos-bruto/ y vuelve a ejecutar npm run analizar-fotos.",
    );
    return;
  }

  const existingCatalog = await readExistingCatalog();
  const existingByHash = new Map(
    existingCatalog.items.map((item) => [item.sourceHash, item]),
  );
  const existingById = new Map(
    existingCatalog.items.map((item) => [item.id, item]),
  );

  const isCachedAndReady = (file) => {
    if (force) return false;
    const prev = existingByHash.get(file.sourceHash);
    if (!prev) return false;
    const diskPath = path.join(ROOT, "public", prev.publicPath.replace(/^\//, ""));
    return fs.existsSync(diskPath);
  };

  const pendingFiles = files.filter((f) => !isCachedAndReady(f));
  const cachedFilesCount = files.length - pendingFiles.length;

  // Modo simulación (--dry-run): cero llamadas a Gemini, cero escrituras
  if (dryRun) {
    const byFolderCounts = new Map();
    for (const f of pendingFiles) {
      byFolderCounts.set(f.folder, (byFolderCounts.get(f.folder) ?? 0) + 1);
    }

    const willRunNow = Math.min(pendingFiles.length, maxCalls);
    const remainingAfterLimit = Math.max(0, pendingFiles.length - maxCalls);

    console.log("==========================================");
    console.log("MODO SIMULACIÓN (--dry-run) — SIN LLAMADAS A GEMINI");
    console.log("==========================================");
    console.log(`Modelo configurado   : ${model}`);
    console.log(`Límite duro (--max)  : ${maxCalls} llamadas API por ejecución`);
    console.log(`Fotos totales        : ${files.length}`);
    console.log(`Ya cacheadas (skip)  : ${cachedFilesCount}`);
    console.log(`Fotos nuevas         : ${pendingFiles.length}`);
    console.log(
      `Se analizarían ahora : ${willRunNow}${
        remainingAfterLimit > 0
          ? ` (${remainingAfterLimit} quedarían para la siguiente ejecución)`
          : ""
      }`,
    );

    if (pendingFiles.length > 0) {
      console.log("\nDesglose por carpeta:");
      for (const [folder, count] of byFolderCounts) {
        console.log(`  • ${folder}: ${count} foto(s)`);
      }
    }

    console.log("\nNo se realizó ninguna llamada a la API ni se modificó media.json.");
    return;
  }

  console.log(
    `📸 Encontradas ${files.length} fotos en fotos-bruto/ (${pendingFiles.length} nuevas, ${cachedFilesCount} en caché, modelo: ${model}, límite: ${maxCalls} llamadas${
      force ? ", --force" : ""
    }).`,
  );

  const usedIds = new Set();
  for (const existing of existingCatalog.items) {
    usedIds.add(existing.id);
  }

  const evaluated = [];
  const budget = { used: 0, max: maxCalls };
  let analyzedNow = 0;
  let reusedCount = 0;
  let hitRateCap = false;
  let remainingUnprocessed = 0;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const prev = existingByHash.get(file.sourceHash);

    if (isCachedAndReady(file) && prev) {
      evaluated.push({
        file,
        item: prev,
        alreadyExported: true,
      });
      reusedCount++;
      continue;
    }

    if (budget.used >= budget.max) {
      hitRateCap = true;
      remainingUnprocessed = files
        .slice(i)
        .filter((f) => !isCachedAndReady(f)).length;
      // Conserva los items ya cacheados que queden más adelante en la lista
      for (let j = i; j < files.length; j++) {
        const laterFile = files[j];
        const laterPrev = existingByHash.get(laterFile.sourceHash);
        if (isCachedAndReady(laterFile) && laterPrev) {
          evaluated.push({
            file: laterFile,
            item: laterPrev,
            alreadyExported: true,
          });
          reusedCount++;
        }
      }
      console.warn(
        `\n🛑 Límite máximo de ${budget.max} llamadas a la API alcanzado. Deteniendo análisis y guardando progreso (${remainingUnprocessed} foto(s) pendiente(s) para la próxima ejecución).`,
      );
      break;
    }

    const id = prev?.id ? prev.id : buildUniqueId(file.relPath, usedIds);

    console.log(
      `🔎 [${budget.used + 1}/${budget.max} API | ${i + 1}/${files.length}] Analizando "${file.relPath}" (carpeta: ${file.folder})...`,
    );

    try {
      const thumbResult = await sharp(file.fullPath)
        .rotate()
        .resize({
          width: 768,
          height: 768,
          fit: "inside",
          withoutEnlargement: true,
        })
        .jpeg({ quality: 75 })
        .toBuffer({ resolveWithObject: true });

      const ai = await callGeminiVision({
        apiKey,
        model,
        jpegBase64: thumbResult.data.toString("base64"),
        folder: file.folder,
        fileName: path.basename(file.relPath),
        budget,
      });

      analyzedNow++;
      evaluated.push({
        file,
        alreadyExported: false,
        item: {
          id,
          sourceHash: file.sourceHash,
          folder: file.folder,
          publicPath: `/recursos/media/${id}.webp`,
          width: thumbResult.info.width,
          height: thumbResult.info.height,
          orientation: getOrientation(
            thumbResult.info.width,
            thumbResult.info.height,
          ),
          focalPoint: prev?.manualOverride ? prev.focalPoint : ai.focalPoint,
          category: prev?.manualOverride ? prev.category : ai.category,
          qualityScore: ai.qualityScore,
          isMainSubject: ai.isMainSubject,
          alt: prev?.manualOverride ? prev.alt : ai.alt,
          caption: prev?.manualOverride ? prev.caption : ai.caption,
          rejected: prev?.rejected ?? false,
          manualOverride: prev?.manualOverride ?? false,
        },
      });

      console.log(
        `   ✓ ${ai.category} · calidad ${ai.qualityScore}/10 · foco ${ai.focalPoint} · "${ai.caption}"`,
      );

      if (i < files.length - 1 && budget.used < budget.max) {
        await sleep(API_DELAY_MS);
      }
    } catch (error) {
      if (error && error.code === "FATAL_API_ERROR") {
        hitRateCap = true;
        remainingUnprocessed = files
          .slice(i)
          .filter((f) => !isCachedAndReady(f)).length;
        // Conserva los items ya cacheados restantes para no perder progreso
        for (let j = i; j < files.length; j++) {
          const laterFile = files[j];
          const laterPrev = existingByHash.get(laterFile.sourceHash);
          if (isCachedAndReady(laterFile) && laterPrev) {
            evaluated.push({
              file: laterFile,
              item: laterPrev,
              alreadyExported: true,
            });
            reusedCount++;
          }
        }
        const safeMsg = redactSecret(
          error instanceof Error ? error.message : String(error),
          apiKey,
        );
        console.error(
          `\n🛑 Error fatal de API (HTTP ${error.status}): deteniendo el lote de inmediato para no consumir llamadas en bucle.`,
        );
        console.error(`   Detalle: ${safeMsg}`);
        console.error(
          `   Guardando progreso acumulado (${remainingUnprocessed} foto(s) pendiente(s))...`,
        );
        break;
      }
      if (error && error.code === "MAX_API_CALLS_REACHED") {
        hitRateCap = true;
        remainingUnprocessed = files
          .slice(i)
          .filter((f) => !isCachedAndReady(f)).length;
        console.warn(
          `\n🛑 Límite máximo de ${budget.max} llamadas a la API alcanzado. Guardando progreso...`,
        );
        break;
      }
      const safeMsg = redactSecret(
        error instanceof Error ? error.message : String(error),
        apiKey,
      );
      console.error(`   ❌ Error procesando "${file.relPath}": ${safeMsg}`);
    }
  }

  // Selección de fotos a exportar: qualityScore >= 6, o las 2 mejores de cada carpeta si ninguna llega
  const byFolder = new Map();
  for (const entry of evaluated) {
    const list = byFolder.get(entry.item.folder) ?? [];
    list.push(entry);
    byFolder.set(entry.item.folder, list);
  }

  const selectedEntries = [];
  for (const [, folderEntries] of byFolder) {
    const passing = folderEntries.filter(
      (e) => e.item.qualityScore >= MIN_QUALITY_EXPORT || e.item.manualOverride,
    );
    if (passing.length > 0) {
      selectedEntries.push(...passing);
    } else {
      const topTwo = [...folderEntries]
        .filter((e) => !e.item.rejected)
        .sort((a, b) => b.item.qualityScore - a.item.qualityScore)
        .slice(0, 2);
      selectedEntries.push(...topTwo);
    }
  }

  const finalItems = [];
  const activeFilenames = new Set();
  let totalWebpBytes = 0;

  for (const entry of selectedEntries) {
    const filename = `${entry.item.id}.webp`;
    const outPath = path.join(OUTPUT_MEDIA_DIR, filename);
    activeFilenames.add(filename);

    if (!entry.alreadyExported || !fs.existsSync(outPath) || force) {
      const info = await sharp(entry.file.fullPath)
        .rotate()
        .resize({
          width: 1600,
          height: 1600,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 82 })
        .toFile(outPath);

      entry.item.width = info.width;
      entry.item.height = info.height;
      entry.item.orientation = getOrientation(info.width, info.height);
      entry.item.publicPath = `/recursos/media/${filename}`;
    }

    const stat = await fsp.stat(outPath);
    totalWebpBytes += stat.size;
    finalItems.push(entry.item);
  }

  // Solo limpia .webp huérfanos cuando la ejecución terminó completamente (no si se detuvo por --max)
  if (!hitRateCap) {
    const existingOutFiles = await fsp.readdir(OUTPUT_MEDIA_DIR);
    for (const fname of existingOutFiles) {
      if (fname.endsWith(".webp") && !activeFilenames.has(fname)) {
        await fsp.unlink(path.join(OUTPUT_MEDIA_DIR, fname));
      }
    }
  }

  finalItems.sort((a, b) => b.qualityScore - a.qualityScore);
  const slots = assignSlots(finalItems, existingCatalog.slots, existingById);

  const nextCatalog = {
    updatedAt: new Date().toISOString(),
    slots,
    items: finalItems,
  };

  await fsp.writeFile(
    CATALOG_PATH,
    `${JSON.stringify(nextCatalog, null, 2)}\n`,
    "utf8",
  );

  const findLabel = (id) => {
    if (!id) return "— (sin foto)";
    const item = finalItems.find((x) => x.id === id);
    return item
      ? `${item.id} (${item.qualityScore}/10 · ${item.folder})`
      : id;
  };

  console.log("\n==========================================");
  console.log("RESUMEN DE ANÁLISIS Y OPTIMIZACIÓN");
  console.log("==========================================");
  console.log(
    `Llamadas API usadas: ${budget.used}/${budget.max} | Analizadas: ${analyzedNow} | Reutilizadas: ${reusedCount}`,
  );
  if (hitRateCap) {
    console.log(
      `Pendientes por límite (--max): ${remainingUnprocessed} (vuelve a ejecutar npm run analizar-fotos para continuar)`,
    );
  }
  console.log(
    `Exportadas (.webp): ${finalItems.length} | Peso total: ${formatBytes(totalWebpBytes)}`,
  );
  console.log("\nAsignación de huecos (slots):");
  console.log(`  • hero           → ${findLabel(slots.hero)}`);
  console.log(`  • anoeta3000     → ${findLabel(slots.anoeta3000)}`);
  console.log(`  • obstaculos3000 → ${findLabel(slots.obstaculos3000)}`);
  console.log(`  • fondo5000      → ${findLabel(slots.fondo5000)}`);
  console.log(`  • nacionalSub23  → ${findLabel(slots.nacionalSub23)}`);
  console.log(`  • marcasPerfil   → ${findLabel(slots.marcasPerfil)}`);
  console.log(
    `  • galeria (${slots.galeria.length})   → ${
      slots.galeria.length > 0 ? slots.galeria.join(", ") : "—"
    }`,
  );
  console.log("\nCatálogo guardado en: src/data/media.json");
}

main().catch((err) => {
  const safeMsg = redactSecret(
    err instanceof Error ? err.message : String(err),
    "",
  );
  console.error(`❌ Error fatal en analizar-fotos: ${safeMsg}`);
  process.exit(1);
});
