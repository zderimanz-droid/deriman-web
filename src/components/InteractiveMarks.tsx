"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  formatDecimalEs,
  formatPacePerKm,
  formatSpeedKmh,
  formatSplitSeconds,
  getRitmosQuerySlugForResult,
} from "@/lib/athlete";
import type { RaceResult } from "@/types/athlete";
import type { MediaItem } from "@/types/media";

interface InteractiveMarksProps {
  marks: RaceResult[];
  markPhotos?: Record<string, MediaItem>;
}

function getTabLabel(mark: RaceResult): string {
  if (mark.id === "3000m-pc-anoeta-2026-12-26") {
    return `3.000 PC · ${mark.timeDisplay}`;
  }
  if (mark.id === "3000m-obstaculos-pb") {
    return `3.000 Obs · ${mark.timeDisplay}`;
  }
  if (mark.id === "5000m-pb") {
    return `5.000 · ${mark.timeDisplay}`;
  }
  return `${mark.event} · ${mark.timeDisplay ?? ""}`;
}

function getTelemetryPill(mark: RaceResult, lapLength: number): string {
  const distanceMeters = mark.distanceMeters ?? 3000;
  const laps = distanceMeters / lapLength;
  const lapsLabel = Number.isInteger(laps)
    ? `${laps} vueltas`
    : `${formatDecimalEs(laps, 1)} vueltas`;

  if (mark.id === "3000m-obstaculos-pb") {
    return `400 m · 28 vallas · 7 rías`;
  }
  if (mark.environment === "short-track") {
    return `200 m PC · ${lapsLabel}`;
  }
  return `400 m AL · ${lapsLabel}`;
}

export function InteractiveMarks({
  marks,
  markPhotos = {},
}: InteractiveMarksProps) {
  const [selectedId, setSelectedId] = useState<string>(marks[0]?.id ?? "");

  const activeMark =
    marks.find((item) => item.id === selectedId) ?? marks[0] ?? null;

  if (!activeMark) return null;

  const isMmp = activeMark.highlights.includes("MMP");
  const timeSeconds = activeMark.timeSeconds ?? 0;
  const distanceMeters = activeMark.distanceMeters ?? 3000;
  const lapLength = activeMark.environment === "short-track" ? 200 : 400;

  const pace = formatPacePerKm(timeSeconds, distanceMeters);
  const speedKmh = formatSpeedKmh(timeSeconds, distanceMeters);
  const split100 = formatSplitSeconds(timeSeconds / (distanceMeters / 100));
  const splitLap = formatSplitSeconds(
    timeSeconds / (distanceMeters / lapLength),
  );
  const querySlug = getRitmosQuerySlugForResult(activeMark.id);
  const photo = markPhotos[activeMark.id];
  const telemetryPill = getTelemetryPill(activeMark, lapLength);

  return (
    <div className="rounded-2xl bg-bg-surface border border-border-line overflow-hidden">
      {/* Cabecera de pestañas + píldora técnica */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 p-3 sm:p-4 border-b border-border-line bg-bg-base/70">
        <div
          role="tablist"
          aria-label="Selector de marcas oficiales"
          className="flex flex-wrap gap-1.5"
        >
          {marks.map((mark) => {
            const isSelected = mark.id === activeMark.id;
            return (
              <button
                key={mark.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedId(mark.id)}
                className={`rounded-full px-3.5 py-2 font-mono tabular-nums text-xs font-semibold transition-colors ${
                  isSelected
                    ? "bg-[#070B14] text-white"
                    : "bg-bg-surface text-text-secondary border border-border-line hover:text-text-primary hover:border-border-strong"
                }`}
              >
                {getTabLabel(mark)}
              </button>
            );
          })}
        </div>

        <span className="inline-flex items-center gap-2 self-start sm:self-auto rounded-full bg-[#070B14] px-3 py-1 font-mono tabular-nums text-[11px] font-medium uppercase tracking-[0.06em] text-white/85">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: isMmp ? "#F59E0B" : "#38BDF8" }}
          />
          {telemetryPill}
        </span>
      </div>

      {/* Contenido de la marca activa */}
      <div
        role="tabpanel"
        className={`p-5 sm:p-7 ${
          photo
            ? "grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
            : "space-y-6"
        }`}
      >
        <div className={photo ? "md:col-span-7 space-y-5" : "space-y-5"}>
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-text-muted">
                {activeMark.event}
              </span>
              {isMmp ? (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-chrono-yellow text-text-primary font-mono tabular-nums text-[11px] font-semibold tracking-[0.08em]">
                  MMP
                </span>
              ) : activeMark.highlights[0] ? (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-bg-subtle text-text-secondary text-[11px] font-medium">
                  {activeMark.highlights[0]}
                </span>
              ) : null}
            </div>

            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="font-display text-6xl sm:text-7xl font-extrabold leading-none tracking-tight text-text-primary">
                {activeMark.timeDisplay}
              </span>
              <span className="font-mono tabular-nums text-base font-semibold text-track-blue">
                {pace} · {speedKmh}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-text-secondary">
              {activeMark.venue && activeMark.dateDisplay
                ? `${activeMark.dateDisplay} · ${activeMark.venue}`
                : activeMark.environment === "short-track"
                  ? "Pista cubierta de 200 m"
                  : "Pista exterior de 400 m"}
              {typeof activeMark.improvementSeconds === "number" &&
              activeMark.previousMarkDisplay
                ? ` · Mejora de ${activeMark.improvementSeconds.toFixed(2).replace(".", ",")} s sobre ${activeMark.previousMarkDisplay}`
                : activeMark.highlights.length > 1
                  ? ` · ${activeMark.highlights[1]}`
                  : ""}
            </p>
          </div>

          {/* Ficha oficial de parciales con divisores finos */}
          <div className="rounded-xl border border-border-line bg-bg-base/75 overflow-hidden">
            <div className="flex items-center justify-between px-3.5 py-2 border-b border-border-line bg-bg-surface/70">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-text-muted">
                Desglose técnico oficial
              </span>
              <span className="font-mono tabular-nums text-[10px] text-text-muted">
                {distanceMeters.toLocaleString("es-ES")} m
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 divide-x divide-border-line">
              <div className="p-3 sm:p-3.5">
                <span className="block font-mono text-[10px] uppercase tracking-[0.06em] text-text-muted">
                  Ritmo / km
                </span>
                <span className="mt-0.5 block font-mono tabular-nums text-sm font-semibold text-text-primary">
                  {pace}
                </span>
              </div>
              <div className="p-3 sm:p-3.5">
                <span className="block font-mono text-[10px] uppercase tracking-[0.06em] text-text-muted">
                  Velocidad
                </span>
                <span className="mt-0.5 block font-mono tabular-nums text-sm font-semibold text-text-primary">
                  {speedKmh}
                </span>
              </div>
              <div className="p-3 sm:p-3.5">
                <span className="block font-mono text-[10px] uppercase tracking-[0.06em] text-text-muted">
                  Paso 100 m
                </span>
                <span className="mt-0.5 block font-mono tabular-nums text-sm font-semibold text-text-primary">
                  {split100}
                </span>
              </div>
              <div className="p-3 sm:p-3.5">
                <span className="block font-mono text-[10px] uppercase tracking-[0.06em] text-text-muted">
                  Vuelta {lapLength} m
                </span>
                <span className="mt-0.5 block font-mono tabular-nums text-sm font-semibold text-text-primary">
                  {splitLap}
                </span>
              </div>
            </div>
          </div>

          <Link
            href={`/ritmos?prueba=${querySlug}`}
            className="inline-flex items-center justify-center rounded-full bg-track-blue px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:opacity-90 transition-opacity"
          >
            Comparar esta prueba con tu ritmo →
          </Link>
        </div>

        {photo ? (
          <div className="md:col-span-5 space-y-1.5">
            <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden border border-border-line bg-bg-base">
              <Image
                src={photo.publicPath}
                alt={photo.alt}
                fill
                sizes="(max-width: 768px) 100vw, 40vw"
                style={{ objectPosition: photo.focalPoint }}
                className="object-cover"
              />
            </div>
            {photo.caption ? (
              <p className="text-[11px] text-text-muted">{photo.caption}</p>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
