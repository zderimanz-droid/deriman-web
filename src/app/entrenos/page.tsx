import type { Metadata } from "next";
import Link from "next/link";
import { athleteData } from "@/lib/athlete";

export const metadata: Metadata = {
  title: "Entrenos",
  description:
    "Sesiones clave en pista y aprendizajes del día a día de Deriman Santos Santana, manteniendo guardados los parciales antes de competir.",
};

export default function EntrenosPage() {
  const { starWorkouts } = athleteData;

  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 pt-8 sm:pt-12 pb-10 space-y-10">
      <section className="space-y-2 max-w-2xl">
        <p className="text-xs font-medium uppercase tracking-[0.08em] text-track-blue">
          Día a día en pista
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-[0.01em] leading-[0.95] text-text-primary">
          Entrenos clave
        </h1>
        <p className="text-sm sm:text-base leading-relaxed text-text-secondary">
          Aquí les iré compartiendo sesiones importantes de cada bloque para que
          vean cómo preparo el fondo y los obstáculos. Lo cuento siempre desde
          lo que a mí me funciona en pista, nunca como pauta para nadie.
        </p>
      </section>

      {/* CONTENEDOR PREPARADO PARA SESIONES DE ENTRENAMIENTO */}
      <section aria-label="Listado de entrenamientos clave">
        {starWorkouts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {starWorkouts.map((workout) => (
              <article
                key={workout.id}
                className="rounded-2xl bg-bg-surface border border-border-line p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-text-muted">
                  <span className="font-mono">{workout.date}</span>
                  <span className="rounded-full bg-bg-base px-2.5 py-0.5 font-medium text-text-secondary">
                    {workout.visibility === "locked"
                      ? "Parciales reservados"
                      : "Sesión publicada"}
                  </span>
                </div>

                <h2 className="font-display text-2xl font-extrabold uppercase text-text-primary">
                  {workout.title}
                </h2>

                <p className="text-sm leading-relaxed text-text-secondary">
                  {workout.popularMetrics.plainLanguageSummary}
                </p>

                {workout.visibility === "public" &&
                workout.splitsDisplay &&
                workout.splitsDisplay.length > 0 ? (
                  <div className="pt-3 border-t border-border-line font-mono text-xs text-text-primary">
                    {workout.splitsDisplay.join(" · ")}
                  </div>
                ) : (
                  <div className="pt-3 border-t border-border-line text-xs text-text-muted">
                    Los parciales de esta sesión se abren tras cruzar meta en
                    competición.
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-bg-surface border border-border-line p-7 sm:p-9 space-y-6">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center rounded-full bg-bg-base px-3 py-1 text-xs font-medium text-text-secondary">
                Bloque de temporada en marcha
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-text-primary">
                Próximas sesiones clave en camino
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-text-secondary">
                A medida que avance cada bloque de pista irán apareciendo aquí
                los entrenamientos más representativos con su ritmo explicado de
                forma sencilla. Antes de competir, los parciales exactos se
                mantienen bloqueados hasta cruzar meta.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="rounded-xl bg-bg-base p-4 space-y-1">
                <p className="text-xs font-semibold text-text-primary">
                  Parciales reservados antes de competir
                </p>
                <p className="text-xs leading-relaxed text-text-secondary">
                  Las sesiones cercanas a un control o campeonato solo muestran
                  sus tiempos exactos una vez terminada la carrera.
                </p>
              </div>
              <div className="rounded-xl bg-bg-base p-4 space-y-1">
                <p className="text-xs font-semibold text-text-primary">
                  Sensaciones reales, sin pautas
                </p>
                <p className="text-xs leading-relaxed text-text-secondary">
                  Cada ficha explica cómo se siente el esfuerzo a ritmo de
                  pista, sin recetas ni planes de entrenamiento.
                </p>
              </div>
            </div>

            <div className="pt-1">
              <Link
                href="/simulador"
                className="inline-flex items-center justify-center rounded-full bg-track-blue px-5 py-2.5 text-sm font-medium text-white hover:opacity-90 transition-opacity"
              >
                Mientras tanto, prueben la Pista 3D →
              </Link>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
