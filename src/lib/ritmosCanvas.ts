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
 * Dibuja la tarjeta editorial 9:16 (1080x1920) sobre un Canvas existente
 * para vista previa en vivo o descarga PNG de alta resolución.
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

  // Línea superior editorial azul pista (#1E5EFF)
  ctx.fillStyle = RITMOS_COLORS.user;
  ctx.fillRect(0, 0, width, 18);

  // Cabecera
  ctx.fillStyle = "#5A606B";
  ctx.font = '600 28px "Inter", system-ui, sans-serif';
  ctx.fillText("ESCALA REAL DE VELOCIDAD", 84, 134);

  // Pastilla prueba seleccionada a la derecha
  ctx.font = '600 26px "JetBrains Mono", monospace';
  const eventBadge = payload.event.label.toUpperCase();
  const badgeW = ctx.measureText(eventBadge).width + 52;
  drawRoundedRect(ctx, width - 84 - badgeW, 92, badgeW, 56, 28);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.strokeStyle = "#E6E6E1";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = "#0B0D10";
  ctx.fillText(eventBadge, width - 84 - badgeW + 26, 129);

  // Título principal
  ctx.fillStyle = "#0B0D10";
  ctx.font = '800 96px "Barlow Condensed", "Arial Narrow", sans-serif';
  ctx.fillText("MI RITMO EN ESCALA REAL", 84, 258);

  // Handle del usuario si lo escribió
  const cleanHandle = payload.handle.trim();
  if (cleanHandle) {
    ctx.font = '700 34px "JetBrains Mono", monospace';
    const handleText = cleanHandle.startsWith("@")
      ? cleanHandle
      : cleanHandle;
    const hW = ctx.measureText(handleText).width + 48;
    drawRoundedRect(ctx, 84, 294, hW, 62, 31);
    ctx.fillStyle = RITMOS_COLORS.user;
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(handleText, 108, 336);
  }

  // Tarjeta protagonista del usuario
  const userCardY = cleanHandle ? 402 : 340;
  drawRoundedRect(ctx, 84, userCardY, width - 168, 492, 38);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.strokeStyle = "#E6E6E1";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Indicador "TÚ" en el color exacto de la regla
  ctx.beginPath();
  ctx.arc(146, userCardY + 64, 11, 0, Math.PI * 2);
  ctx.fillStyle = RITMOS_COLORS.user;
  ctx.fill();

  ctx.fillStyle = RITMOS_COLORS.user;
  ctx.font = '700 28px "Inter", system-ui, sans-serif';
  ctx.fillText("TU RITMO HABITUAL", 174, userCardY + 74);

  // Ritmo gigante min/km
  ctx.fillStyle = "#0B0D10";
  ctx.font = '800 176px "Barlow Condensed", "Arial Narrow", sans-serif';
  ctx.fillText(payload.userPaceDisplay, 132, userCardY + 252);

  // Velocidad km/h y paso 100 m a la derecha
  const kmhStr = `${formatDecimalEs(payload.userKmh, 1)} km/h`;
  ctx.fillStyle = RITMOS_COLORS.user;
  ctx.font = '700 54px "JetBrains Mono", monospace';
  const kmhW = ctx.measureText(kmhStr).width;
  ctx.fillText(kmhStr, width - 132 - kmhW, userCardY + 190);

  const splitStr = `${formatDecimalEs(payload.user100mSec, 1)} s / 100 m`;
  ctx.fillStyle = "#5A606B";
  ctx.font = '600 32px "JetBrains Mono", monospace';
  const splitW = ctx.measureText(splitStr).width;
  ctx.fillText(splitStr, width - 132 - splitW, userCardY + 246);

  // Separador y equivalencia cotidiana positiva
  ctx.fillStyle = "#E6E6E1";
  ctx.fillRect(132, userCardY + 298, width - 264, 2);

  ctx.fillStyle = "#0B0D10";
  ctx.font = '700 36px "Inter", system-ui, sans-serif';
  ctx.fillText(payload.equivalenceTitle, 132, userCardY + 358);

  ctx.fillStyle = "#5A606B";
  ctx.font = '400 28px "Inter", system-ui, sans-serif';
  drawWrappedText(
    ctx,
    payload.equivalenceDescription,
    132,
    userCardY + 406,
    width - 264,
    38,
  );

  // Tarjeta de Mini-Regla Urbana (5 -> 25 km/h) con colores idénticos
  const rulerCardY = userCardY + 536;
  drawRoundedRect(ctx, 84, rulerCardY, width - 168, 636, 38);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.strokeStyle = "#E6E6E1";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#0B0D10";
  ctx.font = '800 44px "Barlow Condensed", "Arial Narrow", sans-serif';
  ctx.fillText(
    `ESCALA 5 — 25 KM/H · ${payload.event.label.toUpperCase()}`,
    132,
    rulerCardY + 76,
  );

  const barX = 136;
  const barW = width - 272;
  const barY = rulerCardY + 236;

  // Barra base limpia
  drawRoundedRect(ctx, barX, barY, barW, 20, 10);
  ctx.fillStyle = "#ECECE6";
  ctx.fill();

  // Marcas de escala 5, 10, 15, 20, 25
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillStyle = "#767D89";
  for (const tick of [5, 10, 15, 20, 25]) {
    const tx = barX + (kmhToRulerPct(tick) / 100) * barW;
    ctx.fillRect(tx - 1, barY + 26, 2, 10);
    const tLabel = `${tick}`;
    const tw = ctx.measureText(tLabel).width;
    ctx.fillText(tLabel, tx - tw / 2, barY + 62);
  }

  // Hito Patinete (20 km/h)
  const scooterX = barX + (kmhToRulerPct(20) / 100) * barW;
  ctx.strokeStyle = "#B8BDC7";
  ctx.lineWidth = 2.5;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(scooterX, barY - 68);
  ctx.lineTo(scooterX, barY + 20);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = RITMOS_COLORS.urban;
  ctx.font = '600 22px "Inter", system-ui, sans-serif';
  const scLabel = "Patinete 20 km/h";
  const scW = ctx.measureText(scLabel).width;
  ctx.fillText(scLabel, scooterX - scW / 2, barY - 82);

  // Marcadores sobre la barra (colores idénticos a la web)
  const drawRulerMarker = (
    kmh: number,
    color: string,
    label: string,
    above: boolean,
  ) => {
    const mx = barX + (kmhToRulerPct(kmh) / 100) * barW;

    ctx.beginPath();
    ctx.arc(mx, barY + 10, 16, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.font = '700 24px "Inter", system-ui, sans-serif';
    const labelW = ctx.measureText(label).width;
    const clampedX = Math.max(
      barX,
      Math.min(barX + barW - labelW, mx - labelW / 2),
    );
    ctx.fillStyle = color;
    ctx.fillText(label, clampedX, above ? barY - 26 : barY + 106);
  };

  drawRulerMarker(payload.userKmh, RITMOS_COLORS.user, "TÚ", true);
  drawRulerMarker(
    payload.event.derimanKmh,
    RITMOS_COLORS.deriman,
    "DERIMAN",
    false,
  );
  drawRulerMarker(
    payload.event.eliteKmh,
    RITMOS_COLORS.elite,
    "ÉLITE",
    true,
  );

  // Leyenda en 4 filas ordenadas y legibles debajo de la mini-regla
  const rowsY = rulerCardY + 382;
  const rows = [
    {
      color: RITMOS_COLORS.user,
      name: cleanHandle || "Tú",
      detail: `${payload.userPaceDisplay} · ${formatDecimalEs(payload.userKmh, 1)} km/h`,
    },
    {
      color: RITMOS_COLORS.urban,
      name: "Patinete eléctrico / tope cinta",
      detail: "3:00/km · 20,0 km/h",
    },
    {
      color: RITMOS_COLORS.deriman,
      name: `Deriman (${payload.event.derimanMarkDisplay})`,
      detail: `${payload.event.derimanPaceDisplay} · ${formatDecimalEs(payload.event.derimanKmh, 1)} km/h`,
    },
    {
      color: RITMOS_COLORS.elite,
      name: `Élite mundial (${payload.event.eliteMarkDisplay})`,
      detail: `${payload.event.elitePaceDisplay} · ${formatDecimalEs(payload.event.eliteKmh, 1)} km/h`,
    },
  ];

  rows.forEach((row, index) => {
    const ry = rowsY + index * 56;
    ctx.beginPath();
    ctx.arc(146, ry - 9, 9, 0, Math.PI * 2);
    ctx.fillStyle = row.color;
    ctx.fill();

    ctx.fillStyle = "#0B0D10";
    ctx.font = '600 26px "Inter", system-ui, sans-serif';
    ctx.fillText(row.name, 174, ry);

    ctx.fillStyle = "#5A606B";
    ctx.font = '600 26px "JetBrains Mono", monospace';
    const dW = ctx.measureText(row.detail).width;
    ctx.fillText(row.detail, width - 132 - dW, ry);
  });

  // Pie discreto y elegante
  ctx.fillStyle = "#5A606B";
  ctx.font = '500 26px "Inter", system-ui, sans-serif';
  const footerText = "Traductor de ritmos · deriman-web.vercel.app · @deriman.snt";
  const footerW = ctx.measureText(footerText).width;
  ctx.fillText(footerText, width / 2 - footerW / 2, 1838);
}

export function downloadRitmosStoryPng(payload: RitmosStoryPayload): void {
  const offscreen = document.createElement("canvas");
  drawRitmosStoryCard(offscreen, payload);
  const link = document.createElement("a");
  link.download = `mi-ritmo-${payload.event.id}.png`;
  link.href = offscreen.toDataURL("image/png");
  link.click();
}
