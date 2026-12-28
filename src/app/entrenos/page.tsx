import type { Metadata } from "next";
import Link from "next/link";
import { EntrenosClient } from "@/components/EntrenosClient";
import { getVisibleSessions } from "@/data/entrenos";

export const metadata: Metadata = {
  title: "Entrenos",
  description:
    "Archivo de sesiones clave seleccionadas en pista y obstáculos por Deriman Santos Santana, contadas desde la experiencia de atleta.",
};

export default function EntrenosPage() {
  const sessions = getVisibleSessions();

  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 pt-8 sm:pt-12 pb-10 space-y-8 sm:space-y-10">
      {/* Cabecera editorial clara */}
      <section className="space-y-2.5 max-w-2xl">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-track-blue">
          Archivo de pista · Selección personal
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-[0.01em] leading-[0.95] text-text-primary">
          Entrenos clave
        </h1>
        <p className="text-sm sm:text-base leading-relaxed text-text-secondary">
          Esto no es un diario completo ni un calendario cerrado: aquí recopilo
          solo las sesiones clave que elijo compartir antes o después de cada
          bloque de competición, contadas desde lo que a mí me funciona en pista
          y nunca como pauta para terceros.
        </p>
      </section>

      {/* Archivo interactivo con filtros por contexto y tarjetas oscuras de telemetría */}
      <section aria-label="Archivo de sesiones clave">
        <EntrenosClient sessions={sessions} />
      </section>

      {/* Única salida lógica hacia /ritmos */}
      <section aria-label="Continuar a ritmos">
        <Link
          href="/ritmos"
          className="group rounded-2xl bg-bg-surface border border-border-line p-6 sm:p-7 hover:border-border-strong transition-colors flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div className="space-y-1">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-text-muted">
              Traductor de ritmos
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-text-primary">
              Traduce estos ritmos a tu escala
            </h2>
            <p className="text-sm text-text-secondary">
              Compara los pasos de 2:47/km, 2:59/km o 3:00/km con tu ritmo
              habitual en la recta real de 100 metros.
            </p>
          </div>
          <span className="shrink-0 inline-flex items-center justify-center rounded-full bg-track-blue px-5 py-2.5 text-xs sm:text-sm font-semibold text-white group-hover:opacity-90 transition-opacity self-start sm:self-auto">
            Traduce estos ritmos a tu escala →
          </span>
        </Link>
      </section>
    </main>
  );
}
