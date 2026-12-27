import rawData from "@/data/datos.json";
import type { AthleteSiteData } from "@/types/athlete";

export const athleteData = rawData as AthleteSiteData;

/**
 * Calcula el ritmo oficial en min/km redondeado al segundo más cercano.
 * Ejemplos verificados:
 * - 3000 m PC (502.07 s) -> 2:47/km
 * - 3000 m obstáculos (538 s) -> 2:59/km
 * - 5000 m (898 s) -> 3:00/km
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
