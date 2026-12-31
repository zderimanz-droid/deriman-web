# 07 · Acabado, Identidad Técnica y Lanzamiento

**Estado:** `Pendiente`

## Objetivo del módulo

Cerrar todos los detalles transversales de pulido, metadatos sociales, analítica, verificación en dispositivo real y control de calidad antes de anunciar públicamente la web en Instagram y TikTok.

## Archivos que le pertenecen

- `src/app/layout.tsx`
- `src/app/favicon.ico` (y futuros `src/app/icon.png`, `src/app/apple-icon.png`)
- `src/app/opengraph-image.tsx` o imagen estática OG (pendiente)
- `src/app/not-found.tsx` (pendiente)
- `src/components/Navbar.tsx`
- `src/components/Footer.tsx`
- `src/app/globals.css`

## Estado actual (V2.8)

- `src/app/layout.tsx` carga `Barlow_Condensed`, `Inter` y `JetBrains_Mono`, define `viewport` (`themeColor: "#F6F6F3"`, `viewportFit: "cover"`), metadatos SEO básicos y renderiza `<Analytics />` de `@vercel/analytics/next`.
- Existe `src/app/favicon.ico` heredado de la plantilla base de Next.js, sin `apple-icon` ni `opengraph-image` personalizada para previsualizaciones al compartir en WhatsApp o DM de Instagram.
- No existe página `src/app/not-found.tsx` personalizada (usa la `404` genérica de Next.js).
- La web se despliega actualmente en `deriman-web.vercel.app`.

## Decisiones cerradas (no revertir)

- Mantener analítica ligera y respetuosa con la privacidad (`@vercel/analytics`), sin banners invasivos ni scripts pesados de terceros.
- Cero popups, cero cookies publicitarias y carga rápida en 4G dentro del navegador interno de Instagram en iPhone.
- Todas las páginas y metadatos deben respetar las leyes de `SPEC.md` (cero ego, cero objetivos proclamados, habla canaria en plural y datos 100 % reales).

## Pendientes / Backlog

- **Identidad de iconos:** sustituir `src/app/favicon.ico` por un favicon propio limpio y añadir `apple-icon.png` para iOS.
- **Previsualización social (`opengraph-image`):** generar tarjeta OG editorial nítida (`1200×630`) y actualizar `twitter.card` a `summary_large_image` para que el enlace luzca impecable en WhatsApp, DM de Instagram y X.
- **Página `404` (`src/app/not-found.tsx`):** diseñar una pantalla editorial sobria con vuelta rápida a `/` y `/ritmos`.
- **Activar Vercel Analytics:** confirmar en el panel de Vercel que la recepción de visitas está habilitada en producción.
- **Barrido final de habla canaria en todo `src/`:** auditar cada texto visible verificando ausencia total de `vosotros/os/vuestro` y uso natural de `ustedes/les/sus` en plural.
- **Dominio propio (opcional):** evaluar y configurar dominio personalizado (p. ej. `derimansantos.com` / `.es`) y actualizar `metadataBase` y pie de la tarjeta `9:16`.
- **Checklist pre-lanzamiento en iPhone real:** probar todas las rutas (`/`, `/ritmos`, `/resultados`, `/entrenos`, `/colaborar`, `/simulador`, `/marcas`) desde el navegador interno de Instagram con conexión 4G.
