# 01 · Portada Editorial (`/`)

**Estado:** `Validado — Primer pantallazo CONGELADO (V2.8)`

## Objetivo del módulo

Captar la atención en los primeros 3 segundos cuando un visitante entra desde Instagram Reels, Stories o TikTok en iPhone, invitando con un solo toque de pulgar a probar el traductor de ritmos sin muros de texto y dando acceso bajo el pliegue a las marcas oficiales verificadas.

## Archivos que le pertenecen

- `src/app/page.tsx`
- `src/components/Navbar.tsx` (modo cabecera flotante transparente en `/` con `scrollY < 40`)
- `src/components/InteractiveMarks.tsx`
- `src/lib/athlete.ts`
- `src/lib/media.ts`
- `src/data/datos.json`
- `src/data/media.json`

## Estado actual (V2.8)

- **Primer pantallazo (póster a pantalla completa):** altura `h-[calc(100svh-64px-env(safe-area-inset-bottom))]` (`min-h-[480px]`) en móvil y `md:h-[85svh] md:min-h-[620px]` en escritorio.
- **Dirección de arte responsive:** foto vertical `/recursos/media/1era-jornada-de-liga-2026-2026-04-liga-joma-1-255-1.webp` a sangre en móvil (`< md`) con `priority` y `fetchPriority="high"`; foto horizontal del slot `hero` de `src/data/media.json` en escritorio (`md+`).
- **Cabecera flotante transparente en `/`:** muestra `DERIMAN` en blanco y el botón `Colaborar` en cristal translúcido (`bg-white/15 backdrop-blur-md border-white/25`) sobre degradado superior `from-black/55 to-transparent`, cambiando al aspecto claro editorial al pasar `40px` de scroll.
- **Consola de ritmo simétrica:** degradado inferior `from-black/90 via-black/55 to-transparent`, firma `DERIMAN SANTOS · OBSTÁCULOS Y FONDO`, titular *«¿A qué velocidad se corre en pista?»*, fila única simétrica `grid-cols-4` (`6:00`, `5:00`, `4:15`, `Otro →`) con enlaces profundos a `/ritmos?ritmo=...` y enlace `Marcas y trayectoria ↓` visible sobre la barra inferior.
- **Bajo el pliegue (`#trayectoria`):** presentación breve de 2 líneas, módulo compacto en pestañas `InteractiveMarks.tsx` con píldora técnica oscura y ficha oficial de parciales (`font-mono tabular-nums`), foto por marca y única salida final hacia `/resultados`.

## Decisiones cerradas (no revertir)

- **Primer pantallazo VALIDADO Y CONGELADO:** no rediseñar el póster, la cabecera flotante transparente, el botón translúcido `Colaborar`, la fila simétrica de 4 botones ni la visibilidad de `Marcas y trayectoria ↓` sobre la barra inferior salvo orden explícita.
- Cero píldoras de pie de foto sobre el póster principal y cero cajas vacías de placeholder.
- Mantener una única salida principal al final de la portada (`/resultados`).

## Pendientes / Backlog

- Valorar a futuro un efecto rápido tipo «marcador de estadio» de `350–450 ms` al cambiar de pestaña en `InteractiveMarks.tsx` bajo el pliegue (solo si aporta claridad sin perder inmediatez en móvil).
- Verificar en cada actualización de `src/data/media.json` que la foto asignada a cada marca (`anoeta3000`, `obstaculos3000`, `fondo5000`) corresponda estrictamente a esa misma prueba.
