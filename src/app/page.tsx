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
      {/* HERO MINIMALISTA */}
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

          {/* Acceso directo discreto visible sin scroll en móvil */}
          <div className="pt-1">
            <Link
              href="/ritmos"
              className="inline-flex items-center gap-2 rounded-full bg-bg-surface border border-border-line px-4 py-2 text-xs sm:text-sm font-medium text-text-primary hover:border-track-blue hover:text-track-blue transition-colors"
            >
              <span
                className="h-2 w-2 rounded-full bg-track-blue shrink-0"
                aria-hidden="true"
              />
              <span>¿A cuánto va la pista? Tradúcelo a tu ritmo →</span>
            </Link>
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

      {/* TARJETA PROTAGONISTA -> TRADUCTOR DE RITMOS */}
      <section aria-label="Acceso al traductor de ritmos">
        <Link
          href="/ritmos"
          className="group block rounded-2xl bg-bg-surface border border-border-line p-6 sm:p-9 hover:border-track-blue transition-colors"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-3 max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-bg-base px-3 py-1 text-xs font-medium text-track-blue">
                <span
                  className="h-2 w-2 rounded-full bg-track-blue"
                  aria-hidden="true"
                />
                Traductor de Ritmos
              </span>

              <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-[0.01em] leading-tight text-text-primary">
                ¿A qué velocidad corres tú... y a cuánto va la pista?
              </h2>

              <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
                Traduce tu ritmo a referencias cotidianas de la calle, observa
                100 metros en tiempo real y descarga tu tarjeta para Stories.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-end gap-4 shrink-0">
              <div className="rounded-xl bg-bg-base px-4 py-3 border border-border-line w-36 space-y-2">
                <div className="flex items-center justify-between font-mono text-[10px] text-text-muted">
                  <span>5</span>
                  <span>20</span>
                  <span>25 km/h</span>
                </div>
                <div className="relative h-2 rounded-full bg-bg-subtle">
                  <span className="absolute left-[35%] top-1/2 -translate-y-1/2 h-3 w-3 rounded-full bg-track-blue border border-white" />
                  <span className="absolute left-[82%] top-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full bg-[#D99B00] border border-white" />
                  <span className="absolute left-[96%] top-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full bg-text-primary border border-white" />
                </div>
              </div>

              <span className="inline-flex items-center justify-center rounded-full bg-track-blue px-5 py-2.5 text-sm font-medium text-white group-hover:opacity-90 transition-opacity">
                Abrir Ritmos →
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
