/**
 * ARCHIVO DE SESIONES CLAVE (/entrenos)
 * ---------------------------------------------------------------------------
 * Cómo editar este archivo sin tocar el diseño:
 * 1. Para AÑADIR una sesión nueva: copia un objeto de `SESIONES_CLAVE` y pégalo
 *    al principio del array con un `id` único.
 * 2. Para OCULTAR una sesión sin borrarla: añade `visible: false`.
 * 3. Para RESERVAR PARCIALES antes de una competición: pon `parcialesReservados: true`
 *    y cuando cruces meta cámbialo a `false` y rellena los parciales reales en `bloques`.
 * 4. Contextos disponibles para los filtros automáticos:
 *    "Pre-competición" | "Pista / Calidad" | "Obstáculos" | "Base"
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
  prescripcion: string;
}

export interface SesionClave {
  id: string;
  visible?: boolean;
  titulo: string;
  contexto: EntrenoContexto;
  referenciaCarrera: string;
  fechaOEtapa: string;
  objetivo: string;
  metricasResumen: EntrenoMetrica[];
  bloques: EntrenoBloque[];
  accent?: "blue" | "amber";
  parcialesReservados?: boolean;
}

export const ENTRENO_CONTEXTOS: EntrenoContexto[] = [
  "Pre-competición",
  "Pista / Calidad",
  "Obstáculos",
  "Base",
];

export const SESIONES_CLAVE: SesionClave[] = [
  {
    id: "anoeta-afinacion-3000pc",
    visible: true,
    titulo: "Afinación en pista corta a paso de 3.000 m",
    contexto: "Pre-competición",
    referenciaCarrera: "3.000 m PC · Velódromo de Anoeta (8:22.07)",
    fechaOEtapa: "Diciembre 2026 · Pista 200 m",
    objetivo:
      "Sirve para fijar en las piernas el paso por curva peraltada sin acumular fatiga antes de competir. Menos volumen total, pero máxima precisión desde la primera vuelta.",
    metricasResumen: [
      { etiqueta: "Ritmo prueba", valor: "2:47/km" },
      { etiqueta: "Paso 200 m", valor: "33,4 s" },
      { etiqueta: "Superficie", valor: "Cubierta 200 m" },
    ],
    bloques: [
      {
        etiqueta: "Activación",
        prescripcion: "20 min rodaje + movilidad + 4 rectas",
      },
      {
        etiqueta: "Bloque específico",
        prescripcion: "Tramos controlados a 33,4 s / 200 m",
      },
      {
        etiqueta: "Soltura final",
        prescripcion: "Cambios cortos buscando reactividad",
      },
      {
        etiqueta: "Vuelta a la calma",
        prescripcion: "10 min trote suave",
      },
    ],
    accent: "amber",
  },
  {
    id: "obstaculos-valla-ria-400",
    visible: true,
    titulo: "Ritmo de competición con valla fija y salida de ría",
    contexto: "Obstáculos",
    referenciaCarrera: "3.000 m Obstáculos (8:58 · Récord de Canarias)",
    fechaOEtapa: "Bloque aire libre · Pista 400 m",
    objetivo:
      "En obstáculos no basta con correr rápido en llano: hay que atacar 28 vallas de 91,4 cm y salir de 7 rías sin frenar la zancada. Esta sesión entrena esa economía bajo fatiga.",
    metricasResumen: [
      { etiqueta: "Ritmo prueba", valor: "2:59/km" },
      { etiqueta: "Altura valla", valor: "91,4 cm" },
      { etiqueta: "Paso 100 m", valor: "17,9 s" },
    ],
    bloques: [
      {
        etiqueta: "Calentamiento",
        prescripcion: "20 min + técnica de paso de valla",
      },
      {
        etiqueta: "Bloque con vallas",
        prescripcion: "Series en pista a ritmo de 17,9 s / 100 m",
      },
      {
        etiqueta: "Foco técnico",
        prescripcion: "Ataque alterno y salida limpia de ría",
      },
      {
        etiqueta: "Cierre",
        prescripcion: "10 min descarga + tobillos",
      },
    ],
    accent: "blue",
  },
  {
    id: "calidad-ritmo-sostenido-5000",
    visible: true,
    titulo: "Bloque largo de ritmo sostenido en pista de 400 m",
    contexto: "Pista / Calidad",
    referenciaCarrera: "5.000 m Aire Libre (14:58)",
    fechaOEtapa: "Bloque de fondo · Valencia",
    objetivo:
      "Trabajo pensado para sostener ritmos cercanos a 3:00/km con recuperaciones controladas, enseñando al cuerpo a reciclar lactato sin perder postura ni frecuencia.",
    metricasResumen: [
      { etiqueta: "Ritmo prueba", valor: "3:00/km" },
      { etiqueta: "Vuelta 400 m", valor: "71,8 s" },
      { etiqueta: "Recuperación", valor: "Activa corta" },
    ],
    bloques: [
      {
        etiqueta: "Entrada en calor",
        prescripcion: "20 min progresivo + 4 progresiones",
      },
      {
        etiqueta: "Parte principal",
        prescripcion: "Series largas sobre 71–72 s / 400 m",
      },
      {
        etiqueta: "Control interno",
        prescripcion: "Paso estable sin disparar el pulso",
      },
      {
        etiqueta: "Descarga",
        prescripcion: "12 min rodaje regenerativo",
      },
    ],
    accent: "blue",
  },
  {
    id: "base-valencia-enero-2027",
    visible: true,
    titulo: "Construcción aeróbica previa a pista cubierta",
    contexto: "Base",
    referenciaCarrera: "Controles enero 2027 · Valencia (Por confirmar)",
    fechaOEtapa: "En preparación · Invierno 2026/27",
    objetivo:
      "Semanas de carga aeróbica y fuerza específica en Valencia para asimilar el volumen antes de volver a competir. Mantengo los parciales exactos reservados hasta cruzar meta.",
    metricasResumen: [
      { etiqueta: "Estado", valor: "En preparación" },
      { etiqueta: "Base", valor: "Valencia" },
      { etiqueta: "Parciales", valor: "Reservados" },
    ],
    bloques: [
      {
        etiqueta: "Rodaje aeróbico",
        prescripcion: "Volumen continuo en zona controlada",
      },
      {
        etiqueta: "Trabajo en pista",
        prescripcion: "Parciales bloqueados hasta cruzar meta",
      },
      {
        etiqueta: "Fuerza específica",
        prescripcion: "Estabilidad de tobillo, cadera y core",
      },
    ],
    accent: "amber",
    parcialesReservados: true,
  },
];

export function getVisibleSessions(): SesionClave[] {
  return SESIONES_CLAVE.filter((session) => session.visible !== false);
}
