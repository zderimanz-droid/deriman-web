import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  athleteData,
  formatDecimalEs,
  formatIntegerEs,
  formatPacePerKm,
} from "@/lib/athlete";
import { getMediaSlotWithFallback } from "@/lib/media";
import type { RaceResult } from "@/types/athlete";

export const metadata: Metadata = {
  title: "Colaborar",
  description:
    "Dossier de colaboraciones y patrocinio de Deriman Santos Santana (atleta sub-23 de 3000 m obstáculos): calificación oficial de alto rendimiento, marcas verificadas, demografía y métricas reales de Instagram Insights.",
  openGraph: {
    title: "Colaborar · Deriman Santos Santana",
    description:
      "Atleta sub-23 de 3000 m obstáculos con calificación oficial de deportista canario de alto rendimiento, entrenando en Valencia. Marcas verificadas y métricas reales de Instagram Insights.",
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

export default function ColaborarPage() {
  const { profile, raceResults, brandMetrics } = athleteData;
  const profilePhoto = getMediaSlotWithFallback([
    "marcasPerfil",
    "obstaculos3000",
    "hero",
  ]);

  const storyMetric = brandMetrics.contentHighlights.find(
    (item) => item.format === "story",
  );
  const reelMetric = brandMetrics.contentHighlights.find(
    (item) => item.format === "reel",
  );
  const sourceStamp = `${brandMetrics.source} · Dic 2026`;

  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 pt-8 sm:pt-12 pb-10 space-y-12">
      {/* CABECERA DOSSIER */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-medium uppercase tracking-[0.08em] text-track-blue">
            DOSSIER · COLABORACIONES Y PATROCINIO
          </span>
          <Link
            href="/"
            className="text-xs font-medium text-text-secondary hover:text-text-primary transition-colors"
          >
            ← Volver a inicio
          </Link>
        </div>

        <div
          className={
            profilePhoto
              ? "grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-center"
              : "space-y-4"
          }
        >
          <div
            className={profilePhoto ? "md:col-span-8 space-y-4" : "space-y-4"}
          >
            <h1 className="font-display text-5xl sm:text-6xl font-extrabold uppercase tracking-[0.01em] leading-[0.92] text-text-primary">
              ¿Colaboramos?
            </h1>

            <p className="text-sm sm:text-base leading-relaxed text-text-secondary max-w-2xl">
              Soy <strong className="font-semibold text-text-primary">{profile.fullName}</strong>,
              atleta sub-23 de {profile.primaryEvent}. Nacido en{" "}
              {profile.hometown} y entrenando en {profile.trainingBase} con el{" "}
              {profile.club}, abierto a colaborar con marcas y proyectos afines
              a nivel canario, nacional o internacional.
            </p>

            <div className="inline-flex items-center gap-2 rounded-full bg-chrono-yellow/25 border border-chrono-yellow-deep/50 px-4 py-1.5">
              <span
                className="h-2 w-2 rounded-full bg-chrono-yellow-deep"
                aria-hidden="true"
              />
              <span className="text-xs font-semibold text-text-primary">
                {profile.officialDistinction}
              </span>
            </div>
          </div>

          {profilePhoto ? (
            <div className="md:col-span-4">
              <figure className="relative aspect-[4/3] md:aspect-[4/5] w-full rounded-2xl overflow-hidden border border-border-line bg-bg-surface">
                <Image
                  src={profilePhoto.publicPath}
                  alt={profilePhoto.alt}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 30vw"
                  style={{ objectPosition: profilePhoto.focalPoint }}
                  className="object-cover"
                />
              </figure>
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-bg-surface border border-border-line p-4 space-y-1">
            <span className="block text-[11px] text-text-muted">
              Disciplina
            </span>
            <span className="block text-sm font-semibold text-text-primary">
              {profile.primaryEvent} · {profile.category}
            </span>
          </div>
          <div className="rounded-2xl bg-bg-surface border border-border-line p-4 space-y-1">
            <span className="block text-[11px] text-text-muted">Club</span>
            <span className="block text-sm font-semibold text-text-primary">
              {profile.club}
            </span>
          </div>
          <div className="rounded-2xl bg-bg-surface border border-border-line p-4 space-y-1">
            <span className="block text-[11px] text-text-muted">
              Origen / Base
            </span>
            <span className="block text-sm font-semibold text-text-primary">
              {profile.hometown} → {profile.trainingBase}
            </span>
          </div>
          <div className="rounded-2xl bg-bg-surface border border-border-line p-4 space-y-1">
            <span className="block text-[11px] text-text-muted">Formación</span>
            <span className="block text-sm font-semibold text-text-primary">
              {profile.studies}
            </span>
          </div>
        </div>
      </section>

      {/* MARCAS OFICIALES CON FECHA */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-text-primary">
            Marcas oficiales y resultados
          </h2>
          <p className="text-sm text-text-secondary">
            Historial contrastado en competición oficial.
          </p>
        </div>

        <div className="rounded-2xl bg-bg-surface border border-border-line overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border-line bg-bg-base text-[11px] font-medium uppercase tracking-[0.08em] text-text-muted">
                  <th scope="col" className="py-3.5 px-5">
                    Prueba / Campeonato
                  </th>
                  <th scope="col" className="py-3.5 px-4">
                    Marca / Puesto
                  </th>
                  <th scope="col" className="py-3.5 px-4">
                    Ritmo
                  </th>
                  <th scope="col" className="py-3.5 px-4">
                    Fecha
                  </th>
                  <th scope="col" className="py-3.5 px-5">
                    Sede y contexto
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-line text-sm">
                {raceResults.map((result) => {
                  const isMmp = result.highlights.includes("MMP");
                  const contextParts = [
                    getVenueLabel(result) !== "—" ? getVenueLabel(result) : null,
                    ...result.highlights.filter((h) => h !== "MMP"),
                  ].filter(Boolean);

                  return (
                    <tr
                      key={result.id}
                      className="hover:bg-bg-base/60 transition-colors"
                    >
                      <td className="py-4 px-5 font-medium text-text-primary">
                        {result.event}
                      </td>
                      <td className="py-4 px-4 font-mono">
                        <span className="font-semibold text-text-primary">
                          {result.timeDisplay ?? result.position ?? "—"}
                        </span>
                        {isMmp ? (
                          <span className="ml-2 inline-flex items-center rounded-full bg-chrono-yellow px-2 py-0.5 text-[10px] font-semibold text-text-primary">
                            MMP
                          </span>
                        ) : null}
                      </td>
                      <td className="py-4 px-4 font-mono text-text-secondary">
                        {getPaceLabel(result)}
                      </td>
                      <td className="py-4 px-4 font-mono text-xs text-text-muted">
                        {getDateLabel(result)}
                      </td>
                      <td className="py-4 px-5 text-xs text-text-secondary">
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
        </div>
      </section>

      {/* DEMOGRAFÍA Y AUDIENCIA */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div className="space-y-1">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-text-primary">
              Audiencia y demografía
            </h2>
            <p className="text-sm text-text-secondary">
              Comunidad activa en España, con núcleo en Canarias y Valencia.
            </p>
          </div>
          <span className="self-start sm:self-auto rounded-full bg-bg-surface border border-border-line px-3 py-1 font-mono text-[11px] text-text-secondary">
            {sourceStamp}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-bg-surface border border-border-line p-5 space-y-1">
            <span className="block text-xs text-text-muted">
              Seguidores (@deriman.snt)
            </span>
            <span className="block font-display text-5xl font-extrabold text-text-primary leading-none">
              {brandMetrics.followersDisplay}
            </span>
            <span className="block text-[11px] text-text-muted">
              {sourceStamp}
            </span>
          </div>

          <div className="rounded-2xl bg-bg-surface border border-border-line p-5 space-y-1">
            <span className="block text-xs text-text-muted">País principal</span>
            <span className="block font-display text-5xl font-extrabold text-text-primary leading-none">
              {brandMetrics.audience.primaryCountrySharePct}%
            </span>
            <span className="block text-xs font-medium text-text-secondary">
              {brandMetrics.audience.primaryCountry}
            </span>
          </div>

          <div className="rounded-2xl bg-bg-surface border border-border-line p-5 space-y-2">
            <span className="block text-xs text-text-muted">
              Ciudades principales
            </span>
            <ol className="space-y-1 text-sm font-medium text-text-primary">
              {brandMetrics.audience.topCities.map((city, index) => (
                <li key={city} className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-track-blue">
                    #{index + 1}
                  </span>
                  <span>{city}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-2xl bg-bg-surface border border-border-line p-5 space-y-1">
            <span className="block text-xs text-text-muted">Franja de edad</span>
            <span className="block font-display text-5xl font-extrabold text-text-primary leading-none">
              {brandMetrics.audience.primaryAgeRange}
            </span>
            <span className="block text-[11px] text-text-muted">
              Años · {sourceStamp}
            </span>
          </div>
        </div>
      </section>

      {/* RETENCIÓN EN STORIES Y DESCUBRIMIENTO EN REELS */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div className="space-y-1">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-text-primary">
              Stories y Reels reales
            </h2>
            <p className="text-sm text-text-secondary">
              Retención en comunidad propia y alcance orgánico en contenido de
              competición.
            </p>
          </div>
          <span className="self-start sm:self-auto rounded-full bg-bg-surface border border-border-line px-3 py-1 font-mono text-[11px] text-text-secondary">
            {sourceStamp}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {storyMetric ? (
            <div className="rounded-2xl bg-bg-surface border border-border-line p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 text-xs text-text-muted">
                <span className="font-medium text-text-primary">
                  {storyMetric.label}
                </span>
                <span className="font-mono">{sourceStamp}</span>
              </div>

              <div className="flex flex-wrap items-baseline gap-6">
                <div>
                  <span className="block font-display text-5xl font-extrabold text-text-primary leading-none">
                    {formatIntegerEs(storyMetric.views)}
                  </span>
                  <span className="text-xs text-text-muted">
                    visualizaciones
                  </span>
                </div>

                {typeof storyMetric.likes === "number" ? (
                  <div>
                    <span className="block font-display text-5xl font-extrabold text-text-primary leading-none">
                      {formatIntegerEs(storyMetric.likes)}
                    </span>
                    <span className="text-xs text-text-muted">likes</span>
                  </div>
                ) : null}
              </div>

              <p className="text-sm leading-relaxed text-text-secondary pt-2 border-t border-border-line">
                Lectura directa sobre una base de {brandMetrics.followersDisplay}{" "}
                seguidores: una comunidad cercana que sigue cada competición en
                directo.
              </p>
            </div>
          ) : null}

          {reelMetric ? (
            <div className="rounded-2xl bg-bg-surface border border-border-line p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 text-xs text-text-muted">
                <span className="font-medium text-text-primary">
                  {reelMetric.label}
                </span>
                <span className="font-mono">{sourceStamp}</span>
              </div>

              <div className="flex flex-wrap items-baseline gap-6">
                <div>
                  <span className="block font-display text-5xl font-extrabold text-track-blue leading-none">
                    {formatIntegerEs(reelMetric.views)}
                  </span>
                  <span className="text-xs text-text-muted">
                    visualizaciones
                  </span>
                </div>

                {typeof reelMetric.nonFollowersSharePct === "number" ? (
                  <div>
                    <span className="block font-display text-5xl font-extrabold text-text-primary leading-none">
                      {formatDecimalEs(reelMetric.nonFollowersSharePct, 1)}%
                    </span>
                    <span className="text-xs text-text-muted">
                      no seguidores
                    </span>
                  </div>
                ) : null}
              </div>

              <div className="pt-2 border-t border-border-line flex flex-wrap items-center justify-between gap-2 text-sm text-text-secondary">
                <span>Descubrimiento orgánico en contenido de pista.</span>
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

      {/* PROPUESTA ABIERTA SIN PAQUETES CERRADOS */}
      <section>
        <div className="rounded-2xl bg-bg-surface border border-border-line p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-text-primary">
              Hablemos sin paquetes cerrados
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-text-secondary">
              No trabajo con tarifas cerradas ni formatos rígidos. Si
              representan una marca —canaria, nacional o internacional— o un
              proyecto ligado al deporte y la tecnología y les apetece ver cómo
              colaborar a medida, escríbanme directamente y lo hablamos con
              calma.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <a
              href={`mailto:${profile.contactEmail}?subject=Colaboraci%C3%B3n%20con%20Deriman%20Santos`}
              className="inline-flex items-center justify-center rounded-full bg-track-blue px-6 py-3 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
            >
              Escribir a {profile.contactEmail}
            </a>
            <div className="flex items-center justify-center gap-4 text-xs text-text-secondary">
              {profile.socials.map((social) => (
                <a
                  key={social.platform}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="capitalize hover:text-text-primary transition-colors"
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
