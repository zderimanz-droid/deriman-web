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

const API_DELAY_MS = 1500;
const MIN_QUALITY_EXPORT = 6;
const MAX_RETRY_429 = 3;
const FORCE_REANALYZE = process.argv.includes("--force");

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Parsea .env.local directamente sin dependencias externas.
 */
function loadEnvLocal() {
  if (!fs.existsSync(ENV_LOCAL_PATH)) return;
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
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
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
}) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model,
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const prompt = [
    "Eres un editor gráfico deportivo para la web oficial de Deriman Santos Santana (atleta español sub-23 de 3000 m obstáculos, club Tenerife CajaCanarias).",
    `Contexto real de la carpeta donde el atleta guardó esta foto: "${folder}" (archivo: "${fileName}").`,
    "Analiza la imagen con criterio editorial sobrio (estilo On Running / Nike) y responde EXCLUSIVAMENTE con un JSON válido con estas claves exactas:",
    '{',
    '  "category": "pista_azul" | "obstaculos" | "fondo_pista" | "campeonato" | "cross_ruta" | "retrato" | "equipo" | "otro",',
    '  "qualityScore": número entero del 1 al 10 evaluando nitidez real, luz, foco y encuadre deportivo (sé exigente: 8-10 solo fotos nítidas y bien compuestas; <=5 fotos borrosas, movidas o mal encuadradas),',
    '  "isMainSubject": booleano indicando si el atleta protagonista destaca con claridad en la escena,',
    '  "focalPoint": posición CSS object-position en porcentajes "X% Y%" (ej. "50% 25%") para no cortar la cabeza ni la acción principal en recortes,',
    '  "alt": descripción sobria y precisa en español de lo que se ve (máx 110 caracteres),',
    '  "caption": pie de foto breve y editorial en español (máx 65 caracteres).',
    '}',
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
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (res.status === 429 || res.status === 503) {
      if (attempt === MAX_RETRY_429) {
        const errText = await res.text();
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

    if (!res.ok) {
      const errText = await res.text();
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

  // 1. hero: prioriza pista azul / Anoeta con máxima puntuación y buena composición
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

  // 2. anoeta3000: carpeta Anoeta o pista azul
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

  // 3. obstaculos3000: prioriza vallas/ría o carpetas de liga/jornada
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

  // 4. fondo5000: carpeta marca de 5000 o categoría fondo_pista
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

  // 5. nacionalSub23: carpeta sub-23 / nacional / campeonato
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

  // 6. marcasPerfil: mejor foto nítida individual / retrato en acción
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

  // 7. galeria: top 6-8 variadas sin repetir el hero
  const galleryPool = validItems
    .filter((item) => item.id !== heroId)
    .sort((a, b) => {
      const scoreDiff =
        b.qualityScore +
        (b.isMainSubject ? 1.5 : 0) -
        (a.qualityScore + (a.isMainSubject ? 1.5 : 0));
      return scoreDiff;
    });

  const galeria = [];
  const usedFolders = new Set();
  const usedIds = new Set();

  // Primera pasada: diversidad por carpeta
  for (const item of galleryPool) {
    if (galeria.length >= 8) break;
    if (!usedFolders.has(item.folder)) {
      galeria.push(item.id);
      usedFolders.add(item.folder);
      usedIds.add(item.id);
    }
  }
  // Segunda pasada: completar hasta 8 con mayor puntuación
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
  loadEnvLocal();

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

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

  const needsAnalysisCount = files.filter((file) => {
    if (FORCE_REANALYZE) return true;
    const prev = existingByHash.get(file.sourceHash);
    if (!prev) return true;
    const diskPath = path.join(ROOT, "public", prev.publicPath.replace(/^\//, ""));
    return !fs.existsSync(diskPath);
  }).length;

  if (needsAnalysisCount > 0 && !apiKey) {
    console.error(
      "❌ Falta GEMINI_API_KEY en .env.local (necesaria para analizar fotos nuevas con Gemini).",
    );
    console.error(
      '   Añade GEMINI_API_KEY="tu_clave" en .env.local y vuelve a ejecutar npm run analizar-fotos.',
    );
    process.exit(1);
  }

  console.log(
    `📸 Encontradas ${files.length} fotos en fotos-bruto/ (${needsAnalysisCount} por analizar, modelo: ${model}${
      FORCE_REANALYZE ? ", modo --force" : ""
    }).`,
  );

  const usedIds = new Set();
  const evaluated = [];
  let analyzedNow = 0;
  let reusedCount = 0;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const prev = existingByHash.get(file.sourceHash);
    const prevDiskPath = prev
      ? path.join(ROOT, "public", prev.publicPath.replace(/^\//, ""))
      : null;

    if (!FORCE_REANALYZE && prev && prevDiskPath && fs.existsSync(prevDiskPath)) {
      usedIds.add(prev.id);
      evaluated.push({
        file,
        item: prev,
        alreadyExported: true,
      });
      reusedCount++;
      continue;
    }

    const id = prev?.id && !usedIds.has(prev.id)
      ? (usedIds.add(prev.id), prev.id)
      : buildUniqueId(file.relPath, usedIds);

    console.log(
      `🔎 [${i + 1}/${files.length}] Analizando "${file.relPath}" (carpeta: ${file.folder})...`,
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

      if (i < files.length - 1) {
        await sleep(API_DELAY_MS);
      }
    } catch (error) {
      console.error(
        `   ❌ Error procesando "${file.relPath}": ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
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

    if (!entry.alreadyExported || !fs.existsSync(outPath) || FORCE_REANALYZE) {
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

  // Limpia .webp antiguos que ya no formen parte del catálogo
  const existingOutFiles = await fsp.readdir(OUTPUT_MEDIA_DIR);
  for (const fname of existingOutFiles) {
    if (fname.endsWith(".webp") && !activeFilenames.has(fname)) {
      await fsp.unlink(path.join(OUTPUT_MEDIA_DIR, fname));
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
    `Fotos escaneadas: ${files.length} | Nuevas analizadas: ${analyzedNow} | Reutilizadas: ${reusedCount}`,
  );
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
  console.log(`\nCatálogo guardado en: src/data/media.json`);
}

main().catch((err) => {
  console.error("❌ Error fatal en analizar-fotos:", err);
  process.exit(1);
});
