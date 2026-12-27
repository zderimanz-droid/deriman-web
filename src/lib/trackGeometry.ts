export type TrackSurfaceId =
  | "azul-anoeta"
  | "tartan-rojo"
  | "azul-olimpico"
  | "grafito-tecnico";

export interface TrackSurfacePreset {
  id: TrackSurfaceId;
  name: string;
  hex: string;
  accentText: string;
}

export const TRACK_SURFACES: TrackSurfacePreset[] = [
  {
    id: "azul-anoeta",
    name: "Azul Anoeta",
    hex: "#1E5EFF",
    accentText: "#1E5EFF",
  },
  {
    id: "tartan-rojo",
    name: "Tartán Rojo Clásico",
    hex: "#C84B31",
    accentText: "#C84B31",
  },
  {
    id: "azul-olimpico",
    name: "Azul Olímpico",
    hex: "#0284C7",
    accentText: "#0284C7",
  },
  {
    id: "grafito-tecnico",
    name: "Grafito Técnico",
    hex: "#2B303A",
    accentText: "#2B303A",
  },
];

export interface TrackDimensions {
  trackLength: 200 | 400;
  straightLength: number;
  innerRadius: number;
  lanes: 6 | 8;
  laneWidth: number;
  totalWidth: number;
  maxBankRad: number;
}

export function getTrackDimensions(trackLength: 200 | 400): TrackDimensions {
  if (trackLength === 200) {
    const straightLength = 36;
    const innerRadius = (200 - 2 * straightLength) / (2 * Math.PI); // ~20.37 m
    const lanes = 6;
    const laneWidth = 1.05;
    return {
      trackLength,
      straightLength,
      innerRadius,
      lanes,
      laneWidth,
      totalWidth: lanes * laneWidth,
      maxBankRad: (11.5 * Math.PI) / 180,
    };
  }

  const straightLength = 84.39;
  const innerRadius = (400 - 2 * straightLength) / (2 * Math.PI); // ~36.80 m
  const lanes = 8;
  const laneWidth = 1.22;
  return {
    trackLength,
    straightLength,
    innerRadius,
    lanes,
    laneWidth,
    totalWidth: lanes * laneWidth,
    maxBankRad: 0,
  };
}

export interface TrackSample {
  x: number;
  y: number;
  z: number;
  nx: number;
  nz: number;
  tx: number;
  tz: number;
  bankAngle: number;
}

/**
 * Evalúa un punto exacto sobre el óvalo en sentido antihorario (como en atletismo).
 * s = distancia recorrida en la vuelta [0, trackLength), u = desplazamiento lateral desde la cuerda interior [0, totalWidth].
 * s = 0 se sitúa en la línea de meta de la recta principal (z > 0, avanzando en +X).
 */
export function sampleTrackPoint(
  dims: TrackDimensions,
  distanceAlongLap: number,
  lateralOffset: number,
): TrackSample {
  const { trackLength, straightLength, innerRadius, maxBankRad } = dims;
  const halfStraight = straightLength / 2;
  const bendLength = Math.PI * innerRadius;
  const s = ((distanceAlongLap % trackLength) + trackLength) % trackLength;

  // 1. Segunda mitad de la recta principal (desde x = 0 hasta x = +halfStraight, z = +R)
  if (s < halfStraight) {
    const x = s;
    const z = innerRadius + lateralOffset;
    return { x, y: 0, z, nx: 0, nz: 1, tx: 1, tz: 0, bankAngle: 0 };
  }

  // 2. Primera curva (lado derecho, centro en +halfStraight, ángulo de +pi/2 a -pi/2 en plano XZ)
  const sBend1 = s - halfStraight;
  if (sBend1 < bendLength) {
    const frac = sBend1 / bendLength; // 0 -> 1
    const phi = Math.PI * 0.5 - frac * Math.PI; // +pi/2 -> -pi/2
    const bankAngle = maxBankRad * Math.pow(Math.sin(Math.PI * frac), 1.6);
    const r = innerRadius + lateralOffset * Math.cos(bankAngle);
    const y = lateralOffset * Math.sin(bankAngle);
    const nx = Math.cos(phi);
    const nz = Math.sin(phi);
    const x = halfStraight + r * nx;
    const z = r * nz;
    // Tangente al disminuir phi
    const tx = Math.sin(phi);
    const tz = -Math.cos(phi);
    return { x, y, z, nx, nz, tx, tz, bankAngle };
  }

  // 3. Contrarecta (lado superior z = -R, corriendo en -X desde +halfStraight hasta -halfStraight)
  const sBack = sBend1 - bendLength;
  if (sBack < straightLength) {
    const x = halfStraight - sBack;
    const z = -(innerRadius + lateralOffset);
    return { x, y: 0, z, nx: 0, nz: -1, tx: -1, tz: 0, bankAngle: 0 };
  }

  // 4. Segunda curva (lado izquierdo, centro en -halfStraight, ángulo de -pi/2 a -3pi/2)
  const sBend2 = sBack - straightLength;
  if (sBend2 < bendLength) {
    const frac = sBend2 / bendLength;
    const phi = -Math.PI * 0.5 - frac * Math.PI; // -pi/2 -> -3pi/2
    const bankAngle = maxBankRad * Math.pow(Math.sin(Math.PI * frac), 1.6);
    const r = innerRadius + lateralOffset * Math.cos(bankAngle);
    const y = lateralOffset * Math.sin(bankAngle);
    const nx = Math.cos(phi);
    const nz = Math.sin(phi);
    const x = -halfStraight + r * nx;
    const z = r * nz;
    const tx = Math.sin(phi);
    const tz = -Math.cos(phi);
    return { x, y, z, nx, nz, tx, tz, bankAngle };
  }

  // 5. Primera mitad de la recta principal (desde -halfStraight hasta 0, z = +R)
  const sFinish = sBend2 - bendLength;
  const x = -halfStraight + sFinish;
  const z = innerRadius + lateralOffset;
  return { x, y: 0, z, nx: 0, nz: 1, tx: 1, tz: 0, bankAngle: 0 };
}

/**
 * Distancias en metros dentro de la vuelta de 400 m donde se colocan
 * las 4 vallas secas y la ría interior (5 obstáculos por vuelta).
 */
export const STEEPLECHASE_DRY_BARRIER_DISTANCES = [45, 125, 205, 365] as const;
export const STEEPLECHASE_WATER_JUMP_DISTANCE = 285;

/**
 * Calcula un pequeño salto parabólico realista al pasar sobre una valla o la ría.
 */
export function getSteeplechaseHopHeight(distanceAlongLap: number): number {
  const s = ((distanceAlongLap % 400) + 400) % 400;
  const allBarriers = [
    ...STEEPLECHASE_DRY_BARRIER_DISTANCES,
    STEEPLECHASE_WATER_JUMP_DISTANCE,
  ];
  for (const pos of allBarriers) {
    const diff = Math.abs(s - pos);
    const wrappedDiff = Math.min(diff, 400 - diff);
    if (wrappedDiff < 1.6) {
      const normalized = wrappedDiff / 1.6;
      return 0.72 * (1 - normalized * normalized);
    }
  }
  return 0;
}
