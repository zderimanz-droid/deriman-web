export type MediaOrientation = "landscape" | "portrait" | "square";

export type MediaCategory =
  | "pista_azul"
  | "obstaculos"
  | "fondo_pista"
  | "campeonato"
  | "cross_ruta"
  | "retrato"
  | "equipo"
  | "otro";

export interface MediaItem {
  id: string;
  sourceHash: string;
  folder: string;
  publicPath: string;
  width: number;
  height: number;
  orientation: MediaOrientation;
  /** CSS object-position (por ejemplo, "50% 25%") para encuadrar cabeza y acción. */
  focalPoint: string;
  category: MediaCategory;
  /** Puntuación de 1 a 10 según nitidez, luz y encuadre deportivo. */
  qualityScore: number;
  isMainSubject: boolean;
  alt: string;
  caption: string;
  rejected: boolean;
  manualOverride: boolean;
}

export interface MediaSlots {
  hero?: string;
  anoeta3000?: string;
  obstaculos3000?: string;
  fondo5000?: string;
  nacionalSub23?: string;
  marcasPerfil?: string;
  galeria: string[];
}

export interface MediaCatalog {
  updatedAt: string | null;
  slots: MediaSlots;
  items: MediaItem[];
}
