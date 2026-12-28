"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  formatDecimalEs,
  formatSecondsAsPace,
  type RitmosEventId,
} from "@/lib/athlete";
import {
  formatKmhLabel,
  getEverydayEquivalence,
  getRitmosEvents,
  kmhToRulerPct,
  PACE_MAX_SECONDS,
  PACE_MIN_SECONDS,
  PACE_QUICK_PRESETS,
  RITMOS_COLORS,
  URBAN_MILESTONES,
  type UrbanMilestone,
} from "@/lib/ritmos";
import {
  downloadRitmosStoryPng,
  drawRitmosStoryCard,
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

export function RitmosClient() {
  const searchParams = useSearchParams();
  const events = useMemo(() => getRitmosEvents(), []);

  const initialEventParam = searchParams.get("prueba");
  const initialEvent: RitmosEventId =
    initialEventParam === "3000-obs" || initialEventParam === "5000-al"
      ? initialEventParam
      : "3000-pc";

  // Estado del usuario (protagonista desde el segundo 1)
  const [paceSeconds, setPaceSeconds] = useState<number>(300); // 5:00/km
  const [eventId, setEventId] = useState<RitmosEventId>(initialEvent);
  const [handle, setHandle] = useState("");

  // Estado de la recta real de 100 m (1:1)
  const [isRunning100m, setIsRunning100m] = useState(false);
  const [elapsed100m, setElapsed100m] = useState(0);
  const elapsed100mRef = useRef(0);

  // Vista previa Canvas 9:16
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [downloadedNotice, setDownloadedNotice] = useState(false);

  const activeEvent = useMemo(
    () => events.find((e) => e.id === eventId) ?? events[0],
    [events, eventId],
  );

  const userSpeedKmh = 3600 / paceSeconds;
  const user100mSec = paceSeconds / 10;
  const userPaceDisplay = formatSecondsAsPace(paceSeconds);
  const equivalence = getEverydayEquivalence(userSpeedKmh);

  const max100mTime = Math.max(
    user100mSec,
    activeEvent.deriman100mSec,
    activeEvent.elite100mSec,
  );

  // Reinicia la recta si el usuario cambia ritmo o prueba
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

  // Actualiza automáticamente la vista previa 9:16 en pantalla
  useEffect(() => {
    if (previewCanvasRef.current) {
      drawRitmosStoryCard(previewCanvasRef.current, storyPayload);
    }
  }, [storyPayload]);

  const handleDownloadStory = () => {
    downloadRitmosStoryPng(storyPayload);
    setDownloadedNotice(true);
    window.setTimeout(() => setDownloadedNotice(false), 2600);
  };

  // Posiciones sobre la regla urbana (5 -> 25 km/h)
  const userPct = kmhToRulerPct(userSpeedKmh);
  const derimanPct = kmhToRulerPct(activeEvent.derimanKmh);
  const elitePct = kmhToRulerPct(activeEvent.eliteKmh);

  // Evita que la etiqueta de "Tú" se salga por los bordes en móvil
  const userLabelTransform =
    userPct < 14
      ? "translateX(0%)"
      : userPct > 86
        ? "translateX(-100%)"
        : "translateX(-50%)";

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

  // Valor del deslizador (izquierda = 7:30/km, derecha = 2:45/km)
  const sliderValue = PACE_MAX_SECONDS + PACE_MIN_SECONDS - paceSeconds;

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* BLOQUE 1 — EL VISITANTE ES EL PROTAGONISTA */}
      <section
        aria-label="Tu ritmo habitual"
        className="rounded-2xl bg-bg-surface border border-border-line p-5 sm:p-8 space-y-6"
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-track-blue">
              1 · Tu ritmo habitual
            </span>
            <span className="font-mono text-sm font-semibold text-text-primary">
              {userPaceDisplay}
            </span>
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
                    className={`block font-mono text-xs mt-0.5 ${
                      active ? "text-white/80" : "text-text-secondary"
                    }`}
                  >
                    Deriman {ev.derimanMarkDisplay} · {ev.derimanPaceDisplay}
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

        {/* Regla Visual Urbana (5 km/h -> 25 km/h) sin solapamientos en iPhone */}
        <div className="pt-2 pb-1 space-y-5">
          {/* Leyenda clara de los 3 marcadores */}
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

          {/* Contenedor de la regla */}
          <div className="px-1 pt-9 pb-11">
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

              {/* Marcador 1: TÚ (etiqueta arriba) */}
              <div
                style={{ left: `${userPct}%` }}
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-30 transition-[left] duration-100"
              >
                <div
                  style={{
                    transform: userLabelTransform,
                    backgroundColor: RITMOS_COLORS.user,
                  }}
                  className="absolute -top-9 left-1/2 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-xs"
                >
                  Tú · {formatDecimalEs(userSpeedKmh, 1)}
                </div>
                <div
                  style={{ backgroundColor: RITMOS_COLORS.user }}
                  className="h-5 w-5 rounded-full border-2 border-white shadow-xs"
                />
              </div>

              {/* Marcador 2: DERIMAN (etiqueta abajo desplazada a la izquierda para no tocar Élite) */}
              <div
                style={{ left: `${derimanPct}%` }}
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-20 transition-[left] duration-200"
              >
                <div
                  style={{ backgroundColor: RITMOS_COLORS.deriman }}
                  className="h-4 w-4 rounded-full border-2 border-white shadow-xs"
                />
                <div
                  style={{ color: RITMOS_COLORS.deriman }}
                  className="absolute top-6 left-1/2 -translate-x-[78%] whitespace-nowrap font-mono text-[10px] sm:text-[11px] font-semibold"
                >
                  Deriman · {formatDecimalEs(activeEvent.derimanKmh, 1)}
                </div>
              </div>

              {/* Marcador 3: ÉLITE (etiqueta arriba/derecha anclada al borde derecho) */}
              <div
                style={{ left: `${elitePct}%` }}
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-10 transition-[left] duration-200"
              >
                <div
                  style={{ backgroundColor: RITMOS_COLORS.elite }}
                  className="h-4 w-4 rounded-full border-2 border-white shadow-xs"
                />
                <div
                  style={{ color: RITMOS_COLORS.elite }}
                  className="absolute top-6 right-0 whitespace-nowrap font-mono text-[10px] sm:text-[11px] font-semibold"
                >
                  Élite · {formatDecimalEs(activeEvent.eliteKmh, 1)}
                </div>
              </div>
            </div>

            {/* Escala numérica limpia */}
            <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-text-muted">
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

      {/* BLOQUE 3 — RECTA REAL DE 100 METROS EN TIEMPO REAL (1:1) */}
      <section
        aria-label="Recta real de 100 metros"
        className="rounded-2xl bg-bg-surface border border-border-line p-5 sm:p-8 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div className="space-y-1">
            <span className="block text-xs font-semibold uppercase tracking-[0.08em] text-track-blue">
              3 · Tiempo real (1:1)
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-text-primary leading-none">
              Recta de 100 metros
            </h2>
          </div>

          <div className="rounded-xl bg-bg-base border border-border-line px-4 py-2 self-start sm:self-auto">
            <span className="block text-[10px] uppercase tracking-[0.08em] text-text-muted">
              Cronómetro real
            </span>
            <span className="font-mono text-xl font-semibold text-text-primary">
              {formatDecimalEs(elapsed100m, 1)} s
            </span>
          </div>
        </div>

        {/* 3 carriles rectos horizontales (0 m -> 100 m) */}
        <div className="space-y-4">
          {[
            {
              key: "user",
              label: handle.trim() || "Tu carril",
              sub: userPaceDisplay,
              color: RITMOS_COLORS.user,
              pct: user100mPct,
              targetSec: user100mSec,
              finished: elapsed100m >= user100mSec,
            },
            {
              key: "deriman",
              label: "Deriman",
              sub: activeEvent.derimanPaceDisplay,
              color: RITMOS_COLORS.deriman,
              pct: deriman100mPct,
              targetSec: activeEvent.deriman100mSec,
              finished: elapsed100m >= activeEvent.deriman100mSec,
            },
            {
              key: "elite",
              label: "Élite mundial",
              sub: activeEvent.elitePaceDisplay,
              color: RITMOS_COLORS.elite,
              pct: elite100mPct,
              targetSec: activeEvent.elite100mSec,
              finished: elapsed100m >= activeEvent.elite100mSec,
            },
          ].map((lane) => (
            <div key={lane.key} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: lane.color }}
                  />
                  <span className="font-semibold text-text-primary">
                    {lane.label}
                  </span>
                  <span className="font-mono text-text-muted">{lane.sub}</span>
                </div>

                <span
                  className={`font-mono font-semibold ${
                    lane.finished ? "text-text-primary" : "text-text-muted"
                  }`}
                >
                  {lane.finished
                    ? `${formatDecimalEs(lane.targetSec, 1)} s · Meta`
                    : `${Math.round(lane.pct)} m`}
                </span>
              </div>

              <div className="relative h-8 rounded-xl bg-bg-base border border-border-line overflow-hidden">
                {/* Marcas de 25 m, 50 m y 75 m */}
                <div className="pointer-events-none absolute inset-y-0 left-1/4 w-px border-l border-dashed border-border-strong/60" />
                <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px border-l border-dashed border-border-strong/60" />
                <div className="pointer-events-none absolute inset-y-0 left-3/4 w-px border-l border-dashed border-border-strong/60" />

                {/* Estela recorrida */}
                <div
                  style={{
                    width: `${lane.pct}%`,
                    backgroundColor: lane.color,
                  }}
                  className="h-full opacity-20"
                />

                {/* Corredor en su metro exacto */}
                <div
                  style={{
                    left: `calc(${lane.pct}% - ${lane.pct > 94 ? 14 : 6}px)`,
                    backgroundColor: lane.color,
                  }}
                  className="absolute top-1/2 -translate-y-1/2 h-4 w-4 rounded-full border-2 border-white shadow-xs"
                />
              </div>
            </div>
          ))}

          <div className="flex items-center justify-between font-mono text-[10px] text-text-muted px-0.5">
            <span>0 m</span>
            <span>25 m</span>
            <span>50 m</span>
            <span>75 m</span>
            <span>100 m</span>
          </div>
        </div>

        {/* Controles */}
        <div className="flex flex-wrap items-center gap-2.5">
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
            className="rounded-full bg-track-blue px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:opacity-90 transition-opacity"
          >
            {isRunning100m
              ? "Pausar"
              : straightFinished
                ? "Repetir 100 metros"
                : elapsed100m > 0
                  ? "Continuar"
                  : "Ver 100 metros a velocidad real"}
          </button>

          <button
            type="button"
            onClick={resetStraight}
            className="rounded-full bg-bg-base border border-border-line px-4 py-2.5 text-xs sm:text-sm font-medium text-text-primary hover:border-border-strong transition-colors"
          >
            Reiniciar
          </button>
        </div>

        <p className="text-xs sm:text-sm text-text-secondary pt-2 border-t border-border-line">
          {activeEvent.straightContext}
        </p>
      </section>

      {/* BLOQUE 4 — TARJETA EDITORIAL 9:16 PARA STORIES CON VISTA PREVIA VISIBLE */}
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
            Personalízala con tu usuario si quieres y descárgala en formato
            vertical nítido (1080×1920).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Controles + descarga */}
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
                  • Tu ritmo ({userPaceDisplay} · {formatKmhLabel(userSpeedKmh)})
                  y su equivalencia cotidiana.
                </li>
                <li>
                  • Mini-regla con Tú, Patinete (20 km/h), Deriman y Élite en{" "}
                  {activeEvent.label}.
                </li>
                <li>• Formato vertical 9:16 listo para Instagram Stories.</li>
              </ul>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={handleDownloadStory}
                className="w-full rounded-full bg-text-primary px-6 py-3.5 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
              >
                Descargar tarjeta para mi Story
              </button>
              {downloadedNotice ? (
                <p className="text-center text-xs font-medium text-track-blue">
                  Tarjeta PNG descargada en 1080×1920.
                </p>
              ) : (
                <p className="text-center text-xs text-text-muted">
                  Si la subes mencionando a{" "}
                  <span className="font-mono font-medium text-text-primary">
                    @deriman.snt
                  </span>
                  , la comparto en mis Stories.
                </p>
              )}
            </div>
          </div>

          {/* Vista previa visible en pantalla del Canvas 9:16 */}
          <div className="md:col-span-6 flex justify-center">
            <div className="w-full max-w-[270px] rounded-2xl overflow-hidden border border-border-line bg-bg-base shadow-sm">
              <canvas
                ref={previewCanvasRef}
                width={1080}
                height={1920}
                aria-label="Vista previa de la tarjeta 9:16 para Stories"
                className="w-full h-auto block"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
