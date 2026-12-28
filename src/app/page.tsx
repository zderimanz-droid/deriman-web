import Image from "next/image";
import Link from "next/link";
import { InteractiveMarks } from "@/components/InteractiveMarks";
import { athleteData } from "@/lib/athlete";
import { getMarkPhotoMap, getMediaSlot } from "@/lib/media";

const HERO_PACE_PILLS = [
  { label: "6:00/km", href: "/ritmos?ritmo=6:00" },
  { label: "5:00/km", href: "/ritmos?ritmo=5:00" },
  { label: "4:15/km", href: "/ritmos?ritmo=4:15" },
  { label: "Otro ritmo →", href: "/ritmos" },
] as const;

export default function HomePage() {
  const { profile, raceResults, upcomingControls } = athleteData;
  const featuredMarks = raceResults.filter((item) => item.featuredOnHome);
  const nextControl = upcomingControls[0];
  const heroPhoto = getMediaSlot("hero");
  const markPhotos = getMarkPhotoMap();

  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 pt-8 sm:pt-14 pb-10 space-y-12 sm:space-y-16">
      {/* HERO MINIMALISTA + INTERACCIÓN DE PULGAR EN LOS PRIMEROS 5 SEGUNDOS */}
      <section
        className={
          heroPhoto
            ? "grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center"
            : "space-y-5 max-w-3xl"
        }
      >
        <div className={heroPhoto ? "lg:col-span-7 space-y-4" : "space-y-5"}>
          <p className="text-xs sm:text-sm font-medium text-text-secondary tracking-[0.02em]">
            {profile.primaryEvent} · {profile.category} · Gran Canaria /{" "}
            {profile.trainingBase} · {profile.club}
          </p>

          <h1 className="font-display text-6xl sm:text-7xl md:text-8xl font-extrabold uppercase tracking-[-0.01em] leading-[0.88] text-text-primary">
            DERIMAN SANTOS
          </h1>

          <p className="text-sm sm:text-lg leading-relaxed text-text-secondary max-w-xl">
            Atleta canario de obstáculos entrenando en Valencia. Aquí te
            comparto mis marcas oficiales y cómo se sienten estos ritmos sobre
            la pista.
          </p>

          {/* Micro-bloque compacto de pulgar visible sin scroll antes de la foto */}
          <div className="pt-1 space-y-2">
            <p className="text-xs font-medium text-text-primary">
              ¿A qué ritmo corres? Compáralo con la pista:
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              {HERO_PACE_PILLS.map((pill) => {
                const isOther = pill.href === "/ritmos";
                return (
                  <Link
                    key={pill.label}
                    href={pill.href}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      isOther
                        ? "bg-track-blue text-white hover:opacity-90"
                        : "bg-bg-surface border border-border-line font-mono text-text-primary hover:border-track-blue hover:text-track-blue"
                    }`}
                  >
                    {pill.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {heroPhoto ? (
          <div className="lg:col-span-5">
            <figure className="relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/5] w-full rounded-2xl overflow-hidden border border-border-line bg-bg-surface">
              <Image
                src={heroPhoto.publicPath}
                alt={heroPhoto.alt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                style={{ objectPosition: heroPhoto.focalPoint }}
                className="object-cover"
              />
              {heroPhoto.caption ? (
                <figcaption className="absolute bottom-3 left-3 right-3 flex justify-start">
                  <span className="rounded-full bg-white/90 backdrop-blur-sm border border-border-line px-3 py-1 text-[11px] font-medium text-text-primary">
                    {heroPhoto.caption}
                  </span>
                </figcaption>
              ) : null}
            </figure>
          </div>
        ) : null}
      </section>

      {/* MARCAS OFICIALES EN UN ÚNICO MÓDULO CON PESTAÑAS */}
      <section aria-label="Marcas personales oficiales" className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-[0.01em] text-text-primary">
            Marcas oficiales
          </h2>
          <p className="text-sm text-text-secondary">
            Cambia de pestaña para ver cada prueba, su ritmo real y su foto en
            pista.
          </p>
        </div>

        <InteractiveMarks marks={featuredMarks} markPhotos={markPhotos} />
      </section>

      {/* ÚNICA SALIDA LÓGICA PRINCIPAL AL FINAL DE LA PORTADA */}
      <section aria-label="Continuar a resultados">
        <Link
          href="/resultados"
          className="group rounded-2xl bg-bg-surface border border-border-line p-6 sm:p-7 hover:border-border-strong transition-colors flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div className="space-y-1">
            <span className="text-xs font-medium text-text-muted">
              Historial y galería en pista
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-text-primary">
              Resultados, próximos controles y fotos
            </h3>
            <p className="text-sm text-text-secondary">
              Marcas verificadas, 6º puesto en el Nacional sub-23 2026
              {nextControl
                ? ` y próximos controles en ${nextControl.city} (${nextControl.windowLabel}).`
                : "."}
            </p>
          </div>
          <span className="shrink-0 inline-flex items-center justify-center rounded-full bg-text-primary px-5 py-2.5 text-xs sm:text-sm font-semibold text-white group-hover:opacity-90 transition-opacity self-start sm:self-auto">
            Ver resultados →
          </span>
        </Link>
      </section>
    </main>
  );
}
