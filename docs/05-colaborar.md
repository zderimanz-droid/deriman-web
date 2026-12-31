# 05 · Dossier de Colaboraciones y Patrocinio (`/colaborar`)

**Estado:** `En revisión`

## Objetivo del módulo

Ofrecer una ruta profesional, sobria y verificable para marcas, clubes, agencias o proyectos afines que quieran valorar colaboraciones o patrocinio con Deriman Santos Santana, combinando su identidad canaria con su proyección en el circuito nacional.

## Archivos que le pertenecen

- `src/app/colaborar/page.tsx`
- `src/app/marcas/page.tsx` (redirección permanente a `/colaborar`)
- `src/lib/athlete.ts`
- `src/lib/media.ts`
- `src/data/datos.json`
- `src/data/media.json`

## Estado actual (V2.8)

- **Cabecera del dossier:** micro-etiqueta `DOSSIER · COLABORACIONES Y PATROCINIO`, titular *«¿Colaboramos?»*, presentación con origen en Las Palmas de Gran Canaria, base de entrenamiento en Valencia y club Tenerife CajaCanarias, insignia de calificación oficial de deportista canario de alto rendimiento y retrato editorial (`slots.marcasPerfil`).
- **Resumen técnico de perfil:** 4 fichas (`Disciplina`, `Club`, `Origen / Base`, `Formación`).
- **Tabla de marcas oficiales con fecha:** datos contrastados desde `src/data/datos.json`.
- **Demografía y métricas reales (`Instagram Insights · Dic 2026`):** `~1.085` seguidores (`@deriman.snt`), `90%` España (`#1 Las Palmas de Gran Canaria`, `#2 Valencia`), franja `18-34`, retención en Stories (`835` visualizaciones / `87` likes) y descubrimiento orgánico en Reel de Anoeta (`14.106` visualizaciones, `93,9%` no seguidores, `37,5%` skip rate).
- **Cierre abierto sin paquetes cerrados:** texto en habla canaria formal-cercana (`representan`, `les apetece`, `escríbanme`) y botón `mailto:zderimanz@gmail.com` + enlaces a Instagram y TikTok.

## Decisiones cerradas (no revertir)

- La ruta pública es `/colaborar` (para evitar la ambigüedad de «Marcas» con marcas atléticas), manteniendo `/marcas` como redirección permanente.
- Enfoque comercial **híbrido**: marco abierto profesional (sin cerrarse a una sola región) destacando de forma natural su alcance en Canarias y el circuito nacional.
- Prohibido publicar tarifas cerradas, inventar métricas o mostrar cifras de redes sin fuente y fecha exacta.

## Pendientes / Backlog

- **Auditoría en móvil:** revisar la tabla de marcas (`min-w-[620px]`), el encuadre del retrato en móvil (`aspect-[4/3]`) y el ritmo vertical en pantalla de iPhone.
- **Barrido de habla canaria:** confirmar uso consistente de `ustedes / les / sus` en todo el copy de `/colaborar` y en `datos.json` (`collaborationApproach`).
- **Redactar bloque híbrido dedicado:** añadir un bloque conciso y natural que ponga en valor la combinación Canarias (calificación oficial de alto rendimiento, récord de Canarias, #1 Las Palmas) + circuito nacional (Valencia, ligas y campeonatos de España).
- **Contacto en un toque:** mejorar la acción de contacto en móvil (p. ej. botón directo de correo + botón de copiar email en un toque y acceso claro a DM de `@deriman.snt`).
