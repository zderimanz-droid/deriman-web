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
import { shareOrDownloadStoriesCard } from "@/lib/storiesCanvas";
import { TRACK_SURFACES, type TrackSurfaceId } from "@/lib/trackGeometry";
import type { CameraPreset } from "@/components/TrackViewport3D";

const TrackViewport3D = dynamic(
  () =>
    import("@/components/TrackViewport3D").then((mod) => mod.TrackViewport3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[350px] sm:h-[450px] flex items-center justify-center bg-bg-subtle text-sm text-text-secondary">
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

function getCompactModeLabel(id: SimulatorModeId, timeDisplay: string): string {
  if (id === "3000-pc") return `200 m PC · ${timeDisplay}`;
  if (id === "3000-obs") return `400 m Obst. · ${timeDisplay}`;
  return `400 m · ${timeDisplay}`;
}

function getPaceProfileLabel(secondsPerKm: number): string {
  if (secondsPerKm < 195) return "Nivel Competición";
  if (secondsPerKm < 240) return "Ritmo Sub-4";
  if (secondsPerKm <= 285) return "Ritmo Popular Alto";
  return "Base Popular";
}

export function SimulatorClient() {
  const searchParams = useSearchParams();
  const eventConfigs = useMemo(() => getSimulatorEventConfigs(), []);

  const initialModeParam = searchParams.get("prueba");
  const initialMode: SimulatorModeId =
    initialModeParam === "3000-obs" || initialModeParam === "5000-al"
      ? initialModeParam
      : "3000-pc";

  const [modeId, setModeId] = useState<SimulatorModeId>(initialMode);
  const [surfaceId, setSurfaceId] = useState<TrackSurfaceId>("anoeta");
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("overview");
  const [cameraTrigger, setCameraTrigger] = useState(0);
  const [showObstacleDetails, setShowObstacleDetails] = useState(false);

  // Personalización y referencia del visitante (protagonista arriba)
  const [visitorName, setVisitorName] = useState("");
  const [refDistance, setRefDistance] = useState<5000 | 10000>(5000);
  const [refMinutes, setRefMinutes] = useState(20);
  const [refSeconds, setRefSeconds] = useState(0);

  // Estado de reproducción de la carrera
  const [isPlaying, setIsPlaying] = useState(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<1 | 5 | 15>(5);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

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

  const trimmedName = visitorName.trim();
  const visitorDisplayLabel = trimmedName || "Tu ritmo";
  const summaryHeadline = trimmedName
    ? `${trimmedName} en pista`
    : activeConfig.id === "3000-pc"
      ? "Tu serie en Anoeta"
      : "Tu serie en pista";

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
  const userSecondsPerKm = Math.round(
    userProjectedSeconds / (activeConfig.distanceMeters / 1000),
  );
  const paceProfileLabel = getPaceProfileLabel(userSecondsPerKm);

  const comparison = useMemo(() => {
    const finishTime = activeConfig.derimanTimeSeconds;
    const userMetersAtFinish = userSpeedMs * finishTime;
    const gapMetersAtFinish = activeConfig.distanceMeters - userMetersAtFinish;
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

    return {
      userMetersAtFinish,
      gapMetersAtFinish,
      gapLapsAtFinish,
      lappingLap,
    };
  }, [activeConfig, derimanSpeedMs, userSpeedMs]);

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

  // Bucle de simulación continuo sin recrear la escena 3D
  useEffect(() => {
    if (!isPlaying) return;

    let rafId = 0;
    let lastTimestamp = performance.now();
    let uiSyncAccumulator = 0;
    const maxTime = activeConfig.derimanTimeSeconds;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTimestamp) / 1000, 0.1);
      lastTimestamp = now;

      const nextTime = Math.min(
        maxTime,
        elapsedRef.current + dt * speedMultiplier,
      );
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
  const liveLap = Math.min(
    activeConfig.laps,
    Math.max(1, Math.floor(liveDerimanDist / activeConfig.trackLengthMeters) + 1),
  );

  const handleShareOrDownload = async () => {
    setIsExporting(true);
    try {
      const refLabel = `${refDistance === 5000 ? "5K" : "10K"} ${refMinutes}:${String(refSeconds).padStart(2, "0")}`;
      const result = await shareOrDownloadStoriesCard({
        visitorLabel: visitorDisplayLabel,
        headline: summaryHeadline,
        eventTitle: activeConfig.title,
        environmentLabel: activeConfig.environmentLabel,
        trackLengthMeters: activeConfig.trackLengthMeters,
        distanceMeters: activeConfig.distanceMeters,
        surfaceName: activeSurface.name,
        surfaceHex: activeSurface.hex,
        derimanTimeDisplay: activeConfig.derimanTimeDisplay,
        derimanPaceDisplay: activeConfig.paceDisplay,
        userReferenceLabel: refLabel,
        userProjectedTimeDisplay,
        userProjectedPaceDisplay: userProjectedPace,
        paceProfileLabel,
        userMetersAtFinish: comparison.userMetersAtFinish,
        gapMetersAtFinish: comparison.gapMetersAtFinish,
        gapLapsAtFinish: comparison.gapLapsAtFinish,
        lappingLap: comparison.lappingLap,
      });

      if (result === "shared") {
        setShareFeedback("Tarjeta lista para compartir en Stories.");
      } else if (result === "downloaded") {
        setShareFeedback("Tarjeta 9:16 guardada en tu dispositivo.");
      }
      if (result !== "cancelled") {
        window.setTimeout(() => setShareFeedback(null), 3200);
      }
    } finally {
      setIsExporting(false);
    }
  };

  const quickPresets = refDistance === 5000 ? PRESETS_5K : PRESETS_10K;
  const completedMetersDisplay = formatIntegerEs(
    Math.min(activeConfig.distanceMeters, Math.round(comparison.userMetersAtFinish)),
  );

  return (
    <div className="space-y-5">
      {/* PANEL COMPACTO ARRIBA DEL CANVAS 3D — EL VISITANTE ES EL PROTAGONISTA */}
      <div className="rounded-2xl bg-bg-surface border border-border-line p-4 sm:p-5 space-y-4">
        {/* 1. Selector compacto de prueba oficial */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {eventConfigs.map((cfg) => {
            const active = cfg.id === activeConfig.id;
            return (
              <button
                key={cfg.id}
                type="button"
                onClick={() => handleSelectMode(cfg.id)}
                className={`rounded-xl px-3.5 py-2.5 text-left border transition-colors flex items-center justify-between gap-2 ${
                  active
                    ? "bg-text-primary text-white border-text-primary"
                    : "bg-bg-base text-text-primary border-border-line hover:border-border-strong"
                }`}
              >
                <span className="font-mono text-xs font-semibold">
                  {getCompactModeLabel(cfg.id, cfg.derimanTimeDisplay)}
                </span>
                {cfg.isMmp ? (
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                      active
                        ? "bg-chrono-yellow text-text-primary"
                        : "bg-chrono-yellow/80 text-text-primary"
                    }`}
                  >
                    MMP
                  </span>
                ) : (
                  <span
                    className={`font-mono text-[11px] ${
                      active ? "text-white/75" : "text-text-muted"
                    }`}
                  >
                    {cfg.paceDisplay}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* 2. Nombre / @instagram + 5K/10K + Min/Seg en la misma fila */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <label className="md:col-span-5 space-y-1">
            <span className="block text-[11px] font-medium text-text-muted">
              Tu nombre o @instagram (opcional)
            </span>
            <input
              type="text"
              maxLength={24}
              value={visitorName}
              onChange={(e) => setVisitorName(e.target.value)}
              placeholder="@tu.usuario"
              className="w-full rounded-xl bg-bg-base border border-border-line px-3.5 py-2 text-sm font-medium text-text-primary placeholder:text-text-muted/70 focus:border-track-blue focus:outline-none"
            />
          </label>

          <div className="md:col-span-3 space-y-1">
            <span className="block text-[11px] font-medium text-text-muted">
              Tu distancia
            </span>
            <div className="grid grid-cols-2 rounded-xl bg-bg-base border border-border-line p-0.5">
              <button
                type="button"
                onClick={() => handleSwitchRefDistance(5000)}
                className={`rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                  refDistance === 5000
                    ? "bg-bg-surface text-text-primary shadow-xs"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                5K
              </button>
              <button
                type="button"
                onClick={() => handleSwitchRefDistance(10000)}
                className={`rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                  refDistance === 10000
                    ? "bg-bg-surface text-text-primary shadow-xs"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                10K
              </button>
            </div>
          </div>

          <div className="md:col-span-4 grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="block text-[11px] font-medium text-text-muted">
                Min
              </span>
              <input
                type="number"
                min={refDistance === 5000 ? 13 : 27}
                max={refDistance === 5000 ? 60 : 120}
                value={refMinutes}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (!Number.isNaN(val)) setRefMinutes(val);
                }}
                className="w-full rounded-xl bg-bg-base border border-border-line px-3 py-2 font-mono text-sm font-semibold text-text-primary focus:border-track-blue focus:outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="block text-[11px] font-medium text-text-muted">
                Seg
              </span>
              <input
                type="number"
                min={0}
                max={59}
                value={refSeconds}
                onChange={(e) => {
                  const val = Math.max(0, Math.min(59, Number(e.target.value)));
                  if (!Number.isNaN(val)) setRefSeconds(val);
                }}
                className="w-full rounded-xl bg-bg-base border border-border-line px-3 py-2 font-mono text-sm font-semibold text-text-primary focus:border-track-blue focus:outline-none"
              />
            </label>
          </div>
        </div>

        {/* 3. Botones rápidos de marca */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-text-muted mr-1">
            Tiempos rápidos:
          </span>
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
                className={`rounded-full px-3 py-1 font-mono text-xs font-medium border transition-colors ${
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
      </div>

      {/* ESCENA 3D CON CÁMARAS, SUPERFICIES Y REPRODUCCIÓN */}
      <div className="rounded-2xl bg-bg-surface border border-border-line overflow-hidden">
        {/* Barra superior: cámaras rápidas + selector único de superficie */}
        <div className="px-4 py-3 border-b border-border-line flex flex-wrap items-center justify-between gap-2.5">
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
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: surface.hex }}
                    aria-hidden="true"
                  />
                  <span>{surface.name}</span>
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

          {/* Leyenda de telemetría con el nombre del visitante */}
          <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/92 backdrop-blur-sm border border-border-line px-3 py-1 text-[11px] font-medium text-text-primary">
              <span className="h-2.5 w-2.5 rounded-full bg-[#FF5A36] border border-white" />
              {visitorDisplayLabel} · Calle 2
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/92 backdrop-blur-sm border border-border-line px-3 py-1 text-[11px] font-medium text-text-primary">
              <span className="h-2.5 w-2.5 rounded-full bg-chrono-yellow border border-track-blue" />
              Deriman · Calle 1
            </span>
          </div>

          {/* Ficha real del obstáculo al pulsar «Ver obstáculo» */}
          {activeConfig.hasSteeplechase && showObstacleDetails ? (
            <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-md rounded-2xl bg-white/95 backdrop-blur-md border border-border-line p-4 space-y-2.5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-lg font-extrabold uppercase text-text-primary">
                  El obstáculo desde dentro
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
                salir largo para no perder el ritmo.
              </p>
            </div>
          ) : null}
        </div>

        {/* Barra inferior integrada: telemetría en vivo + Play / Pausa / Velocidad */}
        <div className="px-4 sm:px-5 py-3.5 border-t border-border-line bg-bg-surface space-y-3">
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl bg-bg-base px-3 py-2">
              <span className="block text-[10px] uppercase tracking-[0.06em] text-text-muted">
                Crono
              </span>
              <span className="font-mono text-base font-semibold text-text-primary">
                {formatRaceClock(elapsedSeconds, true)}
              </span>
            </div>
            <div className="rounded-xl bg-bg-base px-3 py-2">
              <span className="block text-[10px] uppercase tracking-[0.06em] text-text-muted">
                Vuelta
              </span>
              <span className="font-mono text-base font-semibold text-text-primary">
                {liveLap} /{" "}
                {formatDecimalEs(
                  activeConfig.laps,
                  activeConfig.laps % 1 === 0 ? 0 : 1,
                )}
              </span>
            </div>
            <div className="rounded-xl bg-bg-base px-3 py-2">
              <span className="block text-[10px] uppercase tracking-[0.06em] text-text-muted">
                Tus metros
              </span>
              <span className="font-mono text-base font-semibold text-text-primary">
                {formatIntegerEs(Math.round(liveUserDist))} m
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

      {/* RESUMEN DE EGO POSITIVO + COMPARTIR STORIES + RECOMPENSA SOCIAL */}
      <div className="rounded-2xl bg-bg-surface border border-border-line p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center rounded-full bg-text-primary px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-white">
              {paceProfileLabel}
            </span>
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-[0.01em] leading-[0.95] text-text-primary">
              {summaryHeadline}
            </h2>
            <p className="text-xs sm:text-sm text-text-secondary">
              Referencia visual en {activeConfig.title} frente al{" "}
              <span className="font-mono font-medium text-text-primary">
                {activeConfig.derimanTimeDisplay}
              </span>{" "}
              ({activeConfig.paceDisplay}) de Deriman.
            </p>
          </div>

          <div className="rounded-2xl bg-bg-base border border-border-line px-5 py-4 sm:text-right shrink-0">
            <span className="block text-[11px] text-text-muted">
              Tu marca proyectada
            </span>
            <span className="font-display text-5xl font-extrabold leading-none text-text-primary">
              {userProjectedTimeDisplay}
            </span>
            <span className="block font-mono text-sm font-semibold text-[#FF5A36] mt-1">
              {userProjectedPace}
            </span>
          </div>
        </div>

        {/* Encuadre positivo principal + dato técnico secundario respetuoso */}
        <div className="rounded-2xl bg-bg-base p-5 space-y-2">
          <p className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-text-primary leading-tight">
            {comparison.gapMetersAtFinish <= 0
              ? `${formatIntegerEs(activeConfig.distanceMeters)} m completados por delante en meta`
              : `${completedMetersDisplay} m recorridos al sonar la meta`}
          </p>
          <p className="text-xs sm:text-sm text-text-secondary">
            {comparison.gapMetersAtFinish > 0
              ? `Diferencia de referencia: ${formatIntegerEs(Math.round(comparison.gapMetersAtFinish))} m (${formatDecimalEs(comparison.gapLapsAtFinish, 1)} vueltas)${
                  comparison.lappingLap
                    ? ` · cruce de vuelta en la vuelta ${comparison.lappingLap}.`
                    : " · sin doblaje completo."
                }`
              : comparison.gapMetersAtFinish < 0
                ? `A ese ritmo cruzarías meta ${formatIntegerEs(Math.abs(Math.round(comparison.gapMetersAtFinish)))} m por delante.`
                : "Ritmo calcado segundo a segundo sobre la línea de meta."}
          </p>
        </div>

        {/* Botón Compartir / Guardar + Recompensa social */}
        <div className="space-y-3">
          <button
            type="button"
            disabled={isExporting}
            onClick={handleShareOrDownload}
            className="w-full rounded-full bg-track-blue px-6 py-3.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60 transition-opacity"
          >
            {isExporting
              ? "Generando tarjeta..."
              : "Compartir / Guardar para Stories"}
          </button>

          {shareFeedback ? (
            <p className="text-center text-xs font-medium text-track-blue">
              {shareFeedback}
            </p>
          ) : null}

          <p className="text-center text-xs text-text-secondary">
            Sube tu tarjeta mencionando a{" "}
            <span className="font-mono font-semibold text-text-primary">
              @deriman.snt
            </span>{" "}
            y la comparto en mis Stories.
          </p>
        </div>
      </div>
    </div>
  );
}
