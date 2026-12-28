"use client";

import { useMemo, useState } from "react";
import {
  ENTRENO_CONTEXTOS,
  type EntrenoContexto,
  type EntrenoSession,
} from "@/data/entrenos";

interface EntrenosClientProps {
  sessions: EntrenoSession[];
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
      {/* Filtros horizontales en estética editorial clara */}
      {availableContexts.length > 2 ? (
        <div
          role="tablist"
          aria-label="Filtrar sesiones por contexto"
          className="flex flex-wrap items-center gap-2"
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
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                  isActive
                    ? "bg-text-primary text-white"
                    : "bg-bg-surface text-text-secondary border border-neutral-200 hover:text-text-primary hover:border-border-strong"
                }`}
              >
                <span>{option}</span>
                <span
                  className={`font-mono tabular-nums text-[10px] ${
                    isActive ? "text-white/70" : "text-text-muted"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Tarjetas de sesión en estética editorial clara */}
      <div className="grid grid-cols-1 gap-5">
        {filteredSessions.map((session) => {
          const isCollapsed = Boolean(collapsedIds[session.id]);

          return (
            <article
              key={session.id}
              className="rounded-2xl bg-bg-surface border border-neutral-200 p-5 sm:p-7 space-y-5"
            >
              {/* Cabecera técnica sutil */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-neutral-200">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-bg-base border border-neutral-200 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-track-blue">
                    {session.contexto}
                  </span>
                  <span className="font-mono text-xs text-text-secondary">
                    {session.referenciaCarrera}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {session.parcialesReservados ? (
                    <span className="rounded-full bg-chrono-yellow/25 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-text-primary">
                      Parciales reservados
                    </span>
                  ) : null}
                  <span className="font-mono tabular-nums text-xs text-text-muted">
                    {session.fechaOEtapa}
                  </span>
                </div>
              </div>

              {/* Titular editorial + métricas sin truncar en móvil (2 cols / flex-wrap) */}
              <div className="space-y-4">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-[0.01em] leading-[0.98] text-text-primary">
                  {session.titulo}
                </h2>

                {session.metricasResumen.length > 0 ? (
                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5">
                    {session.metricasResumen.map((metric) => (
                      <div
                        key={metric.etiqueta}
                        className="rounded-xl bg-bg-base border border-neutral-200 px-3.5 py-2.5 sm:min-w-[140px]"
                      >
                        <span className="block font-mono text-[10px] uppercase tracking-[0.06em] text-text-muted">
                          {metric.etiqueta}
                        </span>
                        <span className="mt-0.5 block font-mono tabular-nums text-sm font-semibold text-text-primary">
                          {metric.valor}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>

              {/* Bloques estructurados desplegables */}
              {session.bloques.length > 0 ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">
                      Estructura de la sesión
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleBlocks(session.id)}
                      aria-expanded={!isCollapsed}
                      className="font-mono text-xs text-text-secondary hover:text-text-primary transition-colors"
                    >
                      {isCollapsed ? "Mostrar bloques +" : "Ocultar bloques −"}
                    </button>
                  </div>

                  {!isCollapsed ? (
                    <div className="rounded-xl bg-bg-base/75 border border-neutral-200 border-l-2 border-l-track-blue divide-y divide-neutral-200 overflow-hidden">
                      {session.bloques.map((bloque) => (
                        <div
                          key={bloque.etiqueta}
                          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 px-4 py-2.5"
                        >
                          <span className="text-xs font-medium text-text-secondary">
                            {bloque.etiqueta}
                          </span>
                          <span className="font-mono tabular-nums text-xs sm:text-[13px] font-semibold text-text-primary sm:text-right">
                            {bloque.detalle}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}

              {/* Nota divulgativa al pie */}
              <p className="pt-4 border-t border-neutral-200 text-sm leading-relaxed text-text-secondary">
                {session.objetivo}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
