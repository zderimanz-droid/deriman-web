# 03 · Archivo de Entrenos Clave (`/entrenos`)

**Estado:** `Validado — Vacío deliberado (V2.8)`

## Objetivo del módulo

Ofrecer un archivo selectivo donde Deriman comparta únicamente las sesiones clave reales que él decida publicar antes o después de competir, siempre desde su perspectiva de atleta en activo (nunca como calendario cerrado ni pauta para terceros).

## Archivos que le pertenecen

- `src/app/entrenos/page.tsx`
- `src/components/EntrenosClient.tsx`
- `src/data/entrenos.ts`

## Estado actual (V2.8)

- **Estética editorial clara íntegra:** recuperado el fondo claro (`#F6F6F3`), tarjetas blancas (`bg-bg-surface`) con bordes finos (`border-neutral-200`) y `font-mono tabular-nums` únicamente en etiquetas y cifras. Eliminado el estilo anterior de tarjetas negras sueltas.
- **Sin datos inventados:** `src/data/entrenos.ts` define la interfaz tipada `EntrenoSession` (`id`, `visible`, `titulo`, `contexto`, `referenciaCarrera`, `fechaOEtapa`, `objetivo`, `metricasResumen`, `bloques`, `parcialesReservados`) y exporta `export const entrenos: EntrenoSession[] = []` de forma deliberada.
- **Estado vacío editorial honesto:** cuando `entrenos.length === 0`, `src/app/entrenos/page.tsx` muestra la cabecera *«Entrenos»*, una única tarjeta sobria (*«Próximas sesiones clave en preparación. Aquí iré compartiendo los entrenos puntuales que considere útiles antes o después de competir.»*) y una única salida debajo hacia `/ritmos`.
- **Componente listo para publicaciones reales:** `EntrenosClient.tsx` ya incluye filtros por `contexto` (`Todos`, `Pre-competición`, `Pista / Calidad`, `Obstáculos`, `Base`), bloques desplegables y métricas en `grid-cols-2 sm:flex sm:flex-wrap` sin truncamientos (`...`) en iPhone.

## Decisiones cerradas (no revertir)

- **Prohibido inventar entrenamientos, series, parciales ni sesiones de ejemplo.**
- No convertir `/entrenos` en un diario semanal de lunes a domingo ni prescribir entrenamientos al visitante.
- Mantener la estética editorial clara y nunca volver a rejillas estrechas de 3 columnas que truncan texto en móvil.

## Pendientes / Backlog

- Conectar `/entrenos` con la fuente de datos real que gestionará el futuro panel privado `/admin` (ver `docs/06-admin.md`).
- Revisar el soporte de bloqueo/desbloqueo de parciales (`parcialesReservados`) una vez exista flujo real de publicación post-competición.
