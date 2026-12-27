import { formatDecimalEs, formatIntegerEs } from "@/lib/athlete";

export interface StoryCardPayload {
  eventTitle: string;
  environmentLabel: string;
  trackLengthMeters: 200 | 400;
  surfaceName: string;
  surfaceHex: string;
  derimanTimeDisplay: string;
  derimanPaceDisplay: string;
  userReferenceLabel: string;
  userProjectedTimeDisplay: string;
  userProjectedPaceDisplay: string;
  gapMetersAtFinish: number;
  gapLapsAtFinish: number;
  lappingLap: number | null;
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

/**
 * Genera y descarga una tarjeta limpia 1080x1920 (9:16) para Stories en cliente.
 */
export function downloadStoriesCard(payload: StoryCardPayload): void {
  const width = 1080;
  const height = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Fondo blanco hueso editorial (#F6F6F3)
  ctx.fillStyle = "#F6F6F3";
  ctx.fillRect(0, 0, width, height);

  // Banda superior con el color exacto de pista elegido
  ctx.fillStyle = payload.surfaceHex;
  ctx.fillRect(0, 0, width, 20);

  // Cabecera
  ctx.fillStyle = "#0B0D10";
  ctx.font = '800 54px "Barlow Condensed", "Arial Narrow", sans-serif';
  ctx.fillText("DERIMAN SANTOS", 84, 146);

  // Pastilla de superficie elegida
  ctx.font = '600 26px "Inter", system-ui, sans-serif';
  const badgeText = payload.surfaceName.toUpperCase();
  const badgeWidth = ctx.measureText(badgeText).width + 64;
  drawRoundedRect(ctx, width - 84 - badgeWidth, 100, badgeWidth, 56, 28);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.strokeStyle = "#E6E6E1";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(width - 84 - badgeWidth + 28, 128, 9, 0, Math.PI * 2);
  ctx.fillStyle = payload.surfaceHex;
  ctx.fill();

  ctx.fillStyle = "#0B0D10";
  ctx.fillText(badgeText, width - 84 - badgeWidth + 48, 137);

  // Título de la prueba
  ctx.fillStyle = "#5A606B";
  ctx.font = '600 30px "Inter", system-ui, sans-serif';
  ctx.fillText(payload.environmentLabel.toUpperCase(), 84, 245);

  ctx.fillStyle = "#0B0D10";
  ctx.font = '800 96px "Barlow Condensed", "Arial Narrow", sans-serif';
  ctx.fillText(payload.eventTitle.toUpperCase(), 84, 344);

  // Tarjeta central con esquema de pista en el color elegido
  drawRoundedRect(ctx, 84, 400, width - 168, 430, 36);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.strokeStyle = "#E6E6E1";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Óvalo estilizado de la pista elegida
  const ovalX = 160;
  const ovalY = 472;
  const ovalW = width - 320;
  const ovalH = 266;
  drawRoundedRect(ctx, ovalX, ovalY, ovalW, ovalH, ovalH / 2);
  ctx.fillStyle = payload.surfaceHex;
  ctx.fill();

  // Líneas de calle blancas nítidas
  for (let i = 1; i <= 3; i++) {
    const inset = i * 16;
    drawRoundedRect(
      ctx,
      ovalX + inset,
      ovalY + inset,
      ovalW - inset * 2,
      ovalH - inset * 2,
      (ovalH - inset * 2) / 2,
    );
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // Interior de la pista
  const innerInset = 68;
  drawRoundedRect(
    ctx,
    ovalX + innerInset,
    ovalY + innerInset,
    ovalW - innerInset * 2,
    ovalH - innerInset * 2,
    (ovalH - innerInset * 2) / 2,
  );
  ctx.fillStyle = payload.trackLengthMeters === 200 ? "#E9E9E4" : "#3E7B48";
  ctx.fill();

  // Etiqueta central dentro del óvalo
  ctx.fillStyle = payload.trackLengthMeters === 200 ? "#0B0D10" : "#FFFFFF";
  ctx.font = '700 38px "Barlow Condensed", "Arial Narrow", sans-serif';
  const centerLabel =
    payload.trackLengthMeters === 200 ? "PISTA CORTA · 200 M" : "PISTA · 400 M";
  const centerW = ctx.measureText(centerLabel).width;
  ctx.fillText(centerLabel, width / 2 - centerW / 2, ovalY + ovalH / 2 + 13);

  // Marcadores de Deriman y visitante sobre el óvalo
  ctx.beginPath();
  ctx.arc(ovalX + ovalW * 0.72, ovalY + 26, 16, 0, Math.PI * 2);
  ctx.fillStyle = "#F5C518";
  ctx.fill();
  ctx.strokeStyle = "#0B0D10";
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(ovalX + ovalW * 0.34, ovalY + ovalH - 26, 16, 0, Math.PI * 2);
  ctx.fillStyle = "#FF5A36";
  ctx.fill();
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 4;
  ctx.stroke();

  // Leyenda bajo el óvalo
  ctx.font = '600 24px "Inter", system-ui, sans-serif';
  ctx.fillStyle = "#5A606B";
  ctx.fillText("● Deriman (calle 1)", 160, 792);
  ctx.fillText("● Su ritmo proyectado (calle 2)", 530, 792);

  // Comparativa lado a lado
  const cardTop = 876;
  const colW = (width - 168 - 28) / 2;

  // Tarjeta Deriman
  drawRoundedRect(ctx, 84, cardTop, colW, 330, 32);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.strokeStyle = "#E6E6E1";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#5A606B";
  ctx.font = '600 26px "Inter", system-ui, sans-serif';
  ctx.fillText("DERIMAN · MARCA REAL", 122, cardTop + 66);

  ctx.fillStyle = "#0B0D10";
  ctx.font = '800 108px "Barlow Condensed", "Arial Narrow", sans-serif';
  ctx.fillText(payload.derimanTimeDisplay, 122, cardTop + 190);

  ctx.fillStyle = payload.surfaceHex;
  ctx.font = '600 40px "JetBrains Mono", monospace';
  ctx.fillText(payload.derimanPaceDisplay, 122, cardTop + 266);

  // Tarjeta Visitante
  const col2X = 84 + colW + 28;
  drawRoundedRect(ctx, col2X, cardTop, colW, 330, 32);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.strokeStyle = "#E6E6E1";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#5A606B";
  ctx.font = '600 26px "Inter", system-ui, sans-serif';
  ctx.fillText(`SU RITMO (${payload.userReferenceLabel})`, col2X + 38, cardTop + 66);

  ctx.fillStyle = "#0B0D10";
  ctx.font = '800 108px "Barlow Condensed", "Arial Narrow", sans-serif';
  ctx.fillText(payload.userProjectedTimeDisplay, col2X + 38, cardTop + 190);

  ctx.fillStyle = "#FF5A36";
  ctx.font = '600 40px "JetBrains Mono", monospace';
  ctx.fillText(payload.userProjectedPaceDisplay, col2X + 38, cardTop + 266);

  // Tarjeta de veredicto / diferencia real
  const verdictTop = 1252;
  drawRoundedRect(ctx, 84, verdictTop, width - 168, 360, 36);
  ctx.fillStyle = "#0B0D10";
  ctx.fill();

  const ahead = payload.gapMetersAtFinish >= 0;
  const absMeters = Math.abs(Math.round(payload.gapMetersAtFinish));
  const absLaps = Math.abs(payload.gapLapsAtFinish);

  ctx.fillStyle = "#F5C518";
  ctx.font = '600 28px "JetBrains Mono", monospace';
  ctx.fillText("DIFERENCIA AL CRUZAR META", 136, verdictTop + 76);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = '800 104px "Barlow Condensed", "Arial Narrow", sans-serif';
  const mainStat =
    absMeters === 0
      ? "EMPATE EN META"
      : `${formatIntegerEs(absMeters)} M · ${formatDecimalEs(absLaps, 1)} VUELTAS`;
  ctx.fillText(mainStat, 136, verdictTop + 196);

  ctx.fillStyle = "#C8CDD6";
  ctx.font = '500 32px "Inter", system-ui, sans-serif';
  const detailLine = payload.lappingLap
    ? `Deriman les doblaría en la vuelta ${payload.lappingLap}.`
    : ahead
      ? "Sin doblaje completo en esta prueba."
      : "Van por delante en esta simulación.";
  ctx.fillText(detailLine, 136, verdictTop + 280);

  // Pie de firma limpio
  ctx.fillStyle = "#5A606B";
  ctx.font = '500 30px "Inter", system-ui, sans-serif';
  ctx.fillText("Pista 3D Interactiva · Comparativa visual", 84, 1775);

  ctx.fillStyle = "#0B0D10";
  ctx.font = '700 42px "JetBrains Mono", monospace';
  ctx.fillText("@deriman.snt", 84, 1835);

  const link = document.createElement("a");
  link.download = `deriman-pista-3d-${payload.trackLengthMeters}m.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
