import Image from "next/image";
import Link from "next/link";
import { InteractiveMarks } from "@/components/InteractiveMarks";
import { athleteData } from "@/lib/athlete";
import { getMarkPhotoMap, getMediaSlot } from "@/lib/media";

const MOBILE_HERO_SRC =
  "/recursos/media/1era-jornada-de-liga-2026-2026-04-liga-joma-1-255-1.webp";

const POSTER_PACE_BUTTONS = [
  { label: "6:00", href: "/ritmos?ritmo=6:00", primary: false },
  { label: "5:00", href: "/ritmos?ritmo=5:00", primary: false },
  { label: "4:15", href: "/ritmos?ritmo=4:15", primary: false },
  { label: "Otro →", href: "/ritmos", primary: true },
] as const;

export default function HomePage() {
  const { profile, raceResults, upcomingControls } = athleteData;
  const featuredMarks = raceResults.filter((item) => item.featuredOnHome);
  const nextControl = upcomingControls[0];
  const desktopHeroPhoto = getMediaSlot("hero");
  const markPhotos = getMarkPhotoMap();

  return (
    <main>
      {/* PÓSTER EDITORIAL A PANTALLA COMPLETA (ABOVE THE FOLD) */}
      <section
        aria-label="Portada editorial"
        className="relative w-full h-[calc(100svh-64px-env(safe-area-inset-bottom))] min-h-[480px] md:h-[85svh] md:min-h-[620px] overflow-hidden bg-neutral-950"
      >
        {/* Foto vertical a sangre en móvil (< md) */}
        <Image
          src={MOBILE_HERO_SRC}
          alt="Deriman Santos saliendo de la ría en competición de obstáculos"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-center md:hidden"
        />

        {/* Foto horizontal asignada al slot hero en escritorio (md+) */}
        <Image
          src={desktopHeroPhoto?.publicPath ?? MOBILE_HERO_SRC}
          alt={
            desktopHeroPhoto?.alt ??
            "Deriman Santos compitiendo en 3000 metros obstáculos"
          }
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          style={
            desktopHeroPhoto
              ? { objectPosition: desktopHeroPhoto.focalPoint }
              : undefined
          }
          className="hidden md:block object-cover"
        />

        {/* Degradado oscuro progresivo sobre la mitad inferior */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[66%] bg-gradient-to-t from-black/90 via-black/55 to-transparent"
          aria-hidden="true"
        />

        {/* Consola de ritmo simétrica anclada en la zona del pulgar */}
        <div className="absolute inset-x-0 bottom-0 z-10 px-4 sm:px-6 pb-3.5 sm:pb-7">
          <div className="mx-auto max-w-5xl">
            <div className="max-w-lg space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/90">
                DERIMAN SANTOS · OBSTÁCULOS Y FONDO
              </p>

              <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold uppercase tracking-[0.01em] leading-[0.94] text-white">
                ¿A qué velocidad se corre en pista?
              </h1>

              <p className="text-xs sm:text-sm text-white/80">
                Elige tu ritmo (min/km) para verlo en escala real:
              </p>

              {/* Barra simétrica de 1 sola fila y 4 columnas iguales */}
              <div className="grid grid-cols-4 gap-2 pt-0.5">
                {POSTER_PACE_BUTTONS.map((btn) => (
                  <Link
                    key={btn.label}
                    href={btn.href}
                    className={`flex items-center justify-center rounded-xl py-3 px-2 text-xs sm:text-sm whitespace-nowrap transition-colors ${
                      btn.primary
                        ? "bg-white text-neutral-950 font-medium hover:bg-white/90"
                        : "bg-white/15 backdrop-blur-md text-white border border-white/25 font-mono font-semibold hover:bg-white/25"
                    }`}
                  >
                    {btn.label}
                  </Link>
                ))}
              </div>

              <div className="pt-0.5 text-center md:text-left">
                <a
                  href="#trayectoria"
                  className="inline-flex items-center gap-1 text-xs font-medium text-white/85 hover:text-white transition-colors"
                >
                  Marcas y trayectoria ↓
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BLOQUE EDITORIAL CLARO BAJO EL PLIEGUE */}
      <div
        id="trayectoria"
        className="mx-auto max-w-5xl px-4 sm:px-6 pt-12 sm:pt-16 pb-10 space-y-12 sm:space-y-14 scroll-mt-16"
      >
        {/* Introducción breve y cercana de 2 líneas */}
        <section aria-label="Presentación" className="max-w-2xl space-y-2">
          <p className="text-xs font-medium uppercase tracking-[0.08em] text-track-blue">
            {profile.primaryEvent} · {profile.category} · {profile.club}
          </p>
          <p className="text-base sm:text-lg leading-relaxed text-text-secondary">
            Soy Deriman Santos, atleta canario de obstáculos entrenando en
            Valencia. Aquí reúno mis marcas oficiales, competiciones y lo que
            significan estos ritmos llevados a la calle.
          </p>
        </section>

        {/* Módulo compacto de marcas en pestañas */}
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

        {/* Única salida final hacia /resultados */}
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
      </div>
    </main>
  );
}
