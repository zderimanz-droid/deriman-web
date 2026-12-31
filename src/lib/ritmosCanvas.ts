import { formatDecimalEs } from "@/lib/athlete";
import {
  kmhToRulerPct,
  RITMOS_COLORS,
  type RitmosEventSpec,
} from "@/lib/ritmos";

export interface RitmosStoryPayload {
  handle: string;
  userPaceDisplay: string;
  userKmh: number;
  user100mSec: number;
  equivalenceTitle: string;
  equivalenceDescription: string;
  event: RitmosEventSpec;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const words = text.split(" ");
  let line = "";
  let currentY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

/**
 * Dibuja la tarjeta editorial 9:16 (1080x1920) con márgenes seguros para Stories,
 * sin solapamientos en iOS y con distribución vertical equilibrada.
 */
export function drawRitmosStoryCard(
  canvas: HTMLCanvasElement,
  payload: RitmosStoryPayload,
): void {
  const width = 1080;
  const height = 1920;
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Fondo blanco hueso editorial (#F6F6F3)
  ctx.fillStyle = "#F6F6F3";
  ctx.fillRect(0, 0, width, height);

  // Franja superior azul pista (#1E5EFF)
  ctx.fillStyle = RITMOS_COLORS.user;
  ctx.fillRect(0, 0, width, 18);

  // Cabecera con margen seguro superior para la UI de Stories
  ctx.fillStyle = "#5A606B";
  ctx.font = '600 28px "Inter", system-ui, sans-serif';
  ctx.fillText("ESCALA REAL DE VELOCIDAD", 84, 158);

  // Pastilla de prueba seleccionada a la derecha
  ctx.font = '600 26px "JetBrains Mono", monospace';
  const eventBadge = payload.event.label.toUpperCase();
  const badgeW = ctx.measureText(eventBadge).width + 52;
  drawRoundedRect(ctx, width - 84 - badgeW, 116, badgeW, 58, 29);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.strokeStyle = "#E6E6E1";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = "#0B0D10";
  ctx.fillText(eventBadge, width - 84 - badgeW + 26, 154);

  // Título principal
  ctx.fillStyle = "#0B0D10";
  ctx.font = '800 98px "Barlow Condensed", "Arial Narrow", sans-serif';
  ctx.fillText("MI RITMO EN ESCALA REAL", 84, 286);

  // Handle opcional del usuario
  const cleanHandle = payload.handle.trim();
  if (cleanHandle) {
    ctx.font = '700 34px "JetBrains Mono", monospace';
    const hW = ctx.measureText(cleanHandle).width + 52;
    drawRoundedRect(ctx, 84, 322, hW, 64, 32);
    ctx.fillStyle = RITMOS_COLORS.user;
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(cleanHandle, 110, 365);
  }

  // TARJETA 1 — PROTAGONISMO DEL USUARIO (5:00/km en línea propia + km/h · 100 m debajo)
  const userCardY = cleanHandle ? 426 : 362;
  const userCardH = cleanHandle ? 560 : 590;
  drawRoundedRect(ctx, 84, userCardY, width - 168, userCardH, 40);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.strokeStyle = "#E6E6E1";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Etiqueta superior
  ctx.beginPath();
  ctx.arc(146, userCardY + 68, 11, 0, Math.PI * 2);
  ctx.fillStyle = RITMOS_COLORS.user;
  ctx.fill();

  ctx.fillStyle = RITMOS_COLORS.user;
  ctx.font = '700 28px "Inter", system-ui, sans-serif';
  ctx.fillText("TU RITMO HABITUAL", 174, userCardY + 78);

  // Línea 1: Ritmo gigante protagonista (en su propia fila, cero colisión)
  ctx.fillStyle = "#0B0D10";
  ctx.font = '800 188px "Barlow Condensed", "Arial Narrow", sans-serif';
  ctx.fillText(payload.userPaceDisplay, 132, userCardY + 258);

  // Línea 2: 12,0 km/h · 30,0 s / 100 m debajo con aire generoso
  const subLineY = userCardY + 334;
  const kmhStr = `${formatDecimalEs(payload.userKmh, 1)} km/h`;
  const sepStr = "  ·  ";
  const splitStr = `${formatDecimalEs(payload.user100mSec, 1)} s / 100 m`;

  ctx.font = '700 44px "JetBrains Mono", monospace';
  ctx.fillStyle = RITMOS_COLORS.user;
  ctx.fillText(kmhStr, 132, subLineY);
  const kmhW = ctx.measureText(kmhStr).width;

  ctx.fillStyle = "#8C939E";
  ctx.fillText(sepStr, 132 + kmhW, subLineY);
  const sepW = ctx.measureText(sepStr).width;

  ctx.fillStyle = "#0B0D10";
  ctx.font = '600 40px "JetBrains Mono", monospace';
  ctx.fillText(splitStr, 132 + kmhW + sepW, subLineY);

  // Separador y equivalencia cotidiana positiva
  const dividerY = userCardY + 382;
  ctx.fillStyle = "#E6E6E1";
  ctx.fillRect(132, dividerY, width - 264, 2);

  ctx.fillStyle = "#0B0D10";
  ctx.font = '700 38px "Inter", system-ui, sans-serif';
  ctx.fillText(payload.equivalenceTitle, 132, dividerY + 62);

  ctx.fillStyle = "#5A606B";
  ctx.font = '400 30px "Inter", system-ui, sans-serif';
  drawWrappedText(
    ctx,
    payload.equivalenceDescription,
    132,
    dividerY + 114,
    width - 264,
    42,
  );

  // TARJETA 2 — MINI-REGLA URBANA (5 -> 25 KM/H) EQUILIBRADA VERTICALMENTE
  const rulerCardY = userCardY + userCardH + 38;
  const footerY = 1806;
  const rulerCardH = footerY - 82 - rulerCardY;

  drawRoundedRect(ctx, 84, rulerCardY, width - 168, rulerCardH, 40);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.strokeStyle = "#E6E6E1";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#0B0D10";
  ctx.font = '800 46px "Barlow Condensed", "Arial Narrow", sans-serif';
  ctx.fillText(
    `ESCALA 5 — 25 KM/H · ${payload.event.label.toUpperCase()}`,
    132,
    rulerCardY + 82,
  );

  const barX = 136;
  const barW = width - 272;
  const barY = rulerCardY + 230;

  // Barra base limpia
  drawRoundedRect(ctx, barX, barY, barW, 22, 11);
  ctx.fillStyle = "#ECECE6";
  ctx.fill();

  // Ticks limpios debajo de la barra (5, 10, 15, 20, 25) sin ningún texto superpuesto
  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.fillStyle = "#767D89";
  for (const tick of [5, 10, 15, 20, 25]) {
    const tx = barX + (kmhToRulerPct(tick) / 100) * barW;
    ctx.fillRect(tx - 1, barY + 28, 2, 12);
    const tLabel = `${tick}`;
    const tw = ctx.measureText(tLabel).width;
    ctx.fillText(tLabel, tx - tw / 2, barY + 68);
  }

  // Hito Patinete (20 km/h)
  const scooterX = barX + (kmhToRulerPct(20) / 100) * barW;
  ctx.strokeStyle = "#B8BDC7";
  ctx.lineWidth = 2.5;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(scooterX, barY - 62);
  ctx.lineTo(scooterX, barY + 22);
  ctx.stroke();
  ctx.setLineDash([]);

  // Comprueba cercanía para evitar cualquier solapamiento de etiquetas sobre la barra
  const userNearScooter = Math.abs(payload.userKmh - 20) < 2.5;
  const userNearElite = Math.abs(payload.userKmh - payload.event.eliteKmh) < 2.5;
  const showFloatingUserLabel = !userNearScooter && !userNearElite;

  // Etiqueta Patinete 20 km/h (arriba en fila superior)
  ctx.fillStyle = RITMOS_COLORS.urban;
  ctx.font = '600 23px "Inter", system-ui, sans-serif';
  const scLabel = "Patinete 20 km/h";
  const scW = ctx.measureText(scLabel).width;
  ctx.fillText(scLabel, scooterX - scW / 2, barY - 78);

  // Puntos de color sobre la barra (siempre visibles, sin etiquetas debajo)
  const drawMarkerDot = (kmh: number, color: string, radius: number) => {
    const mx = barX + (kmhToRulerPct(kmh) / 100) * barW;
    ctx.beginPath();
    ctx.arc(mx, barY + 11, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 5;
    ctx.stroke();
    return mx;
  };

  drawMarkerDot(payload.event.eliteKmh, RITMOS_COLORS.elite, 15);
  drawMarkerDot(payload.event.derimanKmh, RITMOS_COLORS.deriman, 15);
  const userMx = drawMarkerDot(payload.userKmh, RITMOS_COLORS.user, 18);

  // Etiqueta flotante de "TÚ" solo si no choca con Patinete (20 km/h) ni Élite
  if (showFloatingUserLabel) {
    ctx.font = '700 24px "Inter", system-ui, sans-serif';
    const uLabel = "TÚ";
    const uW = ctx.measureText(uLabel).width;
    const pillPadX = 20;
    const pillTotalW = uW + pillPadX * 2;
    const clampedLeft = Math.max(
      barX,
      Math.min(barX + barW - pillTotalW, userMx - pillTotalW / 2),
    );
    drawRoundedRect(ctx, clampedLeft, barY - 64, pillTotalW, 40, 20);
    ctx.fillStyle = RITMOS_COLORS.user;
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(uLabel, clampedLeft + pillPadX, barY - 36);
  }

  // Tabla limpia de 4 filas con min/km y km/h bien diferenciados y sin solapamientos
  const rowsStartY = barY + 146;
  const displayUserName =
    cleanHandle.length > 20 ? `${cleanHandle.slice(0, 19)}…` : cleanHandle || "Tú";
  const rows = [
    {
      color: RITMOS_COLORS.user,
      name: displayUserName,
      pace: payload.userPaceDisplay,
      kmh: `${formatDecimalEs(payload.userKmh, 1)} km/h`,
    },
    {
      color: RITMOS_COLORS.urban,
      name: "Tope de cinta / Patinete",
      pace: "3:00/km",
      kmh: "20,0 km/h",
    },
    {
      color: RITMOS_COLORS.deriman,
      name: `Deriman (${payload.event.derimanMarkDisplay})`,
      pace: payload.event.derimanPaceDisplay,
      kmh: `${formatDecimalEs(payload.event.derimanKmh, 1)} km/h`,
    },
    {
      color: RITMOS_COLORS.elite,
      name: `Élite mundial (${payload.event.eliteMarkDisplay})`,
      pace: payload.event.elitePaceDisplay,
      kmh: `${formatDecimalEs(payload.event.eliteKmh, 1)} km/h`,
    },
  ];

  const rowGap = Math.min(72, Math.floor((rulerCardY + rulerCardH - rowsStartY - 32) / 3.4));
  rows.forEach((row, index) => {
    const ry = rowsStartY + index * rowGap;
    ctx.beginPath();
    ctx.arc(146, ry - 9, 10, 0, Math.PI * 2);
    ctx.fillStyle = row.color;
    ctx.fill();

    ctx.fillStyle = "#0B0D10";
    ctx.font = '600 28px "Inter", system-ui, sans-serif';
    ctx.fillText(row.name, 176, ry);

    // Derecha: min/km en tinta + km/h secundario nítido
    ctx.font = '600 25px "JetBrains Mono", monospace';
    const kmhText = ` · ${row.kmh}`;
    const kmhWidth = ctx.measureText(kmhText).width;
    ctx.font = '700 26px "JetBrains Mono", monospace';
    const paceWidth = ctx.measureText(row.pace).width;

    const rightEdge = width - 132;
    const paceX = rightEdge - kmhWidth - paceWidth;

    ctx.fillStyle = "#0B0D10";
    ctx.fillText(row.pace, paceX, ry);

    ctx.font = '600 25px "JetBrains Mono", monospace';
    ctx.fillStyle = "#5A606B";
    ctx.fillText(kmhText, paceX + paceWidth, ry);
  });

  // Pie limpio alineado con @deriman.snt dentro del margen seguro inferior
  ctx.fillStyle = "#5A606B";
  ctx.font = '500 26px "Inter", system-ui, sans-serif';
  ctx.fillText("Traductor de ritmos · deriman-web.vercel.app", 84, footerY);

  ctx.fillStyle = "#0B0D10";
  ctx.font = '700 28px "JetBrains Mono", monospace';
  const handleBrand = "@deriman.snt";
  const handleBrandW = ctx.measureText(handleBrand).width;
  ctx.fillText(handleBrand, width - 84 - handleBrandW, footerY);
}

export function renderRitmosStoryDataUrl(payload: RitmosStoryPayload): string {
  const offscreen = document.createElement("canvas");
  drawRitmosStoryCard(offscreen, payload);
  return offscreen.toDataURL("image/png");
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/png");
  });
}

function triggerFallbackDownload(blobOrDataUrl: Blob | string) {
  const link = document.createElement("a");
  link.download = "mi-ritmo-deriman.png";
  if (typeof blobOrDataUrl === "string") {
    link.href = blobOrDataUrl;
    link.click();
    return;
  }
  const objectUrl = URL.createObjectURL(blobOrDataUrl);
  link.href = objectUrl;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

/**
 * Intenta compartir vía Web Share API con archivo PNG (ideal en iPhone/Instagram)
 * y usa descarga directa como respaldo automático.
 */
export async function shareOrDownloadRitmosStory(
  payload: RitmosStoryPayload,
): Promise<"shared" | "downloaded" | "cancelled"> {
  const offscreen = document.createElement("canvas");
  drawRitmosStoryCard(offscreen, payload);
  const blob = await canvasToPngBlob(offscreen);

  if (!blob) {
    triggerFallbackDownload(offscreen.toDataURL("image/png"));
    return "downloaded";
  }

  if (
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function" &&
    typeof navigator.canShare === "function"
  ) {
    const file = new File([blob], "mi-ritmo-deriman.png", {
      type: "image/png",
    });
    if (navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: "Mi ritmo en escala real",
        });
        return "shared";
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return "cancelled";
        }
      }
    }
  }

  triggerFallbackDownload(blob);
  return "downloaded";
}
