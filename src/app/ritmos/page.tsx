import type { Metadata } from "next";
import { Suspense } from "react";
import { RitmosClient } from "@/components/RitmosClient";

export const metadata: Metadata = {
  title: "Ritmos",
  description:
    "Traduce tu ritmo habitual de carrera a referencias reales de la calle (km/h, bici urbana, patinete) y compáralo en tiempo real con la pista de atletismo.",
};

export default function RitmosPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 pt-8 sm:pt-12 pb-10 space-y-6">
      <section className="space-y-2 max-w-2xl">
        <p className="text-xs font-medium uppercase tracking-[0.08em] text-track-blue">
          Traductor de ritmos
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-[0.01em] leading-[0.95] text-text-primary">
          ¿A qué velocidad corres tú... y a cuánto va la pista?
        </h1>
        <p className="text-sm sm:text-base text-text-secondary">
          Traduce tu ritmo habitual a referencias reales de la calle y compáralo
          con la pista.
        </p>
      </section>

      <Suspense
        fallback={
          <div className="rounded-2xl bg-bg-surface border border-border-line h-[320px] flex items-center justify-center text-sm text-text-secondary">
            Cargando traductor de ritmos...
          </div>
        }
      >
        <RitmosClient />
      </Suspense>
    </main>
  );
}
