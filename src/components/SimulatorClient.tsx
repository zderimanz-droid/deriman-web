"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  formatDecimalEs,
  formatIntegerEs,
  formatPacePerKm,
  formatRaceClock,
  getSimulatorEventConfigs,
  projectRiegelTime,
  type SimulatorModeId,
} from "@/lib/athlete";
import { downloadStoriesCard } from "@/lib/storiesCanvas";
import { TRACK_SURFACES, type TrackSurfaceId } from "@/lib/trackGeometry";
import type { CameraPreset } from "@/components/TrackViewport3D";

const TrackViewport3D = dynamic(
  () =>
    import("@/components/TrackViewport3D").then((mod) => mod.TrackViewport3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[360px] sm:h-[460px] flex items-center justify-center bg-bg-subtle text-sm text-text-secondary">
        Cargando pista 3D...
      </div>
    ),
  },
);

const PRESETS_5K = [
  { label: "18:00", minutes: 18, seconds: 0 },
  { label: "20:00", minutes: 20, seconds: 0 },
  { label: "25:00", minutes: 25, seconds: 0 },
  { label: "30:00", minutes: 30, seconds: 0 },
] as const;

const PRESETS_10K = [
  { label: "40:00", minutes: 40, seconds: 0 },
  { label: "45:00", minutes: 45, seconds: 0 },
  { label: "50:00", minutes: 50, seconds: 0 },
  { label: "60:00", minutes: 60, seconds: 0 },
] as const;

const SPEED_OPTIONS = [1, 5, 15] as const;

export function SimulatorClient() {
  const searchParams = useSearchParams();
  const eventConfigs = useMemo(() => getSimulatorEventConfigs(), []);

  const initialModeParam = searchParams.get("prueba");
  const initialMode: SimulatorModeId =
    initialModeParam === "3000-obs" || initialModeParam === "5000-al"
      ? initialModeParam
      : "3000-pc";

  const [modeId, setModeId] = useState<SimulatorModeId>(initialMode);
  const [surfaceId, setSurfaceId] = useState<TrackSurfaceId>("azul-anoeta");
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("overview");
  const [cameraTrigger, setCameraTrigger] = useState(0);
  const [showObstacleDetails, setShowObstacleDetails] = useState(false);

  // Referencia popular (5K o 10K)
  const [refDistance, setRefDistance] = useState<5000 | 10000>(5000);
  const [refMinutes, setRefMinutes] = useState(20);
  const [refSeconds, setRefSeconds] = useState(0);

  // Estado de reproducción de la carrera
  const [isPlaying, setIsPlaying] = useState(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<1 | 5 | 15>(5);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [storySavedNotice, setStorySavedNotice] = useState(false);

  const derimanDistanceRef = useRef(0);
  const userDistanceRef = useRef(0);
  const elapsedRef = useRef(0);

  const activeConfig = useMemo(
    () => eventConfigs.find((item) => item.id === modeId) ?? eventConfigs[0],
    [eventConfigs, modeId],
  );

  const activeSurface = useMemo(
    () =>
      TRACK_SURFACES.find((item) => item.id === surfaceId) ?? TRACK_SURFACES[0],
    [surfaceId],
  );

  const refTotalSeconds = Math.max(
    refDistance === 5000 ? 780 : 1620,
    Math.min(
      refDistance === 5000 ? 3600 : 7200,
      refMinutes * 60 + refSeconds,
    ),
  );

  const userProjectedSeconds = useMemo(
    () =>
      projectRiegelTime(
        refTotalSeconds,
        refDistance,
        activeConfig.distanceMeters,
      ),
    [refTotalSeconds, refDistance, activeConfig.distanceMeters],
  );

  const derimanSpeedMs =
    activeConfig.distanceMeters / activeConfig.derimanTimeSeconds;
  const userSpeedMs = activeConfig.distanceMeters / userProjectedSeconds;

  const userProjectedPace = formatPacePerKm(
    userProjectedSeconds,
    activeConfig.distanceMeters,
  );
  const userProjectedTimeDisplay = formatRaceClock(userProjectedSeconds, false);

  // Cálculo de ventaja final y vuelta exacta de doblaje
  const comparison = useMemo(() => {
    const finishTime = activeConfig.derimanTimeSeconds;
    const userDistAtDerimanFinish = userSpeedMs * finishTime;
    const gapMetersAtFinish =
      activeConfig.distanceMeters - userDistAtDerimanFinish;
    const gapLapsAtFinish = gapMetersAtFinish / activeConfig.trackLengthMeters;

    let lappingLap: number | null = null;
    if (
      derimanSpeedMs > userSpeedMs &&
      gapMetersAtFinish >= activeConfig.trackLengthMeters
    ) {
      const timeToLap =
        activeConfig.trackLengthMeters / (derimanSpeedMs - userSpeedMs);
      const distAtLap = derimanSpeedMs * timeToLap;
      if (distAtLap <= activeConfig.distanceMeters) {
        lappingLap = Math.ceil(distAtLap / activeConfig.trackLengthMeters);
      }
    }

    return { gapMetersAtFinish, gapLapsAtFinish, lappingLap };
  }, [activeConfig, derimanSpeedMs, userSpeedMs]);

  // Reinicia posiciones al cambiar de prueba
  const handleSelectMode = (nextMode: SimulatorModeId) => {
    setModeId(nextMode);
    elapsedRef.current = 0;
    setElapsedSeconds(0);
    derimanDistanceRef.current = 0;
    userDistanceRef.current = 0;
    setShowObstacleDetails(false);
    setCameraPreset("overview");
    setCameraTrigger((c) => c + 1);
  };

  const handleReset = () => {
    elapsedRef.current = 0;
    setElapsedSeconds(0);
    derimanDistanceRef.current = 0;
    userDistanceRef.current = 0;
  };

  const handleCameraPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    setCameraTrigger((c) => c + 1);
    setShowObstacleDetails(preset === "obstacle");
  };

  const handleSwitchRefDistance = (nextDist: 5000 | 10000) => {
    setRefDistance(nextDist);
    if (nextDist === 5000) {
      setRefMinutes(20);
      setRefSeconds(0);
    } else {
      setRefMinutes(45);
      setRefSeconds(0);
    }
  };

  // Bucle de simulación suave (sin re-renderizar Three.js)
  useEffect(() => {
    if (!isPlaying) return;

    let rafId = 0;
    let lastTimestamp = performance.now();
    let uiSyncAccumulator = 0;
    const maxTime = activeConfig.derimanTimeSeconds;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTimestamp) / 1000, 0.1);
      lastTimestamp = now;

      const nextTime = Math.min(maxTime, elapsedRef.current + dt * speedMultiplier);
      elapsedRef.current = nextTime;
      derimanDistanceRef.current = Math.min(
        activeConfig.distanceMeters,
        nextTime * derimanSpeedMs,
      );
      userDistanceRef.current = Math.min(
        activeConfig.distanceMeters,
        nextTime * userSpeedMs,
      );

      uiSyncAccumulator += dt;
      if (uiSyncAccumulator >= 0.08 || nextTime >= maxTime) {
        uiSyncAccumulator = 0;
        setElapsedSeconds(nextTime);
      }

      if (nextTime >= maxTime) {
        setIsPlaying(false);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [
    isPlaying,
    speedMultiplier,
    activeConfig.derimanTimeSeconds,
    activeConfig.distanceMeters,
    derimanSpeedMs,
    userSpeedMs,
  ]);

  // Sincroniza refs cuando está en pausa o cambia el tiempo de referencia
  useEffect(() => {
    derimanDistanceRef.current = Math.min(
      activeConfig.distanceMeters,
      elapsedSeconds * derimanSpeedMs,
    );
    userDistanceRef.current = Math.min(
      activeConfig.distanceMeters,
      elapsedSeconds * userSpeedMs,
    );
  }, [
    elapsedSeconds,
    activeConfig.distanceMeters,
    derimanSpeedMs,
    userSpeedMs,
  ]);

  const liveDerimanDist = Math.min(
    activeConfig.distanceMeters,
    elapsedSeconds * derimanSpeedMs,
  );
  const liveUserDist = Math.min(
    activeConfig.distanceMeters,
    elapsedSeconds * userSpeedMs,
  );
  const liveGapMeters = Math.round(liveDerimanDist - liveUserDist);
  const liveLap = Math.min(
    activeConfig.laps,
    Math.max(1, Math.floor(liveDerimanDist / activeConfig.trackLengthMeters) + 1),
  );

  const handleSaveStoriesCard = () => {
    const refLabel = `${refDistance === 5000 ? "5K" : "10K"} · ${refMinutes}:${String(refSeconds).padStart(2, "0")}`;
    downloadStoriesCard({
      eventTitle: activeConfig.title,
      environmentLabel: activeConfig.environmentLabel,
      trackLengthMeters: activeConfig.trackLengthMeters,
      surfaceName: activeSurface.name,
      surfaceHex: activeSurface.hex,
      derimanTimeDisplay: activeConfig.derimanTimeDisplay,
      derimanPaceDisplay: activeConfig.paceDisplay,
      userReferenceLabel: refLabel,
      userProjectedTimeDisplay,
      userProjectedPaceDisplay: userProjectedPace,
      gapMetersAtFinish: comparison.gapMetersAtFinish,
      gapLapsAtFinish: comparison.gapLapsAtFinish,
      lappingLap: comparison.lappingLap,
    });
    setStorySavedNotice(true);
    window.setTimeout(() => setStorySavedNotice(false), 2600);
  };

  const quickPresets = refDistance === 5000 ? PRESETS_5K : PRESETS_10K;

  return (
    <div className="space-y-6">
      {/* SELECTOR DE PRUEBA (3 MODOS REALES) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {eventConfigs.map((cfg) => {
          const active = cfg.id === activeConfig.id;
          return (
            <button
              key={cfg.id}
              type="button"
              onClick={() => handleSelectMode(cfg.id)}
              className={`rounded-2xl p-4 text-left border transition-colors ${
                active
                  ? "bg-bg-surface border-track-blue ring-1 ring-track-blue"
                  : "bg-bg-surface border-border-line hover:border-border-strong"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[11px] font-medium text-text-secondary">
                  {cfg.trackLengthMeters} m ·{" "}
                  {cfg.isIndoor ? "Cubierta" : "Aire libre"}
                </span>
                {cfg.isMmp ? (
                  <span className="rounded-full bg-chrono-yellow px-2 py-0.5 font-mono text-[10px] font-semibold text-text-primary">
                    MMP
                  </span>
                ) : null}
              </div>
              <p className="font-display text-2xl font-extrabold uppercase text-text-primary leading-tight">
                {cfg.title}
              </p>
              <p className="font-mono text-xs text-text-secondary mt-1">
                {cfg.derimanTimeDisplay} · {cfg.paceDisplay} ·{" "}
                {formatDecimalEs(cfg.laps, cfg.laps % 1 === 0 ? 0 : 1)} vueltas
              </p>
            </button>
          );
        })}
      </div>

      {/* ESCENA 3D + CONTROLES DE CÁMARA Y REPRODUCCIÓN */}
      <div className="rounded-2xl bg-bg-surface border border-border-line overflow-hidden">
        {/* Barra superior de cámaras y superficies */}
        <div className="px-4 py-3 border-b border-border-line flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleCameraPreset("overview")}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                cameraPreset === "overview"
                  ? "bg-track-blue text-white"
                  : "bg-bg-base text-text-secondary hover:text-text-primary"
              }`}
            >
              Vista general
            </button>
            <button
              type="button"
              onClick={() => handleCameraPreset("follow")}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                cameraPreset === "follow"
                  ? "bg-track-blue text-white"
                  : "bg-bg-base text-text-secondary hover:text-text-primary"
              }`}
            >
              Seguir carrera
            </button>
            {activeConfig.hasSteeplechase ? (
              <button
                type="button"
                onClick={() => handleCameraPreset("obstacle")}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  cameraPreset === "obstacle"
                    ? "bg-chrono-yellow text-text-primary font-semibold"
                    : "bg-bg-base text-text-primary border border-border-line hover:border-border-strong"
                }`}
              >
                Ver obstáculo
              </button>
            ) : null}
          </div>

          {/* Selector de superficie en tiempo real */}
          <div className="flex flex-wrap items-center gap-1.5">
            {TRACK_SURFACES.map((surface) => {
              const selected = surface.id === activeSurface.id;
              return (
                <button
                  key={surface.id}
                  type="button"
                  onClick={() => setSurfaceId(surface.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium border transition-colors ${
                    selected
                      ? "bg-bg-surface border-text-primary text-text-primary"
                      : "bg-bg-base border-transparent text-text-secondary hover:border-border-line"
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: surface.hex }}
                    aria-hidden="true"
                  />
                  <span className="hidden sm:inline">{surface.name}</span>
                  <span className="sm:hidden">
                    {surface.name.split(" ")[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Viewport 3D */}
        <div className="relative">
          <TrackViewport3D
            config={activeConfig}
            surfaceHex={activeSurface.hex}
            cameraPreset={cameraPreset}
            cameraTrigger={cameraTrigger}
            derimanDistanceRef={derimanDistanceRef}
            userDistanceRef={userDistanceRef}
          />

          {/* Leyenda discreta de marcadores */}
          <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 backdrop-blur-sm border border-border-line px-3 py-1 text-[11px] font-medium text-text-primary">
              <span className="h-2.5 w-2.5 rounded-full bg-chrono-yellow border border-track-blue" />
              Deriman · Calle 1
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 backdrop-blur-sm border border-border-line px-3 py-1 text-[11px] font-medium text-text-primary">
              <span className="h-2.5 w-2.5 rounded-full bg-[#FF5A36] border border-white" />
              Su ritmo · Calle 2
            </span>
          </div>

          {/* Ficha real del obstáculo al pulsar «Ver obstáculo» */}
          {activeConfig.hasSteeplechase && showObstacleDetails ? (
            <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-md rounded-2xl bg-white/95 backdrop-blur-md border border-border-line p-4 space-y-2.5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-lg font-extrabold uppercase text-text-primary">
                  Cómo se siente el obstáculo en carrera
                </span>
                <button
                  type="button"
                  onClick={() => setShowObstacleDetails(false)}
                  className="text-xs text-text-muted hover:text-text-primary"
                >
                  Cerrar
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-bg-base p-2">
                  <span className="block font-mono text-sm font-semibold text-text-primary">
                    91,4 cm
                  </span>
                  <span className="text-[10px] text-text-muted">
                    Valla rígida
                  </span>
                </div>
                <div className="rounded-xl bg-bg-base p-2">
                  <span className="block font-mono text-sm font-semibold text-text-primary">
                    3,66 m
                  </span>
                  <span className="text-[10px] text-text-muted">
                    Foso de agua
                  </span>
                </div>
                <div className="rounded-xl bg-bg-base p-2">
                  <span className="block font-mono text-sm font-semibold text-text-primary">
                    28 + 7
                  </span>
                  <span className="text-[10px] text-text-muted">
                    A 2:59/km
                  </span>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-text-secondary">
                A diferencia de las vallas lisas, esta no cae si la tocas. En un
                3000 obstáculos son 28 vallas y 7 pasos por la ría intentando
                aterrizar largo para no perder la inercia.
              </p>
            </div>
          ) : null}
        </div>

        {/* Marcador en vivo + controles de reproducción */}
        <div className="p-4 sm:px-6 border-t border-border-line bg-bg-surface space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-bg-base p-3">
              <span className="block text-[11px] text-text-muted">
                Cronómetro
              </span>
              <span className="font-mono text-lg font-semibold text-text-primary">
                {formatRaceClock(elapsedSeconds, true)}
              </span>
            </div>
            <div className="rounded-xl bg-bg-base p-3">
              <span className="block text-[11px] text-text-muted">
                Vuelta actual
              </span>
              <span className="font-mono text-lg font-semibold text-text-primary">
                {liveLap} /{" "}
                {formatDecimalEs(
                  activeConfig.laps,
                  activeConfig.laps % 1 === 0 ? 0 : 1,
                )}
              </span>
            </div>
            <div className="rounded-xl bg-bg-base p-3">
              <span className="block text-[11px] text-text-muted">
                Diferencia en vivo
              </span>
              <span className="font-mono text-lg font-semibold text-text-primary">
                {liveGapMeters >= 0
                  ? `+${formatIntegerEs(liveGapMeters)} m`
                  : `${formatIntegerEs(liveGapMeters)} m`}
              </span>
            </div>
            <div className="rounded-xl bg-bg-base p-3">
              <span className="block text-[11px] text-text-muted">
                Doblaje previsto
              </span>
              <span className="font-mono text-sm font-semibold text-text-primary">
                {comparison.lappingLap
                  ? `Vuelta ${comparison.lappingLap}`
                  : "Sin doblaje"}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (elapsedSeconds >= activeConfig.derimanTimeSeconds) {
                    handleReset();
                    setIsPlaying(true);
                  } else {
                    setIsPlaying((prev) => !prev);
                  }
                }}
                className="rounded-full bg-track-blue px-5 py-2 text-xs font-semibold text-white hover:opacity-90 transition-opacity"
              >
                {isPlaying
                  ? "Pausa"
                  : elapsedSeconds >= activeConfig.derimanTimeSeconds
                    ? "Repetir"
                    : "Play"}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-full bg-bg-base border border-border-line px-4 py-2 text-xs font-medium text-text-primary hover:border-border-strong transition-colors"
              >
                Reiniciar
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-xs text-text-muted mr-1">Velocidad</span>
              {SPEED_OPTIONS.map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setSpeedMultiplier(spd)}
                  className={`rounded-full px-3 py-1 font-mono text-xs font-medium transition-colors ${
                    speedMultiplier === spd
                      ? "bg-text-primary text-white"
                      : "bg-bg-base text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* COMPARADOR DE RITMO POPULAR + EXPORTAR STORIES */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl bg-bg-surface border border-border-line p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-extrabold uppercase text-text-primary">
              Comparen su marca en 5K o 10K
            </h2>
            <p className="text-sm text-text-secondary">
              Elijan su tiempo de referencia para ver cómo sería compartir pista
              en esta prueba. Es solo una referencia visual para hacerse una
              idea del ritmo.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleSwitchRefDistance(5000)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                refDistance === 5000
                  ? "bg-text-primary text-white"
                  : "bg-bg-base text-text-secondary hover:text-text-primary"
              }`}
            >
              Referencia 5K
            </button>
            <button
              type="button"
              onClick={() => handleSwitchRefDistance(10000)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                refDistance === 10000
                  ? "bg-text-primary text-white"
                  : "bg-bg-base text-text-secondary hover:text-text-primary"
              }`}
            >
              Referencia 10K
            </button>
          </div>

          {/* Botones rápidos de prueba */}
          <div className="flex flex-wrap gap-2">
            {quickPresets.map((preset) => {
              const selected =
                refMinutes === preset.minutes && refSeconds === preset.seconds;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setRefMinutes(preset.minutes);
                    setRefSeconds(preset.seconds);
                  }}
                  className={`rounded-xl px-3.5 py-2 font-mono text-xs font-medium border transition-colors ${
                    selected
                      ? "bg-track-blue text-white border-track-blue"
                      : "bg-bg-base text-text-primary border-border-line hover:border-border-strong"
                  }`}
                >
                  {refDistance === 5000 ? "5K" : "10K"} · {preset.label}
                </button>
              );
            })}
          </div>

          {/* Entrada manual minutos y segundos */}
          <div className="grid grid-cols-2 gap-3 max-w-xs">
            <label className="space-y-1">
              <span className="block text-xs text-text-muted">Minutos</span>
              <input
                type="number"
                min={refDistance === 5000 ? 13 : 27}
                max={refDistance === 5000 ? 60 : 120}
                value={refMinutes}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (!Number.isNaN(val)) setRefMinutes(val);
                }}
                className="w-full rounded-xl bg-bg-base border border-border-line px-3.5 py-2.5 font-mono text-base font-semibold text-text-primary focus:border-track-blue focus:outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="block text-xs text-text-muted">Segundos</span>
              <input
                type="number"
                min={0}
                max={59}
                value={refSeconds}
                onChange={(e) => {
                  const val = Math.max(0, Math.min(59, Number(e.target.value)));
                  if (!Number.isNaN(val)) setRefSeconds(val);
                }}
                className="w-full rounded-xl bg-bg-base border border-border-line px-3.5 py-2.5 font-mono text-base font-semibold text-text-primary focus:border-track-blue focus:outline-none"
              />
            </label>
          </div>
        </div>

        {/* Resumen de comparativa + Guardar tarjeta para Stories */}
        <div className="lg:col-span-5 rounded-2xl bg-bg-surface border border-border-line p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-text-muted">
              <span>Resumen en {activeConfig.title}</span>
              <span>{activeSurface.name}</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-bg-base p-3.5">
                <span className="block text-[11px] text-text-muted">
                  Deriman
                </span>
                <span className="font-display text-3xl font-extrabold text-text-primary">
                  {activeConfig.derimanTimeDisplay}
                </span>
                <span className="block font-mono text-xs text-track-blue">
                  {activeConfig.paceDisplay}
                </span>
              </div>
              <div className="rounded-xl bg-bg-base p-3.5">
                <span className="block text-[11px] text-text-muted">
                  Su proyección
                </span>
                <span className="font-display text-3xl font-extrabold text-text-primary">
                  {userProjectedTimeDisplay}
                </span>
                <span className="block font-mono text-xs text-[#FF5A36]">
                  {userProjectedPace}
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-bg-base p-4 space-y-1">
              <span className="block text-xs text-text-muted">
                Al cruzar Deriman la meta
              </span>
              <p className="font-mono text-base font-semibold text-text-primary">
                {comparison.gapMetersAtFinish >= 0
                  ? `${formatIntegerEs(comparison.gapMetersAtFinish)} m de ventaja (${formatDecimalEs(comparison.gapLapsAtFinish, 1)} vueltas)`
                  : `${formatIntegerEs(Math.abs(comparison.gapMetersAtFinish))} m por delante ustedes`}
              </p>
              <p className="text-xs text-text-secondary">
                {comparison.lappingLap
                  ? `El primer doblaje llegaría en la vuelta ${comparison.lappingLap}.`
                  : comparison.gapMetersAtFinish >= 0
                    ? "No habría doblaje completo en esta prueba."
                    : "A ese ritmo cruzarían meta por delante."}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={handleSaveStoriesCard}
              className="w-full rounded-full bg-text-primary px-5 py-3 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
            >
              Guardar tarjeta para Stories
            </button>
            <p className="text-center text-[11px] text-text-muted">
              {storySavedNotice
                ? "Tarjeta 9:16 descargada con el color de pista elegido."
                : "Descarga directa en formato vertical 9:16 lista para compartir."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
