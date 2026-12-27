import { formatDecimalEs, formatIntegerEs } from "@/lib/athlete";

export interface StoryCardPayload {
  visitorLabel: string;
  headline: string;
  eventTitle: string;
  environmentLabel: string;
  trackLengthMeters: 200 | 400;
  distanceMeters: number;
  surfaceName: string;
  surfaceHex: string;
  derimanTimeDisplay: string;
  derimanPaceDisplay: string;
  userReferenceLabel: string;
  userProjectedTimeDisplay: string;
  userProjectedPaceDisplay: string;
  paceProfileLabel: string;
  userMetersAtFinish: number;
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
 * Calcula un punto sobre el óvalo 2D del gráfico de Stories según fracción de vuelta [0, 1).
 * 0 = meta en la recta inferior centrada, avanzando en sentido antihorario.
 */
function sampleOval2D(
  cx: number,
  cy: number,
  straightHalf: number,
  radius: number,
  lapFraction: number,
): { x: number; y: number } {
  const straightLen = straightHalf * 2;
  const bendLen = Math.PI * radius;
  const totalPerim = 2 * straightLen + 2 * bendLen;
  const s = (((lapFraction % 1) + 1) % 1) * totalPerim;

  if (s < straightHalf) {
    return { x: cx + s, y: cy + radius };
  }
  const s1 = s - straightHalf;
  if (s1 < bendLen) {
    const phi = Math.PI / 2 - (s1 / bendLen) * Math.PI;
    return {
      x: cx + straightHalf + Math.cos(phi) * radius,
      y: cy + Math.sin(phi) * radius,
    };
  }
  const s2 = s1 - bendLen;
  if (s2 < straightLen) {
    return { x: cx + straightHalf - s2, y: cy - radius };
  }
  const s3 = s2 - straightLen;
  if (s3 < bendLen) {
    const phi = -Math.PI / 2 - (s3 / bendLen) * Math.PI;
    return {
      x: cx - straightHalf + Math.cos(phi) * radius,
      y: cy + Math.sin(phi) * radius,
    };
  }
  const s4 = s3 - bendLen;
  return { x: cx - straightHalf + s4, y: cy + radius };
}

function renderStoriesCanvas(payload: StoryCardPayload): HTMLCanvasElement {
  const width = 1080;
  const height = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  // Base editorial clara estilo On Running (#F6F6F3)
  ctx.fillStyle = "#F6F6F3";
  ctx.fillRect(0, 0, width, height);

  // Franja superior del color exacto de pista elegido
  ctx.fillStyle = payload.surfaceHex;
  ctx.fillRect(0, 0, width, 24);

  // Cabecera: etiqueta de evento a la izquierda y pastilla de superficie a la derecha
  ctx.fillStyle = "#5A606B";
  ctx.font = '600 28px "Inter", system-ui, sans-serif';
  ctx.fillText(payload.environmentLabel.toUpperCase(), 80, 128);

  ctx.font = '600 26px "Inter", system-ui, sans-serif';
  const surfaceText = `PISTA ${payload.surfaceName.toUpperCase()}`;
  const pillW = ctx.measureText(surfaceText).width + 66;
  drawRoundedRect(ctx, width - 80 - pillW, 84, pillW, 58, 29);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.strokeStyle = "#E6E6E1";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(width - 80 - pillW + 30, 113, 9, 0, Math.PI * 2);
  ctx.fillStyle = payload.surfaceHex;
  ctx.fill();

  ctx.fillStyle = "#0B0D10";
  ctx.fillText(surfaceText, width - 80 - pillW + 50, 122);

  // Protagonismo absoluto del visitante
  ctx.fillStyle = "#0B0D10";
  ctx.font = '800 96px "Barlow Condensed", "Arial Narrow", sans-serif';
  const headlineText = payload.headline.toUpperCase().slice(0, 26);
  ctx.fillText(headlineText, 80, 250);

  // Pastilla de perfil de ritmo (sobria, sin gamificación)
  ctx.font = '700 26px "Inter", system-ui, sans-serif';
  const profileText = payload.paceProfileLabel.toUpperCase();
  const profileW = ctx.measureText(profileText).width + 52;
  drawRoundedRect(ctx, 80, 286, profileW, 56, 28);
  ctx.fillStyle = "#0B0D10";
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText(profileText, 106, 323);

  ctx.fillStyle = "#5A606B";
  ctx.font = '600 26px "JetBrains Mono", monospace';
  ctx.fillText(
    `${payload.eventTitle.toUpperCase()} · ${payload.userReferenceLabel}`,
    80 + profileW + 24,
    323,
  );

  // Tarjeta principal del visitante (tiempo gigante + ritmo/km)
  drawRoundedRect(ctx, 80, 384, width - 160, 404, 38);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.strokeStyle = "#E6E6E1";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#5A606B";
  ctx.font = '600 28px "Inter", system-ui, sans-serif';
  ctx.fillText(
    `${payload.visitorLabel.toUpperCase()} · PROYECCIÓN EN ${payload.eventTitle.toUpperCase()}`,
    132,
    458,
  );

  ctx.fillStyle = "#0B0D10";
  ctx.font = '800 184px "Barlow Condensed", "Arial Narrow", sans-serif';
  ctx.fillText(payload.userProjectedTimeDisplay, 128, 636);

  // Ritmo / km a la derecha del tiempo
  ctx.fillStyle = "#FF5A36";
  ctx.font = '700 58px "JetBrains Mono", monospace';
  const paceW = ctx.measureText(payload.userProjectedPaceDisplay).width;
  ctx.fillText(payload.userProjectedPaceDisplay, width - 132 - paceW, 618);

  ctx.fillStyle = "#5A606B";
  ctx.font = '500 24px "Inter", system-ui, sans-serif';
  const paceCap = "RITMO PROYECTADO";
  const paceCapW = ctx.measureText(paceCap).width;
  ctx.fillText(paceCap, width - 132 - paceCapW, 548);

  // Barra divisoria y encuadre positivo de metros completados
  ctx.fillStyle = "#E6E6E1";
  ctx.fillRect(132, 680, width - 264, 2);

  const userCompleted = Math.min(
    payload.distanceMeters,
    Math.round(payload.userMetersAtFinish),
  );
  ctx.fillStyle = "#0B0D10";
  ctx.font = '700 34px "Inter", system-ui, sans-serif';
  const completedLine =
    payload.gapMetersAtFinish <= 0
      ? `${formatIntegerEs(payload.distanceMeters)} m completados por delante en meta`
      : `${formatIntegerEs(userCompleted)} m recorridos al sonar la meta`;
  ctx.fillText(completedLine, 132, 742);

  // Tarjeta vectorial de pista con las dos posiciones reales al cruzar meta
  const trackCardY = 830;
  drawRoundedRect(ctx, 80, trackCardY, width - 160, 520, 38);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.strokeStyle = "#E6E6E1";
  ctx.lineWidth = 3;
  ctx.stroke();

  const cx = width / 2;
  const cy = trackCardY + 236;
  const outerW = 760;
  const outerH = 310;
  const outerR = outerH / 2;
  const straightHalf = outerW / 2 - outerR;

  // Base tartán del color exacto elegido
  drawRoundedRect(ctx, cx - outerW / 2, cy - outerH / 2, outerW, outerH, outerR);
  ctx.fillStyle = payload.surfaceHex;
  ctx.fill();

  // Líneas de calle blancas nítidas
  for (let i = 1; i <= 3; i++) {
    const inset = i * 18;
    drawRoundedRect(
      ctx,
      cx - outerW / 2 + inset,
      cy - outerH / 2 + inset,
      outerW - inset * 2,
      outerH - inset * 2,
      outerR - inset,
    );
    ctx.strokeStyle = "rgba(255,255,255,0.52)";
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // Interior del óvalo (pizarra #18202C en 200 m / césped #5C7A5B en 400 m) + bordillo blanco
  const innerInset = 74;
  drawRoundedRect(
    ctx,
    cx - outerW / 2 + innerInset,
    cy - outerH / 2 + innerInset,
    outerW - innerInset * 2,
    outerH - innerInset * 2,
    outerR - innerInset,
  );
  ctx.fillStyle = payload.trackLengthMeters === 200 ? "#18202C" : "#5C7A5B";
  ctx.fill();
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 5;
  ctx.stroke();

  // Línea de meta en la recta inferior centrada
  ctx.fillStyle = "#F5C518";
  ctx.fillRect(cx - 4, cy + outerR - innerInset, 8, innerInset);

  // Texto limpio dentro del óvalo
  ctx.fillStyle = "#FFFFFF";
  ctx.font = '700 40px "Barlow Condensed", "Arial Narrow", sans-serif';
  const ovalLabel =
    payload.trackLengthMeters === 200
      ? "PISTA CORTA · 200 M"
      : "ESTADIO · 400 M";
  const ovalLabelW = ctx.measureText(ovalLabel).width;
  ctx.fillText(ovalLabel, cx - ovalLabelW / 2, cy + 14);

  // Posiciones reales al sonar la meta (Deriman en meta s=0, visitante en su fracción exacta de vuelta)
  const lane1Radius = outerR - innerInset + 18;
  const lane2Radius = outerR - innerInset + 44;

  const userLapFrac =
    (payload.userMetersAtFinish % payload.trackLengthMeters) /
    payload.trackLengthMeters;

  // Pequeña estela detrás de cada marcador
  const drawMiniTrail = (fracHead: number, rad: number, color: string) => {
    ctx.beginPath();
    for (let k = 12; k >= 0; k--) {
      const f = fracHead - k * 0.012;
      const p = sampleOval2D(cx, cy, straightHalf, rad, f);
      if (k === 12) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.stroke();
  };

  drawMiniTrail(0, lane1Radius, "rgba(245,197,24,0.7)");
  drawMiniTrail(userLapFrac, lane2Radius, "rgba(255,90,54,0.75)");

  const dPos = sampleOval2D(cx, cy, straightHalf, lane1Radius, 0);
  const uPos = sampleOval2D(cx, cy, straightHalf, lane2Radius, userLapFrac);

  // Baliza Deriman (calle 1)
  ctx.beginPath();
  ctx.arc(dPos.x, dPos.y, 17, 0, Math.PI * 2);
  ctx.fillStyle = "#F5C518";
  ctx.fill();
  ctx.strokeStyle = "#1E5EFF";
  ctx.lineWidth = 5;
  ctx.stroke();

  // Baliza Visitante (calle 2)
  ctx.beginPath();
  ctx.arc(uPos.x, uPos.y, 17, 0, Math.PI * 2);
  ctx.fillStyle = "#FF5A36";
  ctx.fill();
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 5;
  ctx.stroke();

  // Leyenda bajo el óvalo
  ctx.font = '600 25px "Inter", system-ui, sans-serif';
  ctx.fillStyle = "#0B0D10";
  ctx.fillText(
    `● ${payload.visitorLabel} (Calle 2)`,
    132,
    trackCardY + 464,
  );
  ctx.fillStyle = "#5A606B";
  const derimanLegend = `● Deriman · ${payload.derimanTimeDisplay} (Calle 1)`;
  const derimanLegendW = ctx.measureText(derimanLegend).width;
  ctx.fillText(
    derimanLegend,
    width - 132 - derimanLegendW,
    trackCardY + 464,
  );

  // Tarjeta secundaria técnica (respetuosa, estilo gráfico de retransmisión)
  const techY = 1394;
  drawRoundedRect(ctx, 80, techY, width - 160, 214, 34);
  ctx.fillStyle = "#0B0D10";
  ctx.fill();

  const absMeters = Math.abs(Math.round(payload.gapMetersAtFinish));
  const absLaps = Math.abs(payload.gapLapsAtFinish);

  ctx.fillStyle = "#F5C518";
  ctx.font = '600 25px "JetBrains Mono", monospace';
  ctx.fillText("REFERENCIA DE PISTA", 132, techY + 66);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = '700 42px "Inter", system-ui, sans-serif';
  const techMain =
    payload.gapMetersAtFinish > 0
      ? `A ${formatIntegerEs(absMeters)} m (${formatDecimalEs(absLaps, 1)} vueltas) del ${payload.derimanTimeDisplay}`
      : payload.gapMetersAtFinish < 0
        ? `${formatIntegerEs(absMeters)} m por delante del ${payload.derimanTimeDisplay}`
        : `Mismo ritmo exacto que el ${payload.derimanTimeDisplay}`;
  ctx.fillText(techMain, 132, techY + 126);

  ctx.fillStyle = "#A9B0BC";
  ctx.font = '500 26px "JetBrains Mono", monospace';
  const techSub = payload.lappingLap
    ? `Cruce de vuelta en la vuelta ${payload.lappingLap} · Deriman ${payload.derimanPaceDisplay}`
    : `Sin doblaje completo · Deriman ${payload.derimanPaceDisplay}`;
  ctx.fillText(techSub, 132, techY + 174);

  // Pie de prestigio limpio
  ctx.fillStyle = "#0B0D10";
  ctx.font = '700 32px "Barlow Condensed", "Arial Narrow", sans-serif';
  ctx.fillText(
    `SIMULADO FRENTE AL ${payload.derimanTimeDisplay} DE @DERIMAN.SNT`,
    80,
    1768,
  );

  ctx.fillStyle = "#5A606B";
  ctx.font = '500 28px "JetBrains Mono", monospace';
  ctx.fillText("deriman-web.vercel.app", 80, 1824);

  return canvas;
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/png");
  });
}

function triggerDirectDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = filename;
  link.href = url;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function shareOrDownloadStoriesCard(
  payload: StoryCardPayload,
): Promise<"shared" | "downloaded" | "cancelled"> {
  const canvas = renderStoriesCanvas(payload);
  const filename = `pista-3d-${payload.trackLengthMeters}m-deriman.png`;
  const blob = await canvasToBlob(canvas);

  if (!blob) {
    const link = document.createElement("a");
    link.download = filename;
    link.href = canvas.toDataURL("image/png");
    link.click();
    return "downloaded";
  }

  if (
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function" &&
    typeof navigator.canShare === "function"
  ) {
    const pngFile = new File([blob], filename, { type: "image/png" });
    if (navigator.canShare({ files: [pngFile] })) {
      try {
        await navigator.share({
          files: [pngFile],
          title: `${payload.headline} · Pista 3D`,
          text: `Simulado frente al ${payload.derimanTimeDisplay} de @deriman.snt`,
        });
        return "shared";
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return "cancelled";
        }
      }
    }
  }

  triggerDirectDownload(blob, filename);
  return "downloaded";
}
