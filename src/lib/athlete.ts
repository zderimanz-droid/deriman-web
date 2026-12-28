import rawData from "@/data/datos.json";
import type { AthleteSiteData } from "@/types/athlete";

export const athleteData = rawData as AthleteSiteData;

export type RitmosEventId = "3000-pc" | "3000-obs" | "5000-al";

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
 * Formatea segundos por km como "M:SS/km".
 */
export function formatSecondsAsPace(secondsPerKm: number): string {
  const rounded = Math.round(secondsPerKm);
  const minutes = Math.floor(rounded / 60);
  const seconds = rounded % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}/km`;
}

/**
 * Velocidad media en km/h con coma decimal española (ej. "21,5 km/h").
 */
export function formatSpeedKmh(
  timeSeconds: number,
  distanceMeters: number,
): string {
  const kmh = distanceMeters / 1000 / (timeSeconds / 3600);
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

export function getRitmosEventForResult(resultId: string): RitmosEventId {
  if (resultId === "3000m-obstaculos-pb") return "3000-obs";
  if (resultId === "5000m-pb") return "5000-al";
  return "3000-pc";
}

export function getRitmosQuerySlugForResult(
  resultId: string,
): "3000pc" | "obstaculos" | "5000" {
  if (resultId === "3000m-obstaculos-pb") return "obstaculos";
  if (resultId === "5000m-pb") return "5000";
  return "3000pc";
}
