import type { Metadata } from "next";
import Link from "next/link";
import { EditorialGallery } from "@/components/EditorialGallery";
import {
  athleteData,
  formatPacePerKm,
  getRitmosQuerySlugForResult,
} from "@/lib/athlete";
import { getResultsGalleryPhotos } from "@/lib/media";
import type { RaceResult } from "@/types/athlete";

export const metadata: Metadata = {
  title: "Resultados",
  description:
    "Hoja oficial de marcas verificadas, campeonatos y próximos controles de Deriman Santos Santana (3000 m obstáculos · Sub-23).",
};

function getPaceLabel(result: RaceResult): string {
  if (result.timeSeconds && result.distanceMeters) {
    return formatPacePerKm(result.timeSeconds, result.distanceMeters);
  }
  return "—";
}

function getDateLabel(result: RaceResult): string {
  if (result.dateDisplay) return result.dateDisplay;
  if (result.year) return String(result.year);
  return "—";
}

function getVenueLabel(result: RaceResult): string {
  if (result.venue && result.city) return `${result.venue}, ${result.city}`;
  if (result.venue) return result.venue;
  if (result.city) return result.city;
  return "—";
}

export default function ResultadosPage() {
  const { profile, raceResults, upcomingControls } = athleteData;
  const galleryPhotos = getResultsGalleryPhotos();

  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 pt-8 sm:pt-12 pb-10 space-y-10">
      <section className="space-y-2 max-w-2xl">
        <p className="text-xs font-medium uppercase tracking-[0.08em] text-track-blue">
          Competición oficial
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-[0.01em] leading-[0.95] text-text-primary">
          Marcas y resultados
        </h1>
        <p className="text-sm sm:text-base text-text-secondary">
          Registro oficial de mis mejores marcas personales, campeonatos y
          próximos controles con el {profile.club}.
        </p>
      </section>

      {/* HOJA OFICIAL DE MARCAS */}
      <section aria-label="Tabla oficial de resultados">
        <div className="rounded-2xl bg-bg-surface border border-border-line overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border-line bg-bg-base text-[11px] font-medium uppercase tracking-[0.08em] text-text-muted">
                  <th scope="col" className="py-3.5 px-5">
                    Prueba / Campeonato
                  </th>
                  <th scope="col" className="py-3.5 px-4">
                    Marca / Puesto
                  </th>
                  <th scope="col" className="py-3.5 px-4">
                    Ritmo
                  </th>
                  <th scope="col" className="py-3.5 px-4">
                    Fecha
                  </th>
                  <th scope="col" className="py-3.5 px-4">
                    Sede y detalle
                  </th>
                  <th scope="col" className="py-3.5 px-5 text-right">
                    Ritmos
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-line text-sm">
                {raceResults.map((result) => {
                  const isMmp = result.highlights.includes("MMP");
                  const details = [
                    getVenueLabel(result) !== "—" ? getVenueLabel(result) : null,
                    ...result.highlights.filter((h) => h !== "MMP"),
                  ].filter(Boolean);

                  return (
                    <tr
                      key={result.id}
                      className="hover:bg-bg-base/60 transition-colors"
                    >
                      <td className="py-4 px-5 font-medium text-text-primary">
                        {result.event}
                      </td>
                      <td className="py-4 px-4 font-mono">
                        <span className="font-semibold text-text-primary">
                          {result.timeDisplay ?? result.position ?? "—"}
                        </span>
                        {isMmp ? (
                          <span className="ml-2 inline-flex items-center rounded-full bg-chrono-yellow px-2 py-0.5 text-[10px] font-semibold text-text-primary">
                            MMP
                          </span>
                        ) : null}
                      </td>
                      <td className="py-4 px-4 font-mono text-text-secondary">
                        {getPaceLabel(result)}
                      </td>
                      <td className="py-4 px-4 font-mono text-xs text-text-muted">
                        {getDateLabel(result)}
                      </td>
                      <td className="py-4 px-4 text-xs text-text-secondary">
                        {details.length > 0 ? details.join(" · ") : "Marca oficial"}
                      </td>
                      <td className="py-4 px-5 text-right">
                        {result.featuredOnHome ? (
                          <Link
                            href={`/ritmos?prueba=${getRitmosQuerySlugForResult(result.id)}`}
                            className="text-xs font-medium text-track-blue hover:underline"
                          >
                            Ver ritmo →
                          </Link>
                        ) : (
                          <span className="text-xs text-text-muted">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* PRÓXIMOS CONTROLES */}
      <section aria-label="Próximos controles" className="space-y-4">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-text-primary">
          Próximos controles
        </h2>

        <div className="space-y-3">
          {upcomingControls.map((control) => (
            <div
              key={control.id}
              className="rounded-2xl bg-bg-surface border border-border-line p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
                  <span className="font-mono font-medium text-text-primary">
                    {control.windowLabel}
                  </span>
                  <span>·</span>
                  <span>{control.city}</span>
                </div>
                <p className="text-base font-semibold text-text-primary">
                  {control.title}
                </p>
                {control.notes ? (
                  <p className="text-sm text-text-secondary">{control.notes}</p>
                ) : null}
              </div>

              <span className="self-start sm:self-auto rounded-full bg-bg-subtle border border-border-line px-3.5 py-1.5 text-xs font-medium text-text-secondary">
                {control.status}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* TIRA EDITORIAL EN PISTA (solo si hay fotos analizadas) */}
      <EditorialGallery photos={galleryPhotos} />

      {/* BLOQUE DISCRETO Y PLEGABLE «SOBRE EL PROYECTO» */}
      <section aria-label="Sobre el proyecto" className="pt-2">
        <details className="group rounded-2xl bg-bg-surface border border-border-line px-5 py-4">
          <summary className="cursor-pointer list-none flex items-center justify-between gap-4 text-sm font-medium text-text-secondary hover:text-text-primary">
            <span>Sobre el proyecto</span>
            <span className="text-xs text-text-muted group-open:rotate-180 transition-transform">
              ↓
            </span>
          </summary>
          <p className="mt-3 pt-3 border-t border-border-line text-sm leading-relaxed text-text-secondary">
            Esta web y el traductor de ritmos los diseño y programo yo mismo
            mientras estudio Ingeniería Informática, compaginando el código con
            los entrenamientos diarios en Valencia.
          </p>
        </details>
      </section>
    </main>
  );
}
