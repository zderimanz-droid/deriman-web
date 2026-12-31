import {
  athleteData,
  formatDecimalEs,
  formatPacePerKm,
  type RitmosEventId,
} from "@/lib/athlete";
import type { RaceResult } from "@/types/athlete";

/**
 * Colores compartidos entre la regla urbana, la recta de 100 m y la tarjeta 9:16.
 */
export const RITMOS_COLORS = {
  user: "#1E5EFF",
  deriman: "#D99B00",
  derimanSoft: "#F5C518",
  elite: "#0B0D10",
  urban: "#5A606B",
} as const;

export const RULER_MIN_KMH = 5;
export const RULER_MAX_KMH = 25;
export const TREADMILL_TYPICAL_MAX_KMH = 20.0;

export const PACE_MIN_SECONDS = 165; // 2:45/km
export const PACE_MAX_SECONDS = 450; // 7:30/km

export const PACE_QUICK_PRESETS = [
  { label: "6:30/km", seconds: 390 },
  { label: "5:30/km", seconds: 330 },
  { label: "5:00/km", seconds: 300 },
  { label: "4:15/km", seconds: 255 },
  { label: "3:45/km", seconds: 225 },
] as const;

export interface UrbanMilestone {
  kmh: number;
  label: string;
  shortLabel: string;
  icon: "walk" | "bike" | "scooter";
}

export const URBAN_MILESTONES: UrbanMilestone[] = [
  {
    kmh: 6,
    label: "Caminar rápido",
    shortLabel: "Caminar",
    icon: "walk",
  },
  {
    kmh: 16,
    label: "Bici urbana",
    shortLabel: "Bici urbana",
    icon: "bike",
  },
  {
    kmh: 20,
    label: "Patinete / tope de cinta",
    shortLabel: "Patinete",
    icon: "scooter",
  },
];

export interface RitmosEventSpec {
  id: RitmosEventId;
  label: string;
  distanceMeters: number;
  derimanMarkDisplay: string;
  derimanPaceDisplay: string;
  derimanKmh: number;
  deriman100mSec: number;
  eliteMarkDisplay: string;
  elitePaceDisplay: string;
  eliteKmh: number;
  elite100mSec: number;
  everydayContext: string;
  straightContext: string;
  isMmp: boolean;
}

export interface EverydayEquivalence {
  shortTitle: string;
  description: string;
}

export function kmhToRulerPct(kmh: number): number {
  const raw =
    ((kmh - RULER_MIN_KMH) / (RULER_MAX_KMH - RULER_MIN_KMH)) * 100;
  return Math.max(0, Math.min(100, raw));
}

export function getEverydayEquivalence(speedKmh: number): EverydayEquivalence {
  if (speedKmh < 9) {
    return {
      shortTitle: "Por encima de caminar rápido",
      description:
        "Ya vas más rápido que caminar a paso ligero (6 km/h): ritmo cómodo para disfrutar y sumar kilómetros.",
    };
  }
  if (speedKmh < 11.5) {
    return {
      shortTitle: "Ritmo constante de calle",
      description:
        "Cerca del doble de velocidad que caminar ligero (6 km/h): un paso muy agradecido para rodar sin ahogo.",
    };
  }
  if (speedKmh < 14) {
    return {
      shortTitle: "El doble que caminar rápido",
      description:
        "Vas al doble de velocidad que caminar a buen paso (6 km/h), manteniendo un ritmo ágil y constante.",
    };
  }
  if (speedKmh < 16) {
    return {
      shortTitle: "Cerca de una bici urbana",
      description:
        "Te acercas al crucero de una bici de paseo por carril bici (16 km/h), pero impulsado solo por tus zancadas.",
    };
  }
  if (speedKmh < 19.5) {
    return {
      shortTitle: "Velocidad de bici urbana",
      description:
        "Ruedas a la velocidad de una bicicleta urbana por carril bici (16–19 km/h) sin pedales ni inercia.",
    };
  }
  return {
    shortTitle: "Territorio de patinete eléctrico",
    description:
      "Te mueves en velocidad de patinete eléctrico urbano (20 km/h) y al límite de una cinta estándar de gimnasio.",
  };
}

function findVerifiedMark(id: string): RaceResult {
  const found = athleteData.raceResults.find((item) => item.id === id);
  if (!found || !found.timeSeconds || !found.distanceMeters || !found.timeDisplay) {
    throw new Error(`Marca verificada no encontrada: ${id}`);
  }
  return found;
}

export function getRitmosEvents(): RitmosEventSpec[] {
  const pc3000 = findVerifiedMark("3000m-pc-anoeta-2026-12-26");
  const obs3000 = findVerifiedMark("3000m-obstaculos-pb");
  const m5000 = findVerifiedMark("5000m-pb");

  const pcKmh = pc3000.distanceMeters! / 1000 / (pc3000.timeSeconds! / 3600);
  const obsKmh = obs3000.distanceMeters! / 1000 / (obs3000.timeSeconds! / 3600);
  const m5000Kmh = m5000.distanceMeters! / 1000 / (m5000.timeSeconds! / 3600);

  return [
    {
      id: "3000-pc",
      label: "3.000 m PC",
      distanceMeters: pc3000.distanceMeters!,
      derimanMarkDisplay: pc3000.timeDisplay!,
      derimanPaceDisplay: formatPacePerKm(
        pc3000.timeSeconds!,
        pc3000.distanceMeters!,
      ),
      derimanKmh: Number(pcKmh.toFixed(1)),
      deriman100mSec: Number((pc3000.timeSeconds! / 30).toFixed(1)),
      eliteMarkDisplay: "~7:18",
      elitePaceDisplay: "2:26/km",
      eliteKmh: 24.7,
      elite100mSec: 14.6,
      everydayContext:
        "Supera el tope de una cinta estándar de gimnasio (20 km/h) y equivale a ir en patinete eléctrico a crucero rápido durante más de 8 minutos.",
      straightContext:
        "Esto es un tramo de 100 m en tiempo real. La prueba completa son 30 seguidos así.",
      isMmp: true,
    },
    {
      id: "3000-obs",
      label: "3.000 m Obstáculos",
      distanceMeters: obs3000.distanceMeters!,
      derimanMarkDisplay: obs3000.timeDisplay!,
      derimanPaceDisplay: formatPacePerKm(
        obs3000.timeSeconds!,
        obs3000.distanceMeters!,
      ),
      derimanKmh: Number(obsKmh.toFixed(1)),
      deriman100mSec: Number((obs3000.timeSeconds! / 30).toFixed(1)),
      eliteMarkDisplay: "~7:52",
      elitePaceDisplay: "2:37/km",
      eliteKmh: 22.9,
      elite100mSec: 15.7,
      everydayContext:
        "Velocidad de patinete eléctrico urbano (20 km/h), pero saltando 28 veces una valla de 91,4 cm —más alta que una encimera de cocina— y 7 rías de agua.",
      straightContext:
        "Esto es un tramo de 100 m en tiempo real. La prueba completa son 30 seguidos así, con 28 vallas y 7 rías por medio.",
      isMmp: false,
    },
    {
      id: "5000-al",
      label: "5.000 m",
      distanceMeters: m5000.distanceMeters!,
      derimanMarkDisplay: m5000.timeDisplay!,
      derimanPaceDisplay: formatPacePerKm(
        m5000.timeSeconds!,
        m5000.distanceMeters!,
      ),
      derimanKmh: Number(m5000Kmh.toFixed(1)),
      deriman100mSec: Number((m5000.timeSeconds! / 50).toFixed(1)),
      eliteMarkDisplay: "~12:35",
      elitePaceDisplay: "2:31/km",
      eliteKmh: 23.8,
      elite100mSec: 15.1,
      everydayContext:
        "Más rápido que una bici urbana de paseo (16 km/h) y al límite legal de una calle residencial de zona 20, sostenido 15 minutos sin semáforos ni bajadas.",
      straightContext:
        "Esto es un tramo de 100 m en tiempo real. La prueba completa son 50 seguidos así.",
      isMmp: false,
    },
  ];
}

export function paceSecondsToKmh(paceSeconds: number): number {
  return 3600 / paceSeconds;
}

export function formatKmhLabel(kmh: number): string {
  return `${formatDecimalEs(kmh, 1)} km/h`;
}

export function formatPaceSecondsAsKmh(paceSeconds: number): string {
  return formatKmhLabel(paceSecondsToKmh(paceSeconds));
}

/**
 * Parsea el parámetro ?prueba= tolerando slugs cortos y antiguos.
 */
export function parsePruebaQueryParam(raw: string | null): RitmosEventId {
  if (!raw) return "3000-pc";
  const norm = raw.trim().toLowerCase();
  if (norm === "obstaculos" || norm === "3000-obs" || norm === "3000obs") {
    return "3000-obs";
  }
  if (norm === "5000" || norm === "5000-al" || norm === "5000m") {
    return "5000-al";
  }
  return "3000-pc";
}

/**
 * Parsea el parámetro ?ritmo=M:SS (ej. "5:00", "4:15", "6:00") dentro del rango 2:45–7:30.
 */
export function parseRitmoQueryParam(raw: string | null): number | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/\/km$/i, "");
  const match = cleaned.match(/^(\d):([0-5]\d)$/);
  if (!match) return null;
  const mins = Number(match[1]);
  const secs = Number(match[2]);
  const total = mins * 60 + secs;
  if (total < PACE_MIN_SECONDS || total > PACE_MAX_SECONDS) return null;
  return total;
}
