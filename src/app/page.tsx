import Image from "next/image";
import Link from "next/link";
import { InteractiveMarks } from "@/components/InteractiveMarks";
import { athleteData } from "@/lib/athlete";
import { getMarkPhotoMap, getMediaSlot } from "@/lib/media";

export default function HomePage() {
  const { profile, raceResults, upcomingControls } = athleteData;
  const featuredMarks = raceResults.filter((item) => item.featuredOnHome);
  const nextControl = upcomingControls[0];
  const heroPhoto = getMediaSlot("hero");
  const markPhotos = getMarkPhotoMap();

  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 pt-10 sm:pt-16 pb-10 space-y-12 sm:space-y-16">
      {/* HERO MINIMALISTA (con fotografía editorial solo si existe en media.json) */}
      <section
        className={
          heroPhoto
            ? "grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
            : "space-y-5 max-w-3xl"
        }
      >
        <div className={heroPhoto ? "lg:col-span-7 space-y-5" : "space-y-5"}>
          <p className="text-xs sm:text-sm font-medium text-text-secondary tracking-[0.02em]">
            {profile.primaryEvent} · {profile.category} · Gran Canaria /{" "}
            {profile.trainingBase} · {profile.club}
          </p>

          <h1 className="font-display text-6xl sm:text-7xl md:text-8xl font-extrabold uppercase tracking-[-0.01em] leading-[0.88] text-text-primary">
            DERIMAN SANTOS
          </h1>

          <p className="text-base sm:text-lg leading-relaxed text-text-secondary max-w-xl">
            Atleta canario de obstáculos entrenando en Valencia. Aquí te
            comparto mis marcas oficiales y cómo se sienten estos ritmos sobre
            la pista.
          </p>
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

      {/* TARJETA PROTAGONISTA -> PISTA 3D */}
      <section aria-label="Acceso a la Pista 3D interactiva">
        <Link
          href="/simulador"
          className="group block rounded-2xl bg-bg-surface border border-border-line p-6 sm:p-9 hover:border-track-blue transition-colors"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-3 max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-bg-base px-3 py-1 text-xs font-medium text-track-blue">
                <span
                  className="h-2 w-2 rounded-full bg-track-blue"
                  aria-hidden="true"
                />
                Pista 3D Interactiva
              </span>

              <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-[0.01em] leading-tight text-text-primary">
                Elige pista de 200 m o 400 m y compara tu ritmo con mis marcas
              </h2>

              <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
                Mete tu tiempo en 5K o 10K, cambia entre pista cubierta con
                peralte o 400 m con obstáculos y guarda tu comparativa para
                Stories.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-end gap-4 shrink-0">
              <div className="rounded-xl bg-bg-base px-4 py-3 border border-border-line">
                <svg
                  width="124"
                  height="56"
                  viewBox="0 0 124 56"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect
                    x="4"
                    y="4"
                    width="116"
                    height="48"
                    rx="24"
                    stroke="#1E5EFF"
                    strokeWidth="2.5"
                  />
                  <rect
                    x="13"
                    y="13"
                    width="98"
                    height="30"
                    rx="15"
                    stroke="#D3D3CB"
                    strokeWidth="1.25"
                  />
                  <circle cx="88" cy="8.5" r="3.5" fill="#F5C518" />
                  <circle cx="52" cy="47.5" r="3.5" fill="#0B0D10" />
                </svg>
              </div>

              <span className="inline-flex items-center justify-center rounded-full bg-track-blue px-5 py-2.5 text-sm font-medium text-white group-hover:opacity-90 transition-opacity">
                Abrir Pista 3D →
              </span>
            </div>
          </div>
        </Link>
      </section>

      {/* MARCAS INTERACTIVAS */}
      <section aria-label="Marcas personales oficiales" className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-[0.01em] text-text-primary">
              Marcas oficiales
            </h2>
            <p className="text-sm text-text-secondary">
              Toca cualquier marca para ver su ritmo por vuelta y velocidad real.
            </p>
          </div>
        </div>

        <InteractiveMarks marks={featuredMarks} markPhotos={markPhotos} />
      </section>

      {/* ACCESOS RÁPIDOS LIMPIOS */}
      <section
        aria-label="Accesos rápidos"
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        <Link
          href="/resultados"
          className="group rounded-2xl bg-bg-surface border border-border-line p-6 hover:border-border-strong transition-colors flex flex-col justify-between gap-4"
        >
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-text-muted">
              Competición
            </span>
            <h3 className="font-display text-2xl font-extrabold uppercase text-text-primary">
              Resultados y controles
            </h3>
            <p className="text-sm text-text-secondary">
              Marcas verificadas, 6º puesto en el Nacional sub-23 2026
              {nextControl
                ? ` y próximos controles en ${nextControl.city} (${nextControl.windowLabel}).`
                : "."}
            </p>
          </div>
          <span className="text-sm font-medium text-track-blue group-hover:underline">
            Ver resultados →
          </span>
        </Link>

        <Link
          href="/entrenos"
          className="group rounded-2xl bg-bg-surface border border-border-line p-6 hover:border-border-strong transition-colors flex flex-col justify-between gap-4"
        >
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-text-muted">
              Día a día en pista
            </span>
            <h3 className="font-display text-2xl font-extrabold uppercase text-text-primary">
              Entrenos clave
            </h3>
            <p className="text-sm text-text-secondary">
              Sensaciones y sesiones reales de cada bloque, con parciales
              guardados hasta cruzar meta en competición.
            </p>
          </div>
          <span className="text-sm font-medium text-track-blue group-hover:underline">
            Ver entrenos →
          </span>
        </Link>
      </section>
    </main>
  );
}
