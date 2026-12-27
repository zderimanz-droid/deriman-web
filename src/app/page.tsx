import Link from "next/link";
import { athleteData, formatPacePerKm } from "@/lib/athlete";
import type { RaceResult } from "@/types/athlete";

const TRACK_SURFACE_PRESETS = [
  { name: "Azul Anoeta", hex: "#1E5EFF" },
  { name: "Tartán Rojo Clásico", hex: "#9E3A2B" },
  { name: "Azul Olímpico", hex: "#1D6FA5" },
  { name: "Grafito Técnico", hex: "#2B303A" },
] as const;

function getResultPace(result: RaceResult): string {
  if (result.timeSeconds && result.distanceMeters) {
    return formatPacePerKm(result.timeSeconds, result.distanceMeters);
  }
  return "—";
}

function getResultDateLabel(result: RaceResult): string {
  if (result.dateDisplay) return result.dateDisplay;
  if (result.year) return String(result.year);
  return "—";
}

function getResultVenueLabel(result: RaceResult): string {
  if (result.venue && result.city) return `${result.venue}, ${result.city}`;
  if (result.venue) return result.venue;
  if (result.city) return result.city;
  return "—";
}

export default function HomePage() {
  const { profile, raceResults, upcomingControls, starWorkouts } = athleteData;

  const featuredMarks = raceResults.filter((item) => item.featuredOnHome);
  const shortTrackMark = raceResults.find(
    (item) => item.id === "3000m-pc-anoeta-2026-12-26",
  );
  const steepleMark = raceResults.find(
    (item) => item.id === "3000m-obstaculos-pb",
  );
  const fiveKMark = raceResults.find((item) => item.id === "5000m-pb");

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 pb-20">
      {/* HERO */}
      <section className="pt-8 sm:pt-12 pb-12 border-b border-border-line">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-8 space-y-6">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">
              <span className="inline-flex items-center gap-2 text-text-primary">
                <span
                  className="inline-block h-1.5 w-1.5 bg-track-blue"
                  aria-hidden="true"
                />
                {profile.primaryEvent} · {profile.category}
              </span>
              <span className="text-border-strong" aria-hidden="true">
                /
              </span>
              <span>
                Gran Canaria → {profile.trainingBase} · {profile.club}
              </span>
            </div>

            <h1 className="font-display text-5xl sm:text-7xl font-extrabold uppercase tracking-[0.01em] leading-[0.94] text-text-primary">
              {profile.fullName}
            </h1>

            <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-text-secondary">
              {profile.officialDistinction}. Natural de {profile.hometown},
              residente y entrenando en {profile.trainingBase}, compaginando la
              pista con el grado en {profile.studies}.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="#simulador"
                className="inline-flex items-center justify-center px-4 py-2.5 bg-track-blue text-white font-mono text-xs uppercase tracking-[0.12em] hover:opacity-90 transition-opacity"
              >
                Simulador 3D Multi-Pista
              </Link>
              <Link
                href="#resultados"
                className="inline-flex items-center justify-center px-4 py-2.5 border border-border-line bg-bg-surface text-text-primary font-mono text-xs uppercase tracking-[0.12em] hover:border-border-strong transition-colors"
              >
                Hoja de resultados
              </Link>
              <Link
                href="/marcas"
                className="inline-flex items-center justify-center px-3 py-2.5 font-mono text-xs uppercase tracking-[0.12em] text-text-muted hover:text-text-primary transition-colors"
              >
                Media Kit →
              </Link>
            </div>
          </div>

          {/* Marco editorial limpio para foto real desde public/recursos/ */}
          <div className="lg:col-span-4">
            <div className="relative aspect-[4/5] w-full max-w-sm lg:max-w-none border border-border-line bg-bg-surface flex flex-col justify-between p-4">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-text-muted">
                <span>ARCHIVO FOTOGRÁFICO</span>
                <span>01 / REAL</span>
              </div>

              <div className="my-auto py-8 flex flex-col items-center text-center gap-2 border-y border-dashed border-border-line">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-secondary">
                  public/recursos/
                </span>
                <p className="max-w-[22ch] text-xs leading-relaxed text-text-muted">
                  Espacio reservado para fotografía real en pista. Sin avatares
                  ni ilustraciones generadas.
                </p>
              </div>

              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-text-muted">
                <span>{profile.club}</span>
                <span>4:5</span>
              </div>
            </div>
          </div>
        </div>

        {/* Barra de cronometraje con las 3 marcas oficiales y ritmo por km */}
        <div
          aria-label="Barra de cronometraje oficial"
          className="mt-10 border border-border-line bg-bg-surface"
        >
          <div className="flex items-center justify-between px-4 py-2 border-b border-border-line bg-bg-base">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">
              CRONOMETRAJE OFICIAL · MARCAS PERSONALES
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-text-muted">
              RITMO CALCULADO MIN/KM
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border-line">
            {featuredMarks.map((mark) => {
              const isMmpHighlight = mark.highlights.includes("MMP");
              const pace = getResultPace(mark);

              return (
                <div key={mark.id} className="p-5 flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs uppercase tracking-[0.12em] text-text-secondary">
                      {mark.event}
                    </span>
                    {isMmpHighlight ? (
                      <span className="px-1.5 py-0.5 border border-chrono-yellow text-chrono-yellow font-mono text-[10px] uppercase tracking-[0.14em]">
                        MMP
                      </span>
                    ) : mark.highlights[0] ? (
                      <span className="px-1.5 py-0.5 border border-border-line text-text-muted font-mono text-[10px] uppercase tracking-[0.1em]">
                        {mark.highlights[0]}
                      </span>
                    ) : (
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-text-muted">
                        PB
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline justify-between gap-4">
                    <span
                      className={`font-display text-5xl sm:text-6xl font-extrabold leading-none tracking-tight ${
                        isMmpHighlight
                          ? "text-chrono-yellow"
                          : "text-text-primary"
                      }`}
                    >
                      {mark.timeDisplay}
                    </span>
                    <div className="text-right">
                      <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-text-muted">
                        Ritmo medio
                      </span>
                      <span className="font-mono text-base font-semibold text-text-primary">
                        {pace}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-border-line flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-text-muted">
                    <span>
                      {mark.venue
                        ? `${mark.dateDisplay} · ${mark.venue}`
                        : mark.highlights.length > 1
                          ? mark.highlights[1]
                          : "Pista al aire libre"}
                    </span>
                    {typeof mark.improvementSeconds === "number" &&
                    mark.previousMarkDisplay ? (
                      <span className="text-chrono-yellow">
                        {mark.improvementSeconds.toFixed(2)} s sobre{" "}
                        {mark.previousMarkDisplay}
                      </span>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECCIÓN #simulador */}
      <section id="simulador" className="py-14 border-b border-border-line">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-6">
          <div className="space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-track-blue">
              01 / SIMULADOR 3D MULTI-PISTA
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-[0.02em] text-text-primary">
              Comparen su ritmo en 200 m cubierta o 400 m aire libre
            </h2>
          </div>
          <span className="self-start sm:self-auto px-2.5 py-1 border border-border-line bg-bg-surface font-mono text-[11px] uppercase tracking-[0.12em] text-text-muted">
            MÓDULO THREE.JS · SIGUIENTE FASE
          </span>
        </div>

        <p className="max-w-3xl text-sm sm:text-base leading-relaxed text-text-secondary mb-6">
          En este módulo podrán introducir su marca de 5K o 10K y compararla con
          mis tiempos reales mediante la fórmula de Peter Riegel. El motor
          paramétrico les permitirá cambiar entre pista corta de 200 m cubierta
          con peralte y pista de 400 m al aire libre con vallas y ría, elegir la
          superficie y exportar su comparativa en formato 9:16 para Stories.
        </p>

        {/* Contenedor arquitectónico listo para montar Three.js */}
        <div className="border border-border-line bg-bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-border-line bg-bg-base font-mono text-[11px] uppercase tracking-[0.12em] text-text-muted">
            <span>CONTENEDOR DE ESCENA 3D · GEOMETRÍA PROCEDURAL LIGERA</span>
            <span className="text-track-blue">CANVAS 9:16 STORIES</span>
          </div>

          {/* Área reservada de viewport 3D con esquema técnico limpio */}
          <div className="p-6 sm:p-10 border-b border-border-line flex flex-col items-center justify-center gap-5 min-h-[240px]">
            <svg
              viewBox="0 0 360 130"
              className="w-full max-w-md h-auto"
              role="img"
              aria-label="Esquema geométrico de pista de atletismo de 200 m y 400 m"
            >
              <rect
                x="14"
                y="14"
                width="332"
                height="102"
                rx="51"
                fill="none"
                stroke="#1E5EFF"
                strokeWidth="1.5"
              />
              <rect
                x="28"
                y="28"
                width="304"
                height="74"
                rx="37"
                fill="none"
                stroke="#232A36"
                strokeWidth="1"
              />
              <rect
                x="42"
                y="42"
                width="276"
                height="46"
                rx="23"
                fill="none"
                stroke="#323C4D"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <line
                x1="180"
                y1="14"
                x2="180"
                y2="28"
                stroke="#F5C518"
                strokeWidth="2"
              />
              <text
                x="180"
                y="69"
                textAnchor="middle"
                fill="#8B95A5"
                fontSize="10"
                fontFamily="monospace"
                letterSpacing="2"
              >
                200 M PC (PERALTE) / 400 M AL (VALLAS + RÍA)
              </text>
            </svg>

            <p className="font-mono text-xs text-center text-text-muted">
              Espacio arquitectónico preparado para el montaje interactivo del
              motor paramétrico 3D.
            </p>
          </div>

          {/* Especificación de las 2 configuraciones vinculadas a marcas reales */}
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border-line border-b border-border-line">
            <div className="p-5 space-y-2">
              <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.12em]">
                <span className="text-track-blue">PISTA CORTA · 200 M</span>
                <span className="text-text-muted">CUBIERTA CON PERALTE</span>
              </div>
              <p className="font-display text-2xl font-bold uppercase text-text-primary">
                {shortTrackMark
                  ? `${shortTrackMark.event} · ${shortTrackMark.timeDisplay}`
                  : "3000 m pista corta"}
              </p>
              <p className="font-mono text-xs text-text-muted">
                Ritmo de referencia:{" "}
                <span className="text-chrono-yellow">
                  {shortTrackMark ? getResultPace(shortTrackMark) : "—"}
                </span>{" "}
                · 15 vueltas de 200 m
              </p>
            </div>

            <div className="p-5 space-y-2">
              <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.12em]">
                <span className="text-track-blue">PISTA EXTERIOR · 400 M</span>
                <span className="text-text-muted">AIRE LIBRE PLANA</span>
              </div>
              <p className="font-display text-2xl font-bold uppercase text-text-primary">
                {steepleMark && fiveKMark
                  ? `${steepleMark.timeDisplay} Obstáculos · ${fiveKMark.timeDisplay} 5000 m`
                  : "3000 m obstáculos · 5000 m"}
              </p>
              <p className="font-mono text-xs text-text-muted">
                Ritmos:{" "}
                <span className="text-text-primary">
                  {steepleMark ? getResultPace(steepleMark) : "—"}
                </span>{" "}
                (con vallas y ría) ·{" "}
                <span className="text-text-primary">
                  {fiveKMark ? getResultPace(fiveKMark) : "—"}
                </span>{" "}
                (5000 m)
              </p>
            </div>
          </div>

          {/* Selector de superficies planificado */}
          <div className="px-5 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-text-muted">
              SUPERFICIES REALES DISPONIBLES
            </span>
            <div className="flex flex-wrap items-center gap-3">
              {TRACK_SURFACE_PRESETS.map((surface) => (
                <span
                  key={surface.name}
                  className="inline-flex items-center gap-2 px-2.5 py-1 border border-border-line bg-bg-base font-mono text-[11px] text-text-secondary"
                >
                  <span
                    className="inline-block h-2.5 w-2.5 border border-white/20"
                    style={{ backgroundColor: surface.hex }}
                    aria-hidden="true"
                  />
                  {surface.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECCIÓN #resultados */}
      <section id="resultados" className="py-14 border-b border-border-line">
        <div className="space-y-2 mb-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-track-blue">
            02 / HOJA DE RESULTADOS
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-[0.02em] text-text-primary">
            Marcas verificadas y campeonatos
          </h2>
        </div>

        <div className="border border-border-line bg-bg-surface overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border-line bg-bg-base font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">
                <th scope="col" className="py-3 px-4 font-medium">
                  Prueba / Competición
                </th>
                <th scope="col" className="py-3 px-4 font-medium">
                  Marca / Puesto
                </th>
                <th scope="col" className="py-3 px-4 font-medium">
                  Ritmo
                </th>
                <th scope="col" className="py-3 px-4 font-medium">
                  Fecha
                </th>
                <th scope="col" className="py-3 px-4 font-medium">
                  Sede
                </th>
                <th scope="col" className="py-3 px-4 font-medium">
                  Notas
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-line text-sm">
              {raceResults.map((result) => {
                const isMmp = result.highlights.includes("MMP");
                const markOrPosition =
                  result.timeDisplay ?? result.position ?? "—";

                return (
                  <tr
                    key={result.id}
                    className="hover:bg-bg-surface-hover transition-colors"
                  >
                    <td className="py-3.5 px-4 font-medium text-text-primary">
                      {result.event}
                    </td>
                    <td className="py-3.5 px-4 font-mono">
                      <span
                        className={`font-semibold ${
                          isMmp ? "text-chrono-yellow" : "text-text-primary"
                        }`}
                      >
                        {markOrPosition}
                      </span>
                      {isMmp ? (
                        <span className="ml-2 px-1.5 py-0.5 border border-chrono-yellow text-chrono-yellow text-[10px] uppercase tracking-[0.12em]">
                          MMP
                        </span>
                      ) : null}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-text-secondary">
                      {getResultPace(result)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-text-muted">
                      {getResultDateLabel(result)}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-text-secondary">
                      {getResultVenueLabel(result)}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-text-muted">
                      {result.highlights.length > 0
                        ? result.highlights.join(" · ")
                        : "Marca personal oficial"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Bloque separado de Próximos controles */}
        <div className="mt-6 border border-border-line bg-bg-surface">
          <div className="px-4 py-2.5 border-b border-border-line bg-bg-base flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">
            <span>PRÓXIMOS CONTROLES</span>
            <span>ESTADO ACTUAL</span>
          </div>

          <div className="divide-y divide-border-line">
            {upcomingControls.map((control) => (
              <div
                key={control.id}
                className="p-4 sm:px-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-mono text-xs uppercase tracking-[0.1em] text-text-primary">
                      {control.windowLabel}
                    </span>
                    <span className="text-border-strong" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-sm font-medium text-text-primary">
                      {control.title}
                    </span>
                    <span className="text-border-strong" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono text-xs text-text-secondary">
                      {control.city}
                    </span>
                  </div>
                  {control.notes ? (
                    <p className="text-xs text-text-muted">{control.notes}</p>
                  ) : null}
                </div>

                <span className="self-start sm:self-auto px-2.5 py-1 border border-border-strong bg-bg-base font-mono text-[11px] uppercase tracking-[0.12em] text-text-secondary">
                  {control.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECCIÓN #entrenos */}
      <section id="entrenos" className="py-14 border-b border-border-line">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-6">
          <div className="space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-track-blue">
              03 / ENTRENAMIENTOS ESTRELLA
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-[0.02em] text-text-primary">
              Sesiones clave traducidas a ritmo real
            </h2>
          </div>
          <span className="self-start sm:self-auto font-mono text-[11px] uppercase tracking-[0.12em] text-text-muted">
            CONTRATO INTERVALS.ICU · SERVIDOR
          </span>
        </div>

        {starWorkouts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {starWorkouts.map((workout) => (
              <article
                key={workout.id}
                className="border border-border-line bg-bg-surface p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-text-muted">
                  <span>{workout.date}</span>
                  <span>
                    {workout.visibility === "locked"
                      ? "PARCIALES BLOQUEADOS"
                      : "PUBLICADO"}
                  </span>
                </div>
                <h3 className="font-display text-2xl font-bold uppercase text-text-primary">
                  {workout.title}
                </h3>
                <p className="text-sm text-text-secondary">
                  {workout.popularMetrics.plainLanguageSummary}
                </p>
                {workout.visibility === "public" &&
                workout.splitsDisplay &&
                workout.splitsDisplay.length > 0 ? (
                  <p className="font-mono text-xs text-text-primary pt-2 border-t border-border-line">
                    {workout.splitsDisplay.join(" · ")}
                  </p>
                ) : (
                  <p className="font-mono text-xs text-text-muted pt-2 border-t border-border-line">
                    Parciales ocultos hasta fecha post-competición
                    {workout.unlockAt ? ` (${workout.unlockAt})` : ""}.
                  </p>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="border border-border-line bg-bg-surface p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.12em]">
              <span className="text-text-secondary">
                PENDIENTE DE SINCRONIZACIÓN CON INTERVALS.ICU
              </span>
              <span className="text-text-muted">0 SESIONES PUBLICADAS</span>
            </div>
            <p className="text-sm leading-relaxed text-text-secondary">
              Las sesiones clave previas a competición mantienen sus parciales
              bloqueados hasta cruzar meta; cuando la conexión en servidor con
              Intervals.icu esté activa, aquí verán cada entrenamiento filtrado
              por etiquetas y sin exponer datos GPS.
            </p>
          </div>
        )}
      </section>

      {/* SECCIÓN #lab */}
      <section id="lab" className="pt-14">
        <div className="space-y-2 mb-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-track-blue">
            04 / LAB · INGENIERÍA
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-[0.02em] text-text-primary">
            Arquitectura técnica real de esta web
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 border border-border-line bg-bg-surface divide-y md:divide-y-0 md:divide-x divide-border-line">
          <div className="p-5 space-y-2.5">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">
              01 · BASE WEB
            </p>
            <h3 className="font-display text-xl font-bold uppercase text-text-primary">
              Next.js App Router y datos tipados
            </h3>
            <p className="text-xs sm:text-sm leading-relaxed text-text-secondary">
              Construida con Next.js, TypeScript estricto y Tailwind CSS. Toda
              la información deportiva y de audiencia sale de una única fuente
              verificada en{" "}
              <code className="font-mono text-xs text-text-primary">
                datos.json
              </code>
              .
            </p>
          </div>

          <div className="p-5 space-y-2.5">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">
              02 · MOTOR 3D Y RITMOS
            </p>
            <h3 className="font-display text-xl font-bold uppercase text-text-primary">
              Multi-pista 200 m / 400 m + Riegel
            </h3>
            <p className="text-xs sm:text-sm leading-relaxed text-text-secondary">
              Arquitectura preparada para geometría procedural ligera en
              Three.js (200 m peraltada y 400 m con obstáculos), proyección de
              ritmos con Peter Riegel y exportación 9:16 en Canvas cliente.
            </p>
          </div>

          <div className="p-5 space-y-2.5">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">
              03 · API EN SERVIDOR
            </p>
            <h3 className="font-display text-xl font-bold uppercase text-text-primary">
              Contrato seguro con Intervals.icu
            </h3>
            <p className="text-xs sm:text-sm leading-relaxed text-text-secondary">
              El tipo{" "}
              <code className="font-mono text-xs text-text-primary">
                StarWorkout
              </code>{" "}
              ya separa visibilidad pública y bloqueada para leer sesiones desde
              servidor con caché, sin filtrar rutas GPS ni claves al navegador.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
