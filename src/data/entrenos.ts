/**
 * ARCHIVO DE SESIONES CLAVE (/entrenos)
 * ---------------------------------------------------------------------------
 * Contrato limpio y listo para conectar un CMS, base de datos o publicación
 * manual de sesiones reales elegidas por el atleta.
 *
 * Regla obligatoria: NO añadir sesiones de ejemplo ni inventar series o
 * parciales. Publicar únicamente sesiones reales cuando el atleta decida
 * compartirlas.
 * ---------------------------------------------------------------------------
 */

export type EntrenoContexto =
  | "Pre-competición"
  | "Pista / Calidad"
  | "Obstáculos"
  | "Base";

export interface EntrenoMetrica {
  etiqueta: string;
  valor: string;
}

export interface EntrenoBloque {
  etiqueta: string;
  detalle: string;
}

export interface EntrenoSession {
  id: string;
  visible?: boolean;
  titulo: string;
  contexto: EntrenoContexto;
  referenciaCarrera: string;
  fechaOEtapa: string;
  objetivo: string;
  metricasResumen: EntrenoMetrica[];
  bloques: EntrenoBloque[];
  parcialesReservados?: boolean;
}

export const ENTRENO_CONTEXTOS: EntrenoContexto[] = [
  "Pre-competición",
  "Pista / Calidad",
  "Obstáculos",
  "Base",
];

export const entrenos: EntrenoSession[] = [];

export function getPublishedEntrenos(): EntrenoSession[] {
  return entrenos.filter((session) => session.visible !== false);
}
