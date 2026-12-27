import Link from "next/link";
import { InteractiveMarks } from "@/components/InteractiveMarks";
import { athleteData } from "@/lib/athlete";

export default function HomePage() {
  const { profile, raceResults, upcomingControls } = athleteData;
  const featuredMarks = raceResults.filter((item) => item.featuredOnHome);
  const nextControl = upcomingControls[0];

  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 pt-10 sm:pt-16 pb-10 space-y-12 sm:space-y-16">
      {/* HERO MINIMALISTA */}
      <section className="space-y-5 max-w-3xl">
        <p className="text-xs sm:text-sm font-medium text-text-secondary tracking-[0.02em]">
          {profile.primaryEvent} · {profile.category} · Gran Canaria /{" "}
          {profile.trainingBase} · {profile.club}
        </p>

        <h1 className="font-display text-6xl sm:text-7xl md:text-8xl font-extrabold uppercase tracking-[-0.01em] leading-[0.88] text-text-primary">
          DERIMAN SANTOS
        </h1>

        <p className="text-base sm:text-lg leading-relaxed text-text-secondary max-w-xl">
          Atleta canario de obstáculos entrenando en Valencia. Aquí les comparto
          mis marcas oficiales y cómo se sienten estos ritmos sobre la pista.
        </p>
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
                Elijan pista de 200 m o 400 m y comparen su ritmo con mis marcas
              </h2>

              <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
                Metan su tiempo en 5K o 10K, cambien entre pista cubierta con
                peralte o 400 m con obstáculos y guarden su comparativa para
                Stories.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-end gap-4 shrink-0">
              {/* Esquema minimalista de óvalo de pista */}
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
              Toquen cualquier marca para ver su ritmo por vuelta y velocidad real.
            </p>
          </div>
        </div>

        <InteractiveMarks marks={featuredMarks} />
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
