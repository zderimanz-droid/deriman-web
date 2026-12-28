"use client";

import { useMemo, useState } from "react";
import {
  ENTRENO_CONTEXTOS,
  type EntrenoContexto,
  type SesionClave,
} from "@/data/entrenos";

interface EntrenosClientProps {
  sessions: SesionClave[];
}

type FilterOption = "Todos" | EntrenoContexto;

export function EntrenosClient({ sessions }: EntrenosClientProps) {
  const [selectedContext, setSelectedContext] = useState<FilterOption>("Todos");
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});

  const availableContexts = useMemo<FilterOption[]>(() => {
    const present = new Set(sessions.map((s) => s.contexto));
    return [
      "Todos",
      ...ENTRENO_CONTEXTOS.filter((context) => present.has(context)),
    ];
  }, [sessions]);

  const filteredSessions = useMemo(() => {
    if (selectedContext === "Todos") return sessions;
    return sessions.filter((session) => session.contexto === selectedContext);
  }, [sessions, selectedContext]);

  const toggleBlocks = (id: string) => {
    setCollapsedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* Filtros horizontales en píldoras limpias */}
      <div
        role="tablist"
        aria-label="Filtrar sesiones por contexto"
        className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
      >
        {availableContexts.map((option) => {
          const isActive = selectedContext === option;
          const count =
            option === "Todos"
              ? sessions.length
              : sessions.filter((s) => s.contexto === option).length;

          return (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedContext(option)}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                isActive
                  ? "bg-[#070B14] text-white"
                  : "bg-bg-surface text-text-secondary border border-border-line hover:text-text-primary hover:border-border-strong"
              }`}
            >
              <span>{option}</span>
              <span
                className={`font-mono tabular-nums text-[10px] ${
                  isActive ? "text-white/65" : "text-text-muted"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Archivo de tarjetas oscuras de telemetría */}
      <div className="grid grid-cols-1 gap-5">
        {filteredSessions.map((session) => {
          const isAmber = session.accent === "amber";
          const accentHex = isAmber ? "#F59E0B" : "#38BDF8";
          const glowColor = isAmber
            ? "rgba(245, 158, 11, 0.55)"
            : "rgba(56, 189, 248, 0.55)";
          const isCollapsed = Boolean(collapsedIds[session.id]);

          return (
            <article
              key={session.id}
              className="relative overflow-hidden rounded-2xl bg-[#070B14] border border-white/10 p-5 sm:p-7 shadow-lg shadow-black/10 text-white space-y-5"
            >
              {/* Halo atmosférico sutil */}
              <div
                className="pointer-events-none absolute -top-20 -right-12 h-44 w-56 rounded-full blur-3xl opacity-15"
                style={{ backgroundColor: accentHex }}
                aria-hidden="true"
              />

              {/* Etiqueta superior técnica + fecha/etapa */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] border"
                    style={{
                      color: accentHex,
                      borderColor: isAmber
                        ? "rgba(245, 158, 11, 0.35)"
                        : "rgba(56, 189, 248, 0.35)",
                      backgroundColor: isAmber
                        ? "rgba(245, 158, 11, 0.1)"
                        : "rgba(56, 189, 248, 0.1)",
                    }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor: accentHex,
                        boxShadow: `0 0 6px ${glowColor}`,
                      }}
                    />
                    {session.contexto}
                  </span>

                  <span className="font-mono text-[11px] text-white/75">
                    {session.referenciaCarrera}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {session.parcialesReservados ? (
                    <span className="rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/30 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[#F59E0B]">
                      Parciales reservados
                    </span>
                  ) : null}
                  <span className="font-mono tabular-nums text-[11px] text-white/45">
                    {session.fechaOEtapa}
                  </span>
                </div>
              </div>

              {/* Titular editorial + métricas resumen */}
              <div className="relative z-10 space-y-4">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-[0.01em] leading-[0.98] text-white">
                  {session.titulo}
                </h2>

                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {session.metricasResumen.map((metric) => (
                    <div
                      key={metric.etiqueta}
                      className="rounded-xl bg-[#0B1220] border border-white/10 px-3 py-2.5"
                    >
                      <span className="block font-mono text-[10px] uppercase tracking-[0.06em] text-white/45 truncate">
                        {metric.etiqueta}
                      </span>
                      <span className="mt-0.5 block font-mono tabular-nums text-xs sm:text-sm font-semibold text-white">
                        {metric.valor}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bloques estructurados de la sesión (desplegables) */}
              <div className="relative z-10 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-white/45">
                    Estructura de la sesión
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleBlocks(session.id)}
                    aria-expanded={!isCollapsed}
                    className="font-mono text-[11px] text-white/65 hover:text-white transition-colors"
                  >
                    {isCollapsed ? "Mostrar bloques +" : "Ocultar bloques −"}
                  </button>
                </div>

                {!isCollapsed ? (
                  <div
                    className="rounded-xl bg-[#0B1220]/90 border border-white/10 divide-y divide-white/10 overflow-hidden"
                    style={{ borderLeft: `2px solid ${accentHex}` }}
                  >
                    {session.bloques.map((bloque) => (
                      <div
                        key={bloque.etiqueta}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 px-3.5 py-2.5"
                      >
                        <span className="text-xs font-medium text-white/60">
                          {bloque.etiqueta}
                        </span>
                        <span className="font-mono tabular-nums text-xs sm:text-[13px] font-medium text-white/95 sm:text-right">
                          {bloque.prescripcion}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>

              {/* Nota divulgativa al pie */}
              <p className="relative z-10 pt-4 border-t border-white/10 text-xs sm:text-sm leading-relaxed text-white/75">
                {session.objetivo}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
