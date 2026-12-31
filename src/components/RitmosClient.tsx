"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatedRunnerSvg } from "@/components/AnimatedRunnerSvg";
import {
  formatDecimalEs,
  formatSecondsAsPace,
  type RitmosEventId,
} from "@/lib/athlete";
import {
  formatKmhLabel,
  formatPaceSecondsAsKmh,
  getEverydayEquivalence,
  getRitmosEvents,
  kmhToRulerPct,
  PACE_MAX_SECONDS,
  PACE_MIN_SECONDS,
  PACE_QUICK_PRESETS,
  paceSecondsToKmh,
  parsePruebaQueryParam,
  parseRitmoQueryParam,
  RITMOS_COLORS,
  TREADMILL_TYPICAL_MAX_KMH,
  URBAN_MILESTONES,
  type UrbanMilestone,
} from "@/lib/ritmos";
import {
  renderRitmosStoryDataUrl,
  shareOrDownloadRitmosStory,
} from "@/lib/ritmosCanvas";

function MilestoneIcon({ type }: { type: UrbanMilestone["icon"] }) {
  if (type === "walk") {
    return (
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="13" cy="5" r="2" />
        <path d="M10 21l2-6 3 2v4" />
        <path d="M9 12l3-3 3 2 3-1" />
        <path d="M12 15l-3 3" />
      </svg>
    );
  }
  if (type === "bike") {
    return (
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="6.5" cy="17.5" r="3.5" />
        <circle cx="17.5" cy="17.5" r="3.5" />
        <path d="M6.5 17.5L11 10h4l2.5 7.5" />
        <path d="M9 10h4.5l-2.5 7.5" />
      </svg>
    );
  }
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="6" cy="18" r="2.5" />
      <circle cx="18" cy="18" r="2.5" />
      <path d="M8.5 18H15l2-11h-2.5" />
      <path d="M16.5 12l1.5 3.5" />
    </svg>
  );
}

function formatStopwatch(seconds: number): string {
  return `${seconds.toFixed(2).padStart(5, "0")} s`;
}

export function RitmosClient() {
  const searchParams = useSearchParams();
  const events = useMemo(() => getRitmosEvents(), []);

  // Lectura tolerante de enlaces profundos (?prueba=3000pc|obstaculos|5000 & ?ritmo=M:SS)
  const initialEvent = parsePruebaQueryParam(searchParams.get("prueba"));
  const initialPace = parseRitmoQueryParam(searchParams.get("ritmo")) ?? 300;

  const [paceSeconds, setPaceSeconds] = useState<number>(initialPace);
  const [eventId, setEventId] = useState<RitmosEventId>(initialEvent);
  const [handle, setHandle] = useState("");

  // Estado de la recta real de 100 m (1:1)
  const [isRunning100m, setIsRunning100m] = useState(false);
  const [elapsed100m, setElapsed100m] = useState(0);
  const elapsed100mRef = useRef(0);

  // Vista previa como <img> real (seleccionable / mantener pulsado en iOS)
  const [previewDataUrl, setPreviewDataUrl] = useState<string>("");
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const [isSharing, setIsSharing] = useState(false);

  const activeEvent = useMemo(
    () => events.find((e) => e.id === eventId) ?? events[0],
    [events, eventId],
  );

  const userSpeedKmh = paceSecondsToKmh(paceSeconds);
  const userKmhDisplay = formatPaceSecondsAsKmh(paceSeconds);
  const user100mSec = paceSeconds / 10;
  const userPaceDisplay = formatSecondsAsPace(paceSeconds);
  const equivalence = getEverydayEquivalence(userSpeedKmh);
  const exceedsTypicalTreadmill =
    activeEvent.derimanKmh > TREADMILL_TYPICAL_MAX_KMH;

  const max100mTime = Math.max(
    user100mSec,
    activeEvent.deriman100mSec,
    activeEvent.elite100mSec,
  );

  const resetStraight = () => {
    setIsRunning100m(false);
    elapsed100mRef.current = 0;
    setElapsed100m(0);
  };

  const handleSetPace = (nextSeconds: number) => {
    setPaceSeconds(nextSeconds);
    resetStraight();
  };

  const handleSelectEvent = (nextId: RitmosEventId) => {
    setEventId(nextId);
    resetStraight();
  };

  // Animación real 1:1 de la recta de 100 metros
  useEffect(() => {
    if (!isRunning100m) return;

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.1);
      lastTs = now;
      const next = Math.min(max100mTime, elapsed100mRef.current + dt);
      elapsed100mRef.current = next;
      setElapsed100m(next);

      if (next >= max100mTime) {
        setIsRunning100m(false);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isRunning100m, max100mTime]);

  const storyPayload = useMemo(
    () => ({
      handle,
      userPaceDisplay,
      userKmh: userSpeedKmh,
      user100mSec,
      equivalenceTitle: equivalence.shortTitle,
      equivalenceDescription: equivalence.description,
      event: activeEvent,
    }),
    [
      handle,
      userPaceDisplay,
      userSpeedKmh,
      user100mSec,
      equivalence.shortTitle,
      equivalence.description,
      activeEvent,
    ],
  );

  // Genera DataURL real para renderizar en <img> seleccionable
  useEffect(() => {
    let active = true;
    const render = () => {
      if (!active) return;
      setPreviewDataUrl(renderRitmosStoryDataUrl(storyPayload));
    };

    render();
    // Si las fuentes web terminan de cargar después del primer pintado, re-renderiza nítido
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(render);
    }

    return () => {
      active = false;
    };
  }, [storyPayload]);

  const handleShareOrSaveStory = async () => {
    setIsSharing(true);
    try {
      const outcome = await shareOrDownloadRitmosStory(storyPayload);
      if (outcome === "shared") {
        setShareStatus("Tarjeta lista para compartir en tu Story.");
      } else if (outcome === "downloaded") {
        setShareStatus("Imagen guardada como mi-ritmo-deriman.png.");
      }
      if (outcome !== "cancelled") {
        window.setTimeout(() => setShareStatus(null), 3200);
      }
    } finally {
      setIsSharing(false);
    }
  };

  // Posiciones sobre la regla urbana (5 -> 25 km/h)
  const userPct = kmhToRulerPct(userSpeedKmh);
  const derimanPct = kmhToRulerPct(activeEvent.derimanKmh);
  const elitePct = kmhToRulerPct(activeEvent.eliteKmh);

  // Progreso de los 3 carriles de 100 m (0..100%)
  const user100mPct = Math.min(100, (elapsed100m / user100mSec) * 100);
  const deriman100mPct = Math.min(
    100,
    (elapsed100m / activeEvent.deriman100mSec) * 100,
  );
  const elite100mPct = Math.min(
    100,
    (elapsed100m / activeEvent.elite100mSec) * 100,
  );

  const straightFinished = elapsed100m >= max100mTime;
  const sliderValue = PACE_MAX_SECONDS + PACE_MIN_SECONDS - paceSeconds;
  const isSteeplechase = activeEvent.id === "3000-obs";
  const straightSegmentsCount = Math.round(activeEvent.distanceMeters / 100);
  const userMetersAtDerimanFinish = Math.round(
    (activeEvent.deriman100mSec / user100mSec) * 100,
  );
  const straightHeadline =
    activeEvent.id === "3000-pc"
      ? `A ${userPaceDisplay} necesitas ${formatDecimalEs(user100mSec, 1)} s para los 100 m. En pista cubierta se pasan en ${formatDecimalEs(activeEvent.deriman100mSec, 1)} s.`
      : activeEvent.id === "3000-obs"
        ? `A ${userPaceDisplay} necesitas ${formatDecimalEs(user100mSec, 1)} s para los 100 m. En obstáculos se pasan en ${formatDecimalEs(activeEvent.deriman100mSec, 1)} s con vallas y ría.`
        : `A ${userPaceDisplay} necesitas ${formatDecimalEs(user100mSec, 1)} s para los 100 m. En el 5.000 se sostienen a ${formatDecimalEs(activeEvent.deriman100mSec, 1)} s.`;

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* BLOQUE 1 — EL VISITANTE ES EL PROTAGONISTA */}
      <section
        aria-label="Tu ritmo habitual"
        className="rounded-2xl bg-bg-surface border border-border-line p-5 sm:p-8 space-y-6"
      >
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-track-blue">
              1 · Tu ritmo habitual
            </span>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono tabular-nums text-xs">
              <span className="font-semibold text-track-blue">
                Tú: {userPaceDisplay} · {userKmhDisplay}
              </span>
              <span className="text-border-strong" aria-hidden="true">
                |
              </span>
              <span className="text-text-secondary">
                {activeEvent.label}: {activeEvent.derimanPaceDisplay} ·{" "}
                {formatKmhLabel(activeEvent.derimanKmh)}
              </span>
            </div>
          </div>

          {/* Botones rápidos */}
          <div className="flex flex-wrap gap-2">
            {PACE_QUICK_PRESETS.map((preset) => {
              const selected = paceSeconds === preset.seconds;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handleSetPace(preset.seconds)}
                  className={`rounded-full px-3.5 py-1.5 font-mono text-xs font-semibold border transition-colors ${
                    selected
                      ? "bg-track-blue text-white border-track-blue"
                      : "bg-bg-base text-text-primary border-border-line hover:border-border-strong"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* Deslizador suave (7:30/km -> 2:45/km) */}
          <div className="pt-2 space-y-1.5">
            <input
              type="range"
              aria-label="Selector de ritmo por kilómetro"
              min={PACE_MIN_SECONDS}
              max={PACE_MAX_SECONDS}
              step={1}
              value={sliderValue}
              onChange={(e) => {
                const inverted =
                  PACE_MAX_SECONDS + PACE_MIN_SECONDS - Number(e.target.value);
                handleSetPace(inverted);
              }}
              className="w-full accent-track-blue cursor-pointer h-2 rounded-lg bg-bg-subtle"
            />
            <div className="flex items-center justify-between font-mono text-[11px] text-text-muted">
              <span>7:30/km (suave)</span>
              <span>5:00/km</span>
              <span>2:45/km (pista)</span>
            </div>
          </div>
        </div>

        {/* Tarjeta inmediata centrada en el usuario */}
        <div className="rounded-2xl bg-bg-base border border-border-line p-5 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-baseline">
            <div>
              <span className="block text-xs text-text-muted">Tu ritmo</span>
              <span className="font-display text-5xl sm:text-6xl font-extrabold leading-none text-text-primary">
                {userPaceDisplay}
              </span>
            </div>
            <div>
              <span className="block text-xs text-text-muted">
                Tu velocidad real
              </span>
              <span
                className="font-display text-4xl sm:text-5xl font-extrabold leading-none"
                style={{ color: RITMOS_COLORS.user }}
              >
                {formatKmhLabel(userSpeedKmh)}
              </span>
            </div>
            <div>
              <span className="block text-xs text-text-muted">
                Cada 100 metros
              </span>
              <span className="font-mono text-2xl sm:text-3xl font-semibold text-text-primary">
                {formatDecimalEs(user100mSec, 1)} s
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-border-line space-y-1">
            <p className="text-sm font-semibold text-text-primary">
              {equivalence.shortTitle}
            </p>
            <p className="text-sm leading-relaxed text-text-secondary">
              {equivalence.description}
            </p>
          </div>
        </div>
      </section>

      {/* BLOQUE 2 — SELECTOR DE PRUEBA Y REGLA URBANA DE VELOCIDADES (5 -> 25 KM/H) */}
      <section
        aria-label="Regla urbana de velocidades"
        className="rounded-2xl bg-bg-surface border border-border-line p-5 sm:p-8 space-y-6"
      >
        <div className="space-y-3">
          <span className="block text-xs font-semibold uppercase tracking-[0.08em] text-track-blue">
            2 · Escala urbana y pista (5 a 25 km/h)
          </span>

          {/* Selector de 1 sola prueba visible a la vez */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {events.map((ev) => {
              const active = ev.id === activeEvent.id;
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => handleSelectEvent(ev.id)}
                  className={`rounded-xl px-4 py-3 text-left border transition-colors ${
                    active
                      ? "bg-text-primary text-white border-text-primary"
                      : "bg-bg-base text-text-primary border-border-line hover:border-border-strong"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-xl font-extrabold uppercase">
                      {ev.label}
                    </span>
                    {ev.isMmp ? (
                      <span className="rounded-full bg-chrono-yellow px-2 py-0.5 font-mono text-[10px] font-semibold text-text-primary">
                        MMP
                      </span>
                    ) : null}
                  </div>
                  <span
                    className={`block font-mono tabular-nums text-xs mt-0.5 ${
                      active ? "text-white/80" : "text-text-secondary"
                    }`}
                  >
                    {ev.derimanMarkDisplay} · {ev.derimanPaceDisplay} ·{" "}
                    {formatKmhLabel(ev.derimanKmh)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Contexto cotidiano real de la prueba elegida */}
        <p className="text-sm sm:text-base leading-relaxed text-text-secondary bg-bg-base rounded-xl p-4 border border-border-line">
          {activeEvent.everydayContext}
        </p>

        {/* Regla Visual Urbana (5 km/h -> 25 km/h) — jerarquía limpia sin texto bajo la barra */}
        <div className="pt-2 pb-1 space-y-5">
          {/* Leyenda superior con los 3 colores exactos */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
            <span className="inline-flex items-center gap-2 font-semibold text-text-primary">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: RITMOS_COLORS.user }}
              />
              Tú · {formatKmhLabel(userSpeedKmh)}
            </span>
            <span className="inline-flex items-center gap-2 font-medium text-text-primary">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: RITMOS_COLORS.deriman }}
              />
              Deriman · {formatKmhLabel(activeEvent.derimanKmh)}
            </span>
            <span className="inline-flex items-center gap-2 font-medium text-text-primary">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: RITMOS_COLORS.elite }}
              />
              Élite ({activeEvent.eliteMarkDisplay}) ·{" "}
              {formatKmhLabel(activeEvent.eliteKmh)}
            </span>
          </div>

          {/* Barra limpia: arriba solo píldora Tú (clamped), sobre la barra los 3 puntos, debajo solo escala */}
          <div className="pt-10 pb-2">
            <div className="relative">
              {/* Píldora móvil azul de Tú con clamp para no desbordar nunca */}
              <div
                style={{
                  left: `clamp(42px, ${userPct}%, calc(100% - 42px))`,
                  backgroundColor: RITMOS_COLORS.user,
                }}
                className="absolute -top-9 -translate-x-1/2 z-30 whitespace-nowrap rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold text-white shadow-xs transition-[left] duration-100"
              >
                Tú · {formatDecimalEs(userSpeedKmh, 1)}
              </div>

              <div className="relative h-3 rounded-full bg-bg-subtle border border-border-line">
                {/* Hitos cotidianos fijos (6, 16, 20 km/h) */}
                {URBAN_MILESTONES.map((milestone) => {
                  const left = kmhToRulerPct(milestone.kmh);
                  return (
                    <div
                      key={milestone.kmh}
                      style={{ left: `${left}%` }}
                      className="absolute top-0 bottom-0 -translate-x-1/2 pointer-events-none"
                    >
                      <div className="w-px h-full bg-border-strong" />
                    </div>
                  );
                })}

                {/* Punto Élite (negro tinta) */}
                <div
                  style={{
                    left: `${elitePct}%`,
                    backgroundColor: RITMOS_COLORS.elite,
                  }}
                  title={`Élite: ${formatKmhLabel(activeEvent.eliteKmh)}`}
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-10 h-4 w-4 rounded-full border-2 border-white shadow-xs transition-[left] duration-200"
                />

                {/* Punto Deriman (ámbar marcador) */}
                <div
                  style={{
                    left: `${derimanPct}%`,
                    backgroundColor: RITMOS_COLORS.deriman,
                  }}
                  title={`Deriman: ${formatKmhLabel(activeEvent.derimanKmh)}`}
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-20 h-4 w-4 rounded-full border-2 border-white shadow-xs transition-[left] duration-200"
                />

                {/* Punto Tú (azul pista protagonista) */}
                <div
                  style={{
                    left: `${userPct}%`,
                    backgroundColor: RITMOS_COLORS.user,
                  }}
                  title={`Tú: ${formatKmhLabel(userSpeedKmh)}`}
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-30 h-5 w-5 rounded-full border-2 border-white shadow-xs transition-[left] duration-100"
                />
              </div>
            </div>

            {/* Escala numérica limpia sin ningún texto flotante compitiendo */}
            <div className="mt-3 flex items-center justify-between font-mono text-[11px] text-text-muted">
              <span>5 km/h</span>
              <span>10</span>
              <span>15</span>
              <span>20</span>
              <span>25 km/h</span>
            </div>
          </div>

          {/* Hitos cotidianos con iconos finos */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {URBAN_MILESTONES.map((m) => (
              <div
                key={m.kmh}
                className="flex items-center gap-2.5 rounded-xl bg-bg-base px-3.5 py-2.5 border border-border-line text-xs text-text-secondary"
              >
                <span className="text-text-primary shrink-0">
                  <MilestoneIcon type={m.icon} />
                </span>
                <span className="font-mono font-semibold text-text-primary">
                  {m.kmh} km/h
                </span>
                <span className="truncate">{m.label}</span>
              </div>
            ))}
          </div>

          {/* Tabla resumen compacta de la prueba activa */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="rounded-xl bg-bg-base p-4 border border-border-line flex items-center justify-between gap-3">
              <div>
                <span className="block text-xs text-text-muted">
                  Deriman · {activeEvent.label}
                </span>
                <span className="font-display text-3xl font-extrabold text-text-primary">
                  {activeEvent.derimanMarkDisplay}
                </span>
              </div>
              <div className="text-right font-mono text-xs text-text-secondary space-y-0.5">
                <span className="block font-semibold text-text-primary">
                  {activeEvent.derimanPaceDisplay} ·{" "}
                  {formatKmhLabel(activeEvent.derimanKmh)}
                </span>
                <span className="block">
                  {formatDecimalEs(activeEvent.deriman100mSec, 1)} s / 100 m
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-bg-base p-4 border border-border-line flex items-center justify-between gap-3">
              <div>
                <span className="block text-xs text-text-muted">
                  Élite mundial · {activeEvent.label}
                </span>
                <span className="font-display text-3xl font-extrabold text-text-primary">
                  {activeEvent.eliteMarkDisplay}
                </span>
              </div>
              <div className="text-right font-mono text-xs text-text-secondary space-y-0.5">
                <span className="block font-semibold text-text-primary">
                  {activeEvent.elitePaceDisplay} ·{" "}
                  {formatKmhLabel(activeEvent.eliteKmh)}
                </span>
                <span className="block">
                  {formatDecimalEs(activeEvent.elite100mSec, 1)} s / 100 m
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BLOQUE MODO CINTA — EN LA CINTA DEL GIMNASIO (ESTÉTICA EDITORIAL CLARA) */}
      <section
        aria-label="Modo cinta de gimnasio"
        className="rounded-2xl bg-bg-surface border border-neutral-200 p-5 sm:p-7 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-1">
            <span className="block font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-track-blue">
              Modo cinta
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-[0.01em] text-text-primary leading-none">
              Pruébalo en la cinta del gimnasio
            </h2>
          </div>

          <span className="rounded-full bg-bg-base border border-neutral-200 px-3 py-1 font-mono tabular-nums text-[11px] font-medium text-text-secondary">
            Tope habitual: 20,0 km/h
          </span>
        </div>

        {/* Comparativa directa de velocidad en 2 columnas limpias (sin truncar en iPhone) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-xl bg-bg-base border border-neutral-200 p-4 space-y-1">
            <span className="block font-mono text-[11px] uppercase tracking-[0.06em] text-text-muted">
              Tu ritmo elegido
            </span>
            <span className="block font-mono tabular-nums text-3xl sm:text-4xl font-bold tracking-tight text-track-blue">
              {userKmhDisplay}
            </span>
            <span className="block font-mono tabular-nums text-xs text-text-secondary">
              {userPaceDisplay} · velocidad equivalente en cinta
            </span>
          </div>

          <div className="rounded-xl bg-bg-base border border-neutral-200 p-4 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-text-muted">
                Referencia · {activeEvent.label}
              </span>
              {exceedsTypicalTreadmill ? (
                <span className="rounded-full bg-chrono-yellow/25 px-2 py-0.5 font-mono tabular-nums text-[10px] font-semibold text-text-primary">
                  &gt; 20,0 km/h
                </span>
              ) : (
                <span className="rounded-full bg-bg-surface border border-neutral-200 px-2 py-0.5 font-mono tabular-nums text-[10px] font-medium text-text-secondary">
                  En el tope
                </span>
              )}
            </div>
            <span className="block font-mono tabular-nums text-3xl sm:text-4xl font-bold tracking-tight text-text-primary">
              {formatKmhLabel(activeEvent.derimanKmh)}
            </span>
            <span className="block font-mono tabular-nums text-xs text-text-secondary">
              {activeEvent.derimanPaceDisplay} · Deriman (
              {activeEvent.derimanMarkDisplay})
            </span>
          </div>
        </div>

        {/* Detector inteligente de tope de cinta (20,0 km/h) */}
        <div className="rounded-xl bg-bg-base border border-neutral-200 border-l-2 border-l-chrono-yellow-deep px-4 py-3 text-xs sm:text-sm leading-relaxed text-text-secondary">
          {exceedsTypicalTreadmill ? (
            <p>
              Muchas cintas comerciales de gimnasio tienen el tope en{" "}
              <strong className="font-mono tabular-nums font-semibold text-text-primary">
                20,0 km/h (3:00/km)
              </strong>
              , así que {activeEvent.label} (
              <span className="font-mono tabular-nums font-medium text-text-primary">
                {formatKmhLabel(activeEvent.derimanKmh)}
              </span>
              ) ya supera el límite de la mayoría de máquinas. Si les apetece
              sentir esa velocidad real, pueden tomar{" "}
              <span className="font-mono tabular-nums font-medium text-text-primary">
                20,0 km/h
              </span>{" "}
              (ritmo de{" "}
              <span className="font-mono tabular-nums font-medium text-text-primary">
                14:58
              </span>{" "}
              en 5.000 m) en bloques muy cortos de 15–30 s.
            </p>
          ) : (
            <p>
              <strong className="font-mono tabular-nums font-semibold text-text-primary">
                20,0 km/h (3:00/km)
              </strong>{" "}
              coincide exactamente con el tope habitual de la mayoría de cintas
              de gimnasio. Sentirlo en bloques muy breves de 15–30 s basta para
              hacerse una idea real del paso sostenido de 5.000 m (
              <span className="font-mono tabular-nums font-medium text-text-primary">
                14:58
              </span>
              ).
            </p>
          )}
        </div>

        {/* Aviso de seguridad sobrio y siempre visible (máx. 2 líneas) */}
        <p className="pt-3 border-t border-neutral-200 text-xs leading-relaxed text-text-muted">
          Si deciden probarlo en el gimnasio: calienten antes, suban la
          velocidad poco a poco, empiecen con bloques cortos de 15–30 s y usen
          siempre la pinza de seguridad.
        </p>
      </section>

      {/* BLOQUE 3 — ESTACIÓN OSCURA DE TELEMETRÍA: RECTA REAL DE 100 M (1:1) */}
      <section
        aria-label="Recta real de 100 metros en tiempo real"
        className="relative overflow-hidden rounded-2xl bg-[#070B14] border border-white/10 p-5 sm:p-8 shadow-xl shadow-black/15 text-white space-y-6"
      >
        {/* Resplandores atmosféricos sutiles */}
        <div
          className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 h-56 w-[480px] rounded-full bg-[#38BDF8]/12 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 right-0 h-44 w-64 rounded-full bg-[#F59E0B]/8 blur-3xl"
          aria-hidden="true"
        />

        {/* Cabecera dinámica + cronómetro digital */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#38BDF8]">
                3 · Telemetría 1:1 · Recta de 100 m
              </span>
              <span className="rounded-full bg-white/[0.06] border border-white/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-white/70">
                {activeEvent.label}
              </span>
            </div>

            <h2 className="text-lg sm:text-xl font-semibold leading-snug text-white">
              {straightHeadline}
            </h2>
          </div>

          {/* Cronómetro digital de precisión */}
          <div className="shrink-0 self-start rounded-xl bg-white/[0.04] border border-white/10 px-4 py-2.5 backdrop-blur-xs">
            <div className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full transition-colors ${
                  isRunning100m
                    ? "bg-[#38BDF8] shadow-[0_0_8px_#38BDF8] animate-pulse"
                    : straightFinished
                      ? "bg-[#F59E0B] shadow-[0_0_8px_#F59E0B]"
                      : "bg-white/30"
                }`}
              />
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/55">
                {isRunning100m
                  ? "En curso"
                  : straightFinished
                    ? "Completado"
                    : "Crono real"}
              </span>
            </div>
            <span className="mt-0.5 block font-mono tabular-nums text-2xl font-semibold tracking-tight text-white">
              {formatStopwatch(elapsed100m)}
            </span>
          </div>
        </div>

        {/* Escenario de pista con rejilla milimetrada y carriles */}
        <div className="relative z-10 rounded-xl bg-[#0B1220]/90 border border-white/10 p-3.5 sm:p-5 space-y-4">
          {/* Regla superior de metros (+ indicador discreto de vallas en obstáculos) */}
          <div className="relative px-3.5">
            <div className="flex items-center justify-between font-mono tabular-nums text-[10px] uppercase tracking-[0.06em] text-white/45">
              <span>0 m</span>
              <span>25 m</span>
              <span>50 m</span>
              <span>75 m</span>
              <span className="text-[#F59E0B] font-semibold">100 m</span>
            </div>

            {isSteeplechase ? (
              <div className="relative h-4 mt-1">
                <span
                  style={{ left: "35%" }}
                  className="absolute top-0 -translate-x-1/2 rounded bg-[#F59E0B]/15 border border-[#F59E0B]/35 px-1.5 py-px font-mono text-[9px] text-[#F59E0B] whitespace-nowrap"
                >
                  Valla 91,4 cm
                </span>
                <span
                  style={{ left: "72%" }}
                  className="absolute top-0 -translate-x-1/2 rounded bg-[#F59E0B]/15 border border-[#F59E0B]/35 px-1.5 py-px font-mono text-[9px] text-[#F59E0B] whitespace-nowrap"
                >
                  Valla 91,4 cm
                </span>
              </div>
            ) : null}
          </div>

          {/* 3 carriles horizontales con silueta SVG + estela degradada luminosa */}
          <div className="space-y-3.5">
            {[
              {
                key: "user",
                label: handle.trim() || "Tú",
                sub: userPaceDisplay,
                color: "#38BDF8",
                trailMid: "rgba(56, 189, 248, 0.32)",
                glow: "rgba(56, 189, 248, 0.65)",
                pct: user100mPct,
                targetSec: user100mSec,
                speedKmh: userSpeedKmh,
                finished: elapsed100m >= user100mSec,
              },
              {
                key: "deriman",
                label: "Deriman",
                sub: activeEvent.derimanPaceDisplay,
                color: "#F59E0B",
                trailMid: "rgba(245, 158, 11, 0.32)",
                glow: "rgba(245, 158, 11, 0.65)",
                pct: deriman100mPct,
                targetSec: activeEvent.deriman100mSec,
                speedKmh: activeEvent.derimanKmh,
                finished: elapsed100m >= activeEvent.deriman100mSec,
              },
              {
                key: "elite",
                label: "Élite mundial",
                sub: activeEvent.elitePaceDisplay,
                color: "#E2E8F0",
                trailMid: "rgba(226, 232, 240, 0.24)",
                glow: "rgba(226, 232, 240, 0.55)",
                pct: elite100mPct,
                targetSec: activeEvent.elite100mSec,
                speedKmh: activeEvent.eliteKmh,
                finished: elapsed100m >= activeEvent.elite100mSec,
              },
            ].map((lane) => (
              <div key={lane.key} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs px-0.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{
                        backgroundColor: lane.color,
                        boxShadow: `0 0 8px ${lane.glow}`,
                      }}
                    />
                    <span className="font-semibold text-white truncate">
                      {lane.label}
                    </span>
                    <span className="font-mono tabular-nums text-[11px] text-white/50">
                      {lane.sub}
                    </span>
                  </div>

                  <span
                    className={`shrink-0 font-mono tabular-nums text-xs font-semibold ${
                      lane.finished ? "text-white" : "text-white/55"
                    }`}
                  >
                    {lane.finished ? (
                      <span className="inline-flex items-center gap-1.5">
                        <span style={{ color: lane.color }}>
                          {formatStopwatch(lane.targetSec)}
                        </span>
                        <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] uppercase tracking-[0.08em] text-white/80">
                          Meta
                        </span>
                      </span>
                    ) : (
                      `${Math.round(lane.pct)} m`
                    )}
                  </span>
                </div>

                {/* Carril de pista con rejilla y estela */}
                <div className="relative h-11 rounded-xl bg-white/[0.03] border border-white/10 overflow-hidden px-3.5">
                  <div className="relative h-full w-full">
                    {/* Cuartos de recta */}
                    <div className="pointer-events-none absolute inset-y-0 left-0 w-px bg-white/15" />
                    <div className="pointer-events-none absolute inset-y-0 left-1/4 w-px border-l border-dashed border-white/10" />
                    <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px border-l border-dashed border-white/10" />
                    <div className="pointer-events-none absolute inset-y-0 left-3/4 w-px border-l border-dashed border-white/10" />

                    {/* Línea de meta destacada en 100 m */}
                    <div className="pointer-events-none absolute inset-y-0 right-0 w-[2px] bg-gradient-to-b from-white/75 via-[#F59E0B] to-white/75" />

                    {/* Marcadores de valla (91,4 cm) en 3.000 m Obstáculos */}
                    {isSteeplechase ? (
                      <>
                        <div
                          style={{ left: "35%" }}
                          className="pointer-events-none absolute inset-y-1.5 -translate-x-1/2 flex flex-col items-center justify-between"
                        >
                          <span className="h-1 w-2.5 rounded-xs bg-[#F59E0B]/70" />
                          <span className="w-px flex-1 border-l border-dashed border-[#F59E0B]/35" />
                          <span className="h-0.5 w-2 rounded-xs bg-[#F59E0B]/50" />
                        </div>
                        <div
                          style={{ left: "72%" }}
                          className="pointer-events-none absolute inset-y-1.5 -translate-x-1/2 flex flex-col items-center justify-between"
                        >
                          <span className="h-1 w-2.5 rounded-xs bg-[#F59E0B]/70" />
                          <span className="w-px flex-1 border-l border-dashed border-[#F59E0B]/35" />
                          <span className="h-0.5 w-2 rounded-xs bg-[#F59E0B]/50" />
                        </div>
                      </>
                    ) : null}

                    {/* Estela luminosa de velocidad detrás de la silueta */}
                    {lane.pct > 0.3 ? (
                      <div
                        style={{
                          width: `${lane.pct}%`,
                          background: `linear-gradient(90deg, transparent 0%, ${lane.trailMid} 58%, ${lane.color} 100%)`,
                          filter: `drop-shadow(0 0 6px ${lane.glow})`,
                        }}
                        className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 h-3.5 rounded-r-full opacity-75"
                      />
                    ) : null}

                    {lane.pct > 0.3 ? (
                      <div
                        style={{
                          width: `${lane.pct}%`,
                          background: `linear-gradient(90deg, transparent 0%, ${lane.color} 100%)`,
                        }}
                        className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 h-[2px] rounded-r-full opacity-95"
                      />
                    ) : null}

                    {/* Corredor SVG articulado con zancada animada según velocidad real */}
                    <div
                      style={{ left: `${lane.pct}%` }}
                      className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
                    >
                      <AnimatedRunnerSvg
                        color={lane.color}
                        glowColor={lane.glow}
                        isRunning={isRunning100m && !lane.finished}
                        speedKmh={lane.speedKmh}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tira inferior de telemetría en vivo (3 micro-indicadores limpios) */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="rounded-xl bg-white/[0.04] border border-white/10 px-4 py-3">
            <span className="block font-mono text-[10px] uppercase tracking-[0.08em] text-white/50">
              Al cruzar Deriman los 100 m
            </span>
            <p className="mt-1 text-xs sm:text-sm font-medium text-white">
              {userMetersAtDerimanFinish >= 100 ? (
                <>
                  Tu ritmo ya está en{" "}
                  <span className="font-mono tabular-nums font-semibold text-[#38BDF8]">
                    meta (100 m)
                  </span>
                </>
              ) : (
                <>
                  Tu ritmo va por el{" "}
                  <span className="font-mono tabular-nums font-semibold text-[#38BDF8]">
                    metro {userMetersAtDerimanFinish}
                  </span>
                </>
              )}
            </p>
          </div>

          <div className="rounded-xl bg-white/[0.04] border border-white/10 px-4 py-3">
            <span className="block font-mono text-[10px] uppercase tracking-[0.08em] text-white/50">
              Escala completa de prueba
            </span>
            <p className="mt-1 text-xs sm:text-sm font-medium text-white">
              <span className="font-mono tabular-nums font-semibold text-[#F59E0B]">
                ×{straightSegmentsCount} tramos
              </span>{" "}
              <span className="text-white/70">de 100 m seguidos</span>
            </p>
          </div>

          <div className="rounded-xl bg-white/[0.04] border border-white/10 px-4 py-3">
            <span className="block font-mono text-[10px] uppercase tracking-[0.08em] text-white/50">
              Referencia por recta
            </span>
            <p className="mt-1 font-mono tabular-nums text-xs sm:text-sm font-semibold text-white">
              <span className="text-[#38BDF8]">
                {formatDecimalEs(user100mSec, 1)} s
              </span>
              <span className="text-white/35 mx-1.5">vs</span>
              <span className="text-[#F59E0B]">
                {formatDecimalEs(activeEvent.deriman100mSec, 1)} s
              </span>
            </p>
          </div>
        </div>

        {/* Controles limpios */}
        <div className="relative z-10 flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => {
              if (straightFinished) {
                elapsed100mRef.current = 0;
                setElapsed100m(0);
                setIsRunning100m(true);
              } else {
                setIsRunning100m((prev) => !prev);
              }
            }}
            className="rounded-full bg-[#38BDF8] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#070B14] hover:bg-[#5ccbfd] transition-colors"
          >
            {isRunning100m
              ? "Pausar"
              : straightFinished
                ? "Repetir 100 m"
                : elapsed100m > 0
                  ? "Continuar"
                  : "Lanzar 100 m en tiempo real"}
          </button>

          <button
            type="button"
            onClick={resetStraight}
            className="rounded-full bg-white/[0.06] border border-white/15 px-4 py-2.5 text-xs sm:text-sm font-medium text-white/85 hover:bg-white/[0.12] transition-colors"
          >
            Reiniciar
          </button>
        </div>
      </section>

      {/* BLOQUE 4 — TARJETA EDITORIAL 9:16 (ÚNICA SALIDA PRINCIPAL) */}
      <section
        aria-label="Tarjeta editorial para Stories"
        className="rounded-2xl bg-bg-surface border border-border-line p-5 sm:p-8 space-y-6"
      >
        <div className="space-y-1">
          <span className="block text-xs font-semibold uppercase tracking-[0.08em] text-track-blue">
            4 · Tu tarjeta 9:16
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-text-primary leading-none">
            Guárdala para tu Story
          </h2>
          <p className="text-sm text-text-secondary">
            Personalízala con tu usuario si quieres y compártela o guárdala en
            formato vertical nítido (1080×1920).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Controles + guardar / compartir */}
          <div className="md:col-span-6 space-y-5">
            <label className="block space-y-1.5">
              <span className="block text-xs font-medium text-text-secondary">
                Tu @usuario de Instagram (opcional)
              </span>
              <input
                type="text"
                maxLength={28}
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="@tu.usuario"
                className="w-full rounded-xl bg-bg-base border border-border-line px-4 py-2.5 text-sm font-medium text-text-primary placeholder:text-text-muted focus:border-track-blue focus:outline-none"
              />
            </label>

            <div className="rounded-xl bg-bg-base border border-border-line p-4 space-y-2 text-xs text-text-secondary">
              <p className="font-semibold text-text-primary">
                Qué incluye tu tarjeta:
              </p>
              <ul className="space-y-1">
                <li>
                  • Tu ritmo ({userPaceDisplay} · {userKmhDisplay}) y su
                  equivalencia cotidiana.
                </li>
                <li>
                  • Escala real en km/h con Tú, Patinete (20,0 km/h), Deriman (
                  {activeEvent.derimanPaceDisplay} ·{" "}
                  {formatKmhLabel(activeEvent.derimanKmh)}) y Élite en{" "}
                  {activeEvent.label}.
                </li>
                <li>• Formato vertical 9:16 listo para Instagram Stories.</li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                disabled={isSharing}
                onClick={handleShareOrSaveStory}
                className="w-full rounded-full bg-text-primary px-6 py-3.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60 transition-opacity"
              >
                {isSharing
                  ? "Preparando imagen..."
                  : "Guardar o compartir para mi Story"}
              </button>

              {shareStatus ? (
                <p className="text-center text-xs font-medium text-track-blue">
                  {shareStatus}
                </p>
              ) : null}

              <p className="text-center text-xs text-text-muted">
                En Instagram, también puedes mantener pulsada la imagen para
                guardarla en Fotos.
              </p>

              <p className="text-center text-xs text-text-secondary">
                Si lo pruebas en cinta o en pista y subes la tarjeta a Stories,
                menciona a{" "}
                <span className="font-mono font-medium text-text-primary">
                  @deriman.snt
                </span>{" "}
                para verlo.
              </p>
            </div>
          </div>

          {/* Vista previa como <img> real seleccionable en iPhone / Instagram */}
          <div className="md:col-span-6 flex justify-center">
            <div className="w-full max-w-[270px] aspect-[9/16] rounded-2xl overflow-hidden border border-border-line bg-bg-base shadow-sm flex items-center justify-center">
              {previewDataUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={previewDataUrl}
                  alt="Vista previa de tu tarjeta 9:16 para Stories"
                  className="w-full h-full object-contain block"
                />
              ) : (
                <span className="text-xs text-text-muted">
                  Generando vista previa...
                </span>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
