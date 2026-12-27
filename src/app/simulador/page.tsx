import type { Metadata } from "next";
import { Suspense } from "react";
import { SimulatorClient } from "@/components/SimulatorClient";

export const metadata: Metadata = {
  title: "Pista 3D Interactiva",
  description:
    "Simulador 3D interactivo de pista corta de 200 m y pista de 400 m con obstáculos para comparar su ritmo en 5K o 10K con las marcas reales de Deriman Santos Santana.",
};

export default function SimuladorPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 pt-8 sm:pt-12 pb-10 space-y-6">
      <section className="space-y-2 max-w-2xl">
        <p className="text-xs font-medium uppercase tracking-[0.08em] text-track-blue">
          Pista 3D Interactiva
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-[0.01em] leading-[0.95] text-text-primary">
          Comparen su ritmo sobre la pista
        </h1>
        <p className="text-sm sm:text-base text-text-secondary">
          Giren la cámara con el dedo, cambien la superficie de la pista y vean
          en directo la diferencia de vueltas frente a mis marcas reales.
        </p>
      </section>

      <Suspense
        fallback={
          <div className="rounded-2xl bg-bg-surface border border-border-line h-[480px] flex items-center justify-center text-sm text-text-secondary">
            Preparando pista 3D...
          </div>
        }
      >
        <SimulatorClient />
      </Suspense>
    </main>
  );
}
