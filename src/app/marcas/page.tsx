import type { Metadata } from "next";
import Link from "next/link";
import {
  athleteData,
  formatDecimalEs,
  formatIntegerEs,
  formatPacePerKm,
} from "@/lib/athlete";
import type { RaceResult } from "@/types/athlete";

export const metadata: Metadata = {
  title: "Marcas y Media Kit",
  description:
    "Media Kit en vivo de Deriman Santos Santana orientado a marcas canarias: calificación oficial de alto rendimiento, marcas oficiales, demografía y métricas verificadas de Instagram Insights.",
  openGraph: {
    title: "Media Kit · Deriman Santos Santana",
    description:
      "Atleta sub-23 de 3000 m obstáculos con calificación oficial de deportista canario de alto rendimiento. Marcas verificadas y métricas reales de Instagram Insights.",
    locale: "es_ES",
    type: "website",
  },
};

function getPaceLabel(result: RaceResult): string {
  if (result.timeSeconds && result.distanceMeters) {
    return formatPacePerKm(result.timeSeconds, result.distanceMeters);
  }
  return "—";
}

function getDateLabel(result: RaceResult): string {
  if (result.dateDisplay) return result.dateDisplay;
  if (result.year) return String(result.year);
  return "—";
}

function getVenueLabel(result: RaceResult): string {
  if (result.venue && result.city) return `${result.venue}, ${result.city}`;
  if (result.venue) return result.venue;
  if (result.city) return result.city;
  return "—";
}

export default function MarcasPage() {
  const { profile, raceResults, brandMetrics } = athleteData;

  const storyMetric = brandMetrics.contentHighlights.find(
    (item) => item.format === "story",
  );
  const reelMetric = brandMetrics.contentHighlights.find(
    (item) => item.format === "reel",
  );
  const sourceStamp = `${brandMetrics.source} · Dic 2026`;

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 pb-20">
      {/* CABECERA MEDIA KIT */}
      <section className="pt-8 sm:pt-12 pb-10 border-b border-border-line space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-track-blue">
            MEDIA KIT EN VIVO · MARCAS CANARIAS
          </p>
          <Link
            href="/"
            className="font-mono text-xs uppercase tracking-[0.12em] text-text-muted hover:text-text-primary transition-colors"
          >
            ← Volver a portada
          </Link>
        </div>

        <div className="space-y-3">
          <h1 className="font-display text-5xl sm:text-6xl font-extrabold uppercase tracking-[0.01em] leading-[0.95] text-text-primary">
            {profile.fullName}
          </h1>
          <div className="inline-flex items-center gap-2.5 px-3 py-1.5 border border-chrono-yellow bg-bg-surface">
            <span
              className="inline-block h-1.5 w-1.5 bg-chrono-yellow"
              aria-hidden="true"
            />
            <span className="font-mono text-xs text-text-primary">
              {profile.officialDistinction}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-border-line bg-bg-surface divide-y sm:divide-y-0 sm:divide-x divide-border-line">
          <div className="p-4 space-y-1">
            <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-text-muted">
              Disciplina
            </span>
            <span className="block text-sm font-medium text-text-primary">
              {profile.primaryEvent} · {profile.category}
            </span>
          </div>
          <div className="p-4 space-y-1">
            <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-text-muted">
              Club
            </span>
            <span className="block text-sm font-medium text-text-primary">
              {profile.club}
            </span>
          </div>
          <div className="p-4 space-y-1">
            <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-text-muted">
              Origen / Base
            </span>
            <span className="block text-sm font-medium text-text-primary">
              {profile.hometown} → {profile.trainingBase}
            </span>
          </div>
          <div className="p-4 space-y-1">
            <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-text-muted">
              Formación
            </span>
            <span className="block text-sm font-medium text-text-primary">
              {profile.studies}
            </span>
          </div>
        </div>
      </section>

      {/* MARCAS OFICIALES CON FECHA */}
      <section className="py-12 border-b border-border-line">
        <div className="space-y-2 mb-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-track-blue">
            01 / HISTORIAL VERIFICADO
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase text-text-primary">
            Marcas oficiales y resultados
          </h2>
        </div>

        <div className="border border-border-line bg-bg-surface overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border-line bg-bg-base font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">
                <th scope="col" className="py-3 px-4 font-medium">
                  Prueba / Campeonato
                </th>
                <th scope="col" className="py-3 px-4 font-medium">
                  Marca / Puesto
                </th>
                <th scope="col" className="py-3 px-4 font-medium">
                  Ritmo
                </th>
                <th scope="col" className="py-3 px-4 font-medium">
                  Fecha
                </th>
                <th scope="col" className="py-3 px-4 font-medium">
                  Sede y contexto
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-line text-sm">
              {raceResults.map((result) => {
                const isMmp = result.highlights.includes("MMP");
                const contextParts = [
                  getVenueLabel(result) !== "—" ? getVenueLabel(result) : null,
                  ...result.highlights,
                ].filter(Boolean);

                return (
                  <tr
                    key={result.id}
                    className="hover:bg-bg-surface-hover transition-colors"
                  >
                    <td className="py-3.5 px-4 font-medium text-text-primary">
                      {result.event}
                    </td>
                    <td className="py-3.5 px-4 font-mono">
                      <span
                        className={`font-semibold ${
                          isMmp ? "text-chrono-yellow" : "text-text-primary"
                        }`}
                      >
                        {result.timeDisplay ?? result.position ?? "—"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-text-secondary">
                      {getPaceLabel(result)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-text-muted">
                      {getDateLabel(result)}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-text-secondary">
                      {contextParts.length > 0
                        ? contextParts.join(" · ")
                        : "Marca personal oficial"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* DEMOGRAFÍA Y AUDIENCIA */}
      <section className="py-12 border-b border-border-line">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-6">
          <div className="space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-track-blue">
              02 / AUDIENCIA Y DEMOGRAFÍA
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase text-text-primary">
              Comunidad concentrada en Canarias y Valencia
            </h2>
          </div>
          <span className="self-start sm:self-auto px-2.5 py-1 border border-border-line bg-bg-surface font-mono text-[11px] uppercase tracking-[0.12em] text-text-muted">
            {sourceStamp}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-border-line bg-bg-surface divide-y sm:divide-y-0 sm:divide-x divide-border-line">
          <div className="p-5 space-y-1.5">
            <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-text-muted">
              Seguidores (@deriman.snt)
            </span>
            <span className="block font-display text-5xl font-extrabold text-text-primary leading-none">
              {brandMetrics.followersDisplay}
            </span>
            <span className="block font-mono text-[11px] text-text-muted">
              {sourceStamp}
            </span>
          </div>

          <div className="p-5 space-y-1.5">
            <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-text-muted">
              País principal
            </span>
            <span className="block font-display text-5xl font-extrabold text-text-primary leading-none">
              {brandMetrics.audience.primaryCountrySharePct}%
            </span>
            <span className="block font-mono text-[11px] text-text-secondary">
              {brandMetrics.audience.primaryCountry}
            </span>
          </div>

          <div className="p-5 space-y-1.5">
            <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-text-muted">
              Ciudades principales
            </span>
            <ol className="space-y-1 pt-1 font-mono text-xs text-text-primary">
              {brandMetrics.audience.topCities.map((city, index) => (
                <li key={city} className="flex items-center gap-2">
                  <span className="text-track-blue">#{index + 1}</span>
                  <span>{city}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="p-5 space-y-1.5">
            <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-text-muted">
              Franja de edad principal
            </span>
            <span className="block font-display text-5xl font-extrabold text-text-primary leading-none">
              {brandMetrics.audience.primaryAgeRange}
            </span>
            <span className="block font-mono text-[11px] text-text-muted">
              Años · {sourceStamp}
            </span>
          </div>
        </div>
      </section>

      {/* RETENCIÓN EN STORIES Y DESCUBRIMIENTO EN REELS */}
      <section className="py-12 border-b border-border-line">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-6">
          <div className="space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-track-blue">
              03 / RENDIMIENTO REAL DE CONTENIDO
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase text-text-primary">
              Retención en Stories y alcance en Reels
            </h2>
          </div>
          <span className="self-start sm:self-auto px-2.5 py-1 border border-border-line bg-bg-surface font-mono text-[11px] uppercase tracking-[0.12em] text-text-muted">
            {sourceStamp}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 border border-border-line bg-bg-surface divide-y md:divide-y-0 md:divide-x divide-border-line">
          {storyMetric ? (
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.12em]">
                <span className="text-text-secondary">
                  RETENCIÓN EN STORIES · {storyMetric.label}
                </span>
                <span className="text-text-muted">{sourceStamp}</span>
              </div>

              <div className="flex flex-wrap items-baseline gap-6">
                <div>
                  <span className="block font-display text-5xl sm:text-6xl font-extrabold text-text-primary leading-none">
                    {formatIntegerEs(storyMetric.views)}
                  </span>
                  <span className="font-mono text-xs text-text-muted">
                    visualizaciones
                  </span>
                </div>

                {typeof storyMetric.likes === "number" ? (
                  <div>
                    <span className="block font-display text-5xl sm:text-6xl font-extrabold text-text-primary leading-none">
                      {formatIntegerEs(storyMetric.likes)}
                    </span>
                    <span className="font-mono text-xs text-text-muted">
                      likes
                    </span>
                  </div>
                ) : null}
              </div>

              <p className="pt-3 border-t border-border-line text-xs sm:text-sm text-text-secondary">
                Lectura directa sobre una base de {brandMetrics.followersDisplay}{" "}
                seguidores: audiencia cercana que sigue cada resultado de
                competición en tiempo real.
              </p>
            </div>
          ) : null}

          {reelMetric ? (
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.12em]">
                <span className="text-text-secondary">
                  DESCUBRIMIENTO · {reelMetric.label}
                </span>
                <span className="text-text-muted">{sourceStamp}</span>
              </div>

              <div className="flex flex-wrap items-baseline gap-6">
                <div>
                  <span className="block font-display text-5xl sm:text-6xl font-extrabold text-chrono-yellow leading-none">
                    {formatIntegerEs(reelMetric.views)}
                  </span>
                  <span className="font-mono text-xs text-text-muted">
                    visualizaciones
                  </span>
                </div>

                {typeof reelMetric.nonFollowersSharePct === "number" ? (
                  <div>
                    <span className="block font-display text-5xl sm:text-6xl font-extrabold text-text-primary leading-none">
                      {formatDecimalEs(reelMetric.nonFollowersSharePct, 1)}%
                    </span>
                    <span className="font-mono text-xs text-text-muted">
                      no seguidores
                    </span>
                  </div>
                ) : null}
              </div>

              <div className="pt-3 border-t border-border-line flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-text-secondary">
                <span>
                  Alcance orgánico en contenido de pista y cronometraje real.
                </span>
                {typeof reelMetric.skipRatePct === "number" ? (
                  <span className="font-mono text-xs text-text-muted">
                    Skip rate: {formatDecimalEs(reelMetric.skipRatePct, 1)}%
                  </span>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* CIERRE COLABORATIVO (ESPAÑOL DE CANARIAS, SIN PAQUETES CERRADOS) */}
      <section className="pt-12">
        <div className="border border-border-line bg-bg-surface p-6 sm:p-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-track-blue">
              04 / COLABORACIÓN ABIERTA
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase text-text-primary">
              Hablemos sin paquetes cerrados
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-text-secondary">
              {brandMetrics.collaborationApproach} Si representan una marca
              canaria o un proyecto ligado al deporte y la tecnología y les
              apetece explorar cómo encajar juntos, escríbanme directamente y lo
              vemos con total transparencia.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <a
              href={`mailto:${profile.contactEmail}?subject=Colaboraci%C3%B3n%20con%20Deriman%20Santos`}
              className="inline-flex items-center justify-center px-5 py-3 bg-track-blue text-white font-mono text-xs uppercase tracking-[0.12em] hover:opacity-90 transition-opacity"
            >
              Escribir a {profile.contactEmail}
            </a>
            <div className="flex items-center justify-center gap-4 font-mono text-xs text-text-muted">
              {profile.socials.map((social) => (
                <a
                  key={social.platform}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="uppercase tracking-[0.08em] hover:text-text-primary transition-colors"
                >
                  {social.platform} {social.handle}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
