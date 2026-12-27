import rawData from "@/data/datos.json";
import type { AthleteSiteData, RaceResult } from "@/types/athlete";

export const athleteData = rawData as AthleteSiteData;

export type SimulatorModeId = "3000-pc" | "3000-obs" | "5000-al";

export interface SimulatorEventConfig {
  id: SimulatorModeId;
  resultId: string;
  shortLabel: string;
  title: string;
  environmentLabel: string;
  trackLengthMeters: 200 | 400;
  lanes: 6 | 8;
  isIndoor: boolean;
  hasBankedCurves: boolean;
  hasSteeplechase: boolean;
  distanceMeters: number;
  laps: number;
  derimanTimeSeconds: number;
  derimanTimeDisplay: string;
  paceDisplay: string;
  isMmp: boolean;
}

/**
 * Calcula el ritmo oficial en min/km redondeado al segundo más cercano.
 */
export function formatPacePerKm(
  timeSeconds: number,
  distanceMeters: number,
): string {
  const secondsPerKm = Math.round(timeSeconds / (distanceMeters / 1000));
  const minutes = Math.floor(secondsPerKm / 60);
  const seconds = secondsPerKm % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}/km`;
}

/**
 * Velocidad media en km/h con coma decimal española (ej. "21,5 km/h").
 */
export function formatSpeedKmh(
  timeSeconds: number,
  distanceMeters: number,
): string {
  const kmh = (distanceMeters / 1000) / (timeSeconds / 3600);
  return `${formatDecimalEs(kmh, 1)} km/h`;
}

/**
 * Formatea un tiempo de paso corto (100 m, 200 m o 400 m).
 */
export function formatSplitSeconds(seconds: number): string {
  if (seconds < 60) {
    return `${formatDecimalEs(seconds, 1)} s`;
  }
  const mins = Math.floor(seconds / 60);
  const rem = seconds - mins * 60;
  const whole = Math.floor(rem);
  const tenths = Math.round((rem - whole) * 10);
  if (tenths === 10) {
    return `${mins}:${String(whole + 1).padStart(2, "0")},0`;
  }
  return `${mins}:${String(whole).padStart(2, "0")},${tenths}`;
}

/**
 * Formatea un reloj de carrera (mm:ss o mm:ss.d).
 */
export function formatRaceClock(
  totalSeconds: number,
  withTenths = false,
): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const rem = safe - mins * 60;
  if (!withTenths) {
    const secs = Math.round(rem);
    if (secs === 60) {
      return `${mins + 1}:00`;
    }
    return `${mins}:${String(secs).padStart(2, "0")}`;
  }
  const whole = Math.floor(rem);
  const tenths = Math.floor((rem - whole) * 10);
  return `${mins}:${String(whole).padStart(2, "0")}.${tenths}`;
}

/**
 * Fórmula de Peter Riegel para proyectar un tiempo de referencia (5K o 10K)
 * a otra distancia de pista únicamente como comparativa visual.
 */
export function projectRiegelTime(
  refTimeSeconds: number,
  refDistanceMeters: number,
  targetDistanceMeters: number,
): number {
  return refTimeSeconds * Math.pow(targetDistanceMeters / refDistanceMeters, 1.06);
}

/**
 * Formatea enteros con separador de miles español ("14.106") de forma determinista.
 */
export function formatIntegerEs(value: number): string {
  const rounded = Math.round(value);
  return String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/**
 * Formatea decimales con coma decimal española ("93,9").
 */
export function formatDecimalEs(value: number, decimals = 1): string {
  return value.toFixed(decimals).replace(".", ",");
}

export function getSimulatorModeForResult(resultId: string): SimulatorModeId {
  if (resultId === "3000m-obstaculos-pb") return "3000-obs";
  if (resultId === "5000m-pb") return "5000-al";
  return "3000-pc";
}

function findResultOrThrow(id: string): RaceResult {
  const found = athleteData.raceResults.find((item) => item.id === id);
  if (!found || !found.timeSeconds || !found.distanceMeters || !found.timeDisplay) {
    throw new Error(`Missing verified race result: ${id}`);
  }
  return found;
}

export function getSimulatorEventConfigs(): SimulatorEventConfig[] {
  const pc3000 = findResultOrThrow("3000m-pc-anoeta-2026-12-26");
  const obs3000 = findResultOrThrow("3000m-obstaculos-pb");
  const m5000 = findResultOrThrow("5000m-pb");

  return [
    {
      id: "3000-pc",
      resultId: pc3000.id,
      shortLabel: "200 m Cubierta · 3000 m PC",
      title: "3000 m pista corta",
      environmentLabel: "Pista cubierta · 200 m con peralte",
      trackLengthMeters: 200,
      lanes: 6,
      isIndoor: true,
      hasBankedCurves: true,
      hasSteeplechase: false,
      distanceMeters: pc3000.distanceMeters!,
      laps: pc3000.distanceMeters! / 200,
      derimanTimeSeconds: pc3000.timeSeconds!,
      derimanTimeDisplay: pc3000.timeDisplay!,
      paceDisplay: formatPacePerKm(pc3000.timeSeconds!, pc3000.distanceMeters!),
      isMmp: true,
    },
    {
      id: "3000-obs",
      resultId: obs3000.id,
      shortLabel: "400 m Aire Libre · 3000 m Obstáculos",
      title: "3000 m obstáculos",
      environmentLabel: "Aire libre · 400 m con vallas y ría",
      trackLengthMeters: 400,
      lanes: 8,
      isIndoor: false,
      hasBankedCurves: false,
      hasSteeplechase: true,
      distanceMeters: obs3000.distanceMeters!,
      laps: obs3000.distanceMeters! / 400,
      derimanTimeSeconds: obs3000.timeSeconds!,
      derimanTimeDisplay: obs3000.timeDisplay!,
      paceDisplay: formatPacePerKm(obs3000.timeSeconds!, obs3000.distanceMeters!),
      isMmp: false,
    },
    {
      id: "5000-al",
      resultId: m5000.id,
      shortLabel: "400 m Aire Libre · 5000 m",
      title: "5000 m",
      environmentLabel: "Aire libre · 400 m plana",
      trackLengthMeters: 400,
      lanes: 8,
      isIndoor: false,
      hasBankedCurves: false,
      hasSteeplechase: false,
      distanceMeters: m5000.distanceMeters!,
      laps: m5000.distanceMeters! / 400,
      derimanTimeSeconds: m5000.timeSeconds!,
      derimanTimeDisplay: m5000.timeDisplay!,
      paceDisplay: formatPacePerKm(m5000.timeSeconds!, m5000.distanceMeters!),
      isMmp: false,
    },
  ];
}
