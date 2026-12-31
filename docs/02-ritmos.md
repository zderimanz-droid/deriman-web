# 02 · Traductor Editorial de Ritmos (`/ritmos`)

**Estado:** `En revisión`

## Objetivo del módulo

Traducir el ritmo habitual de cualquier corredor popular a referencias cotidianas reales de la calle (`km/h`, caminar rápido, bici urbana, patinete eléctrico) y situarlo en una escala visual honesta junto a las marcas oficiales de Deriman y la élite mundial, con una recta de 100 m en tiempo real `1:1` y tarjeta exportable `9:16` para Instagram Stories.

## Archivos que le pertenecen

- `src/app/ritmos/page.tsx`
- `src/app/simulador/page.tsx` (redirección permanente a `/ritmos`)
- `src/components/RitmosClient.tsx`
- `src/components/AnimatedRunnerSvg.tsx`
- `src/lib/ritmos.ts`
- `src/lib/ritmosCanvas.ts`
- `src/app/globals.css` (keyframes biomecánicos `.runner-svg` / `.runner-running`)
- `src/data/datos.json`

## Estado actual (V2.8)

- **Enlaces profundos tolerantes:** soporta `?prueba=3000pc|obstaculos|5000` y `?ritmo=M:SS` (`2:45` a `7:30`), envuelto en `<Suspense>` en `src/app/ritmos/page.tsx`.
- **Bloque 1 — Tu ritmo habitual:** botones rápidos (`6:30`, `5:30`, `5:00`, `4:15`, `3:45/km`), deslizador al segundo (`7:30/km` → `2:45/km`) y tarjeta inmediata en `km/h`, paso cada `100 m` y equivalencia cotidiana positiva.
- **Bloque 2 — Prueba y Regla Urbana (`5–25 km/h`):** selector de 1 prueba (`3.000 m PC`, `3.000 m Obstáculos`, `5.000 m`), contexto cotidiano y barra horizontal limpia sin solapamientos en iPhone (solo píldora azul móvil `Tú` arriba con `clamp`, 3 puntos sobre la barra y escala numérica limpia debajo).
- **Bloque 3 — Recta espacial de 100 m (`1:1`):** estación oscura de telemetría (`bg-[#070B14]`, `border-white/10`, halos sutiles `#38BDF8` y `#F59E0B`), titular editorial dinámico, cronómetro digital `00.00 s`, rejilla `0/25/50/75/100 m`, marcadores de valla (`91,4 cm`) en `3.000 m Obstáculos`, 3 carriles con `AnimatedRunnerSvg` articulado y estelas luminosas (`#38BDF8` Tú, `#F59E0B` Deriman, `#E2E8F0` Élite) cuya cadencia varía con la velocidad real y se detiene limpiamente al pausar, reiniciar o cruzar `100 m`.
- **Bloque 4 — Tarjeta 9:16 para Stories (`1080×1920`):** campo opcional `@usuario`, generación en Canvas sin solapamientos en iOS, vista previa como `<img>` real seleccionable y guardado vía `navigator.share({ files })` con respaldo `<a download>`.

## Decisiones cerradas (no revertir)

- Experiencia 100 % 2D ligera (HTML/CSS/SVG/Canvas); prohibido reintroducir Three.js o motores 3D.
- El contraste oscuro `#070B14` vive exclusivamente en el Bloque 3 (recta de 100 m); el resto de la ruta mantiene fondo claro editorial.
- Tono divulgativo y cero ego en textos, titulares dinámicos y tarjeta `9:16`.
- Mantener `/simulador` redirigiendo a `/ritmos`.

## Pendientes / Backlog

- Verificar en dispositivo real (Safari iOS y navegador interno de Instagram en iPhone) la fluidez a 60 fps de `AnimatedRunnerSvg` y el comportamiento de `transform-origin` en los 3 carriles.
- Validar en iPhone la experiencia de guardado y compartición de la tarjeta `9:16` desde Instagram WebView.
