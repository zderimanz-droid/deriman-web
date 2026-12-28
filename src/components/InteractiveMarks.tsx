"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  formatPacePerKm,
  formatSpeedKmh,
  formatSplitSeconds,
  getSimulatorModeForResult,
} from "@/lib/athlete";
import type { RaceResult } from "@/types/athlete";
import type { MediaItem } from "@/types/media";

interface InteractiveMarksProps {
  marks: RaceResult[];
  markPhotos?: Record<string, MediaItem>;
}

export function InteractiveMarks({
  marks,
  markPhotos = {},
}: InteractiveMarksProps) {
  const [expandedId, setExpandedId] = useState<string | null>(
    marks[0]?.id ?? null,
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {marks.map((mark) => {
        const isOpen = expandedId === mark.id;
        const isMmp = mark.highlights.includes("MMP");
        const timeSeconds = mark.timeSeconds ?? 0;
        const distanceMeters = mark.distanceMeters ?? 3000;
        const lapLength = mark.environment === "short-track" ? 200 : 400;

        const pace = formatPacePerKm(timeSeconds, distanceMeters);
        const speedKmh = formatSpeedKmh(timeSeconds, distanceMeters);
        const split100 = formatSplitSeconds(
          timeSeconds / (distanceMeters / 100),
        );
        const splitLap = formatSplitSeconds(
          timeSeconds / (distanceMeters / lapLength),
        );
        const mode = getSimulatorModeForResult(mark.id);
        const photo = markPhotos[mark.id];

        return (
          <div
            key={mark.id}
            className={`rounded-2xl bg-bg-surface border transition-colors ${
              isOpen
                ? "border-border-strong"
                : "border-border-line hover:border-border-strong"
            }`}
          >
            <button
              type="button"
              onClick={() => setExpandedId(isOpen ? null : mark.id)}
              aria-expanded={isOpen}
              className="w-full text-left p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-track-blue rounded-2xl"
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="text-xs font-medium uppercase tracking-[0.08em] text-text-secondary">
                  {mark.event}
                </span>
                {isMmp ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-chrono-yellow text-text-primary font-mono text-[11px] font-semibold tracking-[0.08em]">
                    MMP
                  </span>
                ) : mark.highlights[0] ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-bg-subtle text-text-secondary text-[11px] font-medium">
                    {mark.highlights[0]}
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-bg-subtle text-text-secondary font-mono text-[11px]">
                    {lapLength} m
                  </span>
                )}
              </div>

              <div className="flex items-baseline justify-between gap-3">
                <span className="font-display text-5xl sm:text-6xl font-extrabold leading-none tracking-tight text-text-primary">
                  {mark.timeDisplay}
                </span>
                <span className="font-mono text-sm font-medium text-text-secondary">
                  {pace}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between text-xs text-text-muted">
                <span>
                  {mark.venue && mark.dateDisplay
                    ? `${mark.dateDisplay} · ${mark.venue}`
                    : mark.environment === "short-track"
                      ? "Pista cubierta de 200 m"
                      : "Pista exterior de 400 m"}
                </span>
                <span className="font-medium text-track-blue">
                  {isOpen ? "Ocultar" : "Ver paso"}
                </span>
              </div>
            </button>

            <div
              className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <div className="px-6 pb-6 pt-1 space-y-4">
                  <div className="h-px bg-border-line" />

                  {photo ? (
                    <div className="space-y-1.5">
                      <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-border-line bg-bg-base">
                        <Image
                          src={photo.publicPath}
                          alt={photo.alt}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          style={{ objectPosition: photo.focalPoint }}
                          className="object-cover"
                        />
                      </div>
                      {photo.caption ? (
                        <p className="text-[11px] text-text-muted">
                          {photo.caption}
                        </p>
                      ) : null}
                    </div>
                  ) : null}

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-bg-base p-3">
                      <span className="block text-[11px] text-text-muted">
                        Ritmo medio
                      </span>
                      <span className="font-mono text-sm font-semibold text-text-primary">
                        {pace}
                      </span>
                    </div>

                    <div className="rounded-xl bg-bg-base p-3">
                      <span className="block text-[11px] text-text-muted">
                        Velocidad media
                      </span>
                      <span className="font-mono text-sm font-semibold text-text-primary">
                        {speedKmh}
                      </span>
                    </div>

                    <div className="rounded-xl bg-bg-base p-3">
                      <span className="block text-[11px] text-text-muted">
                        Cada 100 m
                      </span>
                      <span className="font-mono text-sm font-semibold text-text-primary">
                        {split100}
                      </span>
                    </div>

                    <div className="rounded-xl bg-bg-base p-3">
                      <span className="block text-[11px] text-text-muted">
                        Cada vuelta ({lapLength} m)
                      </span>
                      <span className="font-mono text-sm font-semibold text-text-primary">
                        {splitLap}
                      </span>
                    </div>
                  </div>

                  {typeof mark.improvementSeconds === "number" &&
                  mark.previousMarkDisplay ? (
                    <p className="text-xs text-text-secondary">
                      Mejora de{" "}
                      <span className="font-mono font-semibold text-text-primary">
                        {mark.improvementSeconds.toFixed(2).replace(".", ",")} s
                      </span>{" "}
                      sobre {mark.previousMarkDisplay}.
                    </p>
                  ) : null}

                  <Link
                    href={`/simulador?prueba=${mode}`}
                    className="inline-flex w-full items-center justify-center rounded-xl bg-bg-base border border-border-line px-4 py-2.5 text-xs font-semibold text-text-primary hover:border-track-blue hover:text-track-blue transition-colors"
                  >
                    Ver esta prueba en la Pista 3D →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
