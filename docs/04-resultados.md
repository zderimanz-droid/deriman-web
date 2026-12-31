# 04 · Resultados y Galería en Pista (`/resultados`)

**Estado:** `En revisión`

## Objetivo del módulo

Presentar en formato editorial claro y verificable el historial oficial de marcas, campeonatos, próximos controles con estado honesto y una galería fotográfica sobria en pista.

## Archivos que le pertenecen

- `src/app/resultados/page.tsx`
- `src/components/EditorialGallery.tsx`
- `src/lib/athlete.ts`
- `src/lib/media.ts`
- `src/data/datos.json`
- `src/data/media.json`
- `scripts/analizar-fotos.mjs` (pipeline local de optimización `.webp`)

## Estado actual (V2.8)

- **Cabecera editorial clara:** titular *«Marcas y resultados»* con referencia al club Tenerife CajaCanarias.
- **Tabla oficial de resultados:** muestra `raceResults` desde `src/data/datos.json` (`3000 m pista corta 8:22.07` con distintivo `MMP`, `3000 m obstáculos 8:58`, `5000 m 14:58`, `6º Campeonato de España sub-23 2026`), ritmo calculado por km, fecha, sede/detalle y enlace directo a `/ritmos?prueba=...`. En móvil utiliza desplazamiento horizontal (`min-w-[640px]`).
- **Próximos controles:** muestra el registro honesto `Controles de enero 2027 · Valencia` con estado `Por confirmar`.
- **Galería «En pista»:** `EditorialGallery.tsx` renderiza las fotografías asignadas en `slots.galeria` + `slots.nacionalSub23` de `src/data/media.json` con pies cortos y lightbox táctil/teclado (`Esc`, `←`, `→`).
- **Bloque plegable «Sobre el proyecto»:** `<details>` discreto al final explicando en 2 líneas que Deriman diseña y programa la web mientras estudia Ingeniería Informática.

## Decisiones cerradas (no revertir)

- Mostrar exclusivamente marcas, fechas, sedes y puestos verificados en `src/data/datos.json`.
- Mantener estado honesto (`Por confirmar` / `En preparación`) en próximos controles, sin proclamar mínimas ni objetivos futuros como seguros.
- Mantener «Sobre el proyecto» plegado y discreto al final, sin jerga técnica en la cara principal.

## Pendientes / Backlog

- **Auditoría visual en móvil:** revisar la legibilidad de la tabla oficial (`min-w-[640px]`) en iPhone y valorar vista apilada limpia en `< sm` si el scroll horizontal resta claridad.
- **Barrido de habla canaria:** revisar todos los textos y micro-copies de `/resultados` y `EditorialGallery.tsx`.
- **Poda editorial de fotos y pies en `src/data/media.json`:** auditar manualmente las fotos de `slots.galeria`, descartar duplicados o encuadres flojos (`rejected: true`), pulir `alt`/`caption` y comprobar que ninguna imagen esté emparejada con una prueba distinta.
