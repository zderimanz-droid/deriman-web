import type { Metadata } from "next";
import Link from "next/link";
import { EntrenosClient } from "@/components/EntrenosClient";
import { getPublishedEntrenos } from "@/data/entrenos";

export const metadata: Metadata = {
  title: "Entrenos",
  description:
    "Sesiones clave seleccionadas alrededor de cada competición de Deriman Santos Santana, contadas desde su experiencia en pista.",
};

export default function EntrenosPage() {
  const sessions = getPublishedEntrenos();

  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 pt-8 sm:pt-12 pb-10 space-y-8 sm:space-y-10">
      {/* Cabecera editorial clara */}
      <section className="space-y-2.5 max-w-2xl">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-track-blue">
          Selección de pista
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-[0.01em] leading-[0.95] text-text-primary">
          Entrenos
        </h1>
        <p className="text-sm sm:text-base leading-relaxed text-text-secondary">
          Aquí se publican únicamente sesiones clave seleccionadas alrededor de
          cada competición, no un diario completo. Siempre desde mi experiencia
          como atleta, nunca como pauta para nadie.
        </p>
      </section>

      {/* Archivo de sesiones o estado vacío editorial honesto */}
      <section aria-label="Sesiones clave">
        {sessions.length > 0 ? (
          <EntrenosClient sessions={sessions} />
        ) : (
          <div className="rounded-2xl bg-bg-surface border border-neutral-200 p-6 sm:p-9 space-y-4">
            <span className="inline-flex items-center rounded-full bg-bg-base border border-neutral-200 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-text-secondary">
              Archivo de sesiones clave
            </span>

            <div className="max-w-2xl space-y-2.5">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-[0.01em] text-text-primary">
                Próximas sesiones clave en preparación
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-text-secondary">
                Aquí iré compartiendo los entrenos puntuales que considere
                útiles antes o después de competir.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Única salida limpia hacia /ritmos */}
      <section aria-label="Ir al traductor de ritmos">
        <Link
          href="/ritmos"
          className="group rounded-2xl bg-bg-surface border border-neutral-200 p-6 sm:p-7 hover:border-border-strong transition-colors flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div className="space-y-1">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-text-muted">
              Traductor de ritmos
            </span>
            <p className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-text-primary">
              Mientras tanto, traduce los ritmos de pista a tu escala
            </p>
          </div>
          <span className="shrink-0 inline-flex items-center justify-center rounded-full bg-track-blue px-5 py-2.5 text-xs sm:text-sm font-semibold text-white group-hover:opacity-90 transition-opacity self-start sm:self-auto">
            Ir a Ritmos →
          </span>
        </Link>
      </section>
    </main>
  );
}
