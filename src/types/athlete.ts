export interface SocialProfile {
  platform: "instagram" | "tiktok";
  handle: string;
  url: string;
}

export interface AthleteProfile {
  fullName: string;
  category: string;
  primaryEvent: string;
  nationality: string;
  hometown: string;
  trainingBase: string;
  club: string;
  officialDistinction: string;
  studies: string;
  contactEmail: string;
  socials: SocialProfile[];
}

export type RaceEnvironment = "short-track" | "outdoor" | "championship";

export interface RaceResult {
  id: string;
  event: string;
  distanceMeters?: number;
  timeDisplay?: string;
  timeSeconds?: number;
  position?: string;
  date?: string;
  dateDisplay?: string;
  year?: number;
  venue?: string;
  city?: string;
  environment: RaceEnvironment;
  isPersonalBest: boolean;
  featuredOnHome: boolean;
  previousMarkDisplay?: string;
  improvementSeconds?: number;
  highlights: string[];
}

export type UpcomingControlStatus =
  | "Por confirmar"
  | "En preparación"
  | "Confirmado";

export interface UpcomingControl {
  id: string;
  title: string;
  windowLabel: string;
  city: string;
  status: UpcomingControlStatus;
  notes?: string;
}

export type WorkoutSource = "manual" | "intervals";
export type WorkoutVisibility = "public" | "locked";

export interface WorkoutPopularMetrics {
  /** Ritmo medio traducido a min/km (por ejemplo, "2:55/km"). */
  pacePerKm?: string;
  /** Ritmo por vuelta de 200 m en pista corta o 400 m en pista estándar. */
  lapSplitDisplay?: string;
  /** Explicación directa del esfuerzo en lenguaje de corredor popular. */
  plainLanguageSummary: string;
  /** Referencia comprensible sin tecnicismos de fisiología. */
  effortComparison?: string;
}

/**
 * Contrato seguro para cliente de entrenamientos destacados.
 * Preparado para mapear actividades desde la API de Intervals.icu en servidor
 * sin exponer coordenadas GPS, polilíneas ni credenciales.
 */
export interface StarWorkout {
  id: string;
  source: WorkoutSource;
  visibility: WorkoutVisibility;
  /** Fecha/hora ISO a partir de la cual se desbloquean los parciales post-competición. */
  unlockAt?: string;
  /** Identificador interno de actividad en Intervals.icu (solo referencia no sensible). */
  intervalsActivityId?: string;
  title: string;
  date: string;
  tags: string[];
  sessionType?: string;
  distanceMeters?: number;
  durationSeconds?: number;
  /** Parciales visibles únicamente cuando visibility === 'public'. */
  splitsDisplay?: string[];
  popularMetrics: WorkoutPopularMetrics;
}

export interface AudienceDemographics {
  primaryCountry: string;
  primaryCountrySharePct: number;
  topCities: string[];
  primaryAgeRange: string;
}

export interface ContentMetricHighlight {
  id: string;
  format: "story" | "reel";
  label: string;
  views: number;
  likes?: number;
  nonFollowersSharePct?: number;
  skipRatePct?: number;
}

export interface BrandMetrics {
  source: string;
  consultedAtDisplay: string;
  consultedAtIso: string;
  followersCount: number;
  followersApproximate: boolean;
  followersDisplay: string;
  audience: AudienceDemographics;
  contentHighlights: ContentMetricHighlight[];
  collaborationApproach: string;
}

export interface AthleteSiteData {
  profile: AthleteProfile;
  raceResults: RaceResult[];
  upcomingControls: UpcomingControl[];
  starWorkouts: StarWorkout[];
  brandMetrics: BrandMetrics;
}
