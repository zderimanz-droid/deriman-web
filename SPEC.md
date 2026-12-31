# SPEC.md — Constitución Global de `deriman-web`

Documento rector de arquitectura, producto, tono, diseño y disciplina de ingeniería para la web oficial de **Deriman Santos Santana**. Ningún cambio en código, copy o diseño puede contradecir estas reglas.

---

## 1. Identidad, audiencia y propósito

- **Atleta:** Deriman Santos Santana — atleta sub-23 de **3.000 m obstáculos** y fondo, natural de **Las Palmas de Gran Canaria**, entrenando en **Valencia**, club **Tenerife CajaCanarias**, deportista canario de alto rendimiento con calificación oficial y estudiante de Ingeniería Informática.
- **Canales:** `@deriman.snt` (Instagram y TikTok) · `zderimanz@gmail.com`.
- **Audiencia dual:** comunidad de atletismo federado + running popular, concentrada en España y Canarias.
- **Propósito:** convertir tráfico procedente de Reels, Stories y TikTok en comunidad fiel a través de herramientas divulgativas rápidas sin romper el feed limpio de Instagram, ofreciendo en paralelo una ruta profesional discreta en `/colaborar`.

---

## 2. Leyes inquebrantables

1. **Tono cercano, divulgativo y cero ego:** el visitante es el protagonista. Prohibido sonar fanfarrón, competitivo o burlón hacia quien entra en la web. Deriman habla siempre como atleta en activo, nunca como entrenador (no prescribe entrenamientos ni pauta series a terceros).
2. **Cero objetivos proclamados en público:** prohibido escribir «a por la mínima», «camino a...», prometer clasificaciones o gamificar metas futuras. Solo hechos verificables y marcas oficiales contrastadas:
   - `8:22.07` en **3.000 m pista corta** (MMP, 26/12/2026, Velódromo de Anoeta, San Sebastián).
   - `8:58` en **3.000 m obstáculos** (récord de Canarias; mínima europea sub-20 en su día).
   - `14:58` en **5.000 m** (aire libre).
   - `6º` puesto en el **Campeonato de España sub-23 2026**.
3. **Habla canaria obligatoria en plural:** en todo texto nuevo o revisado dirigido al público o a marcas en plural se usa **«ustedes, les, sus»** y sus conjugaciones correspondientes. **Prohibido «vosotros, os, vuestro/a/os/as»**. En controles e interacciones individuales en móvil se usa singular cercano natural (`tú / tu / te`).
4. **Prohibido inventar datos:** nunca inventar entrenamientos, series, parciales, marcas, sedes, métricas ni datos biográficos. Prohibido emparejar una marca oficial con una fotografía perteneciente a otra prueba distinta.
5. **Rendimiento móvil real (Instagram in-app browser en iPhone sobre 4G):** carga casi instantánea, diseño pulgar primero, cero 3D pesado, cero vídeos largos en autoplay, cero popups, cero aspecto de plantilla IA y cero nuevas tarjetas masivas de Liquid Glass.
6. **Portada actual (V2.8) CONGELADA:** mantener intactos el póster vertical a sangre en móvil, la cabecera flotante transparente con el botón translúcido `Colaborar`, la fila simétrica de 4 botones (`6:00`, `5:00`, `4:15`, `Otro →`) y `Marcas y trayectoria ↓` visible sobre la barra inferior. No rediseñar ni alterar este primer pantallazo salvo orden explícita.
7. **Estética editorial clara como base:** fondo blanco hueso (`#F6F6F3`), superficies blancas (`#FFFFFF`), bordes finos (`1px`) y tipografía técnica limpia (`Barlow Condensed` + `Inter` + `JetBrains Mono` con `tabular-nums`). El contraste espacial oscuro (`#070B14`) queda reservado únicamente al módulo técnico de telemetría de la recta de 100 m en `/ritmos`; prohibido usar bloques negros sueltos estilo «pegatina» en otras páginas.
8. **Enfoque comercial híbrido en `/colaborar`:** marco abierto profesional («Colaboraciones y patrocinio») sin tarifas cerradas, con un bloque claro y natural destacando su alcance real en Canarias y el circuito nacional.
9. **Disciplina de trabajo (Docs-as-Code):** cambios acotados de uno en uno y actualizar siempre la ficha `docs/XX-modulo.md` correspondiente en cada commit futuro.

---

## 3. Stack y mapa de rutas activas

- **Stack:** Next.js `16.5.3` (App Router, Turbopack, `cacheComponents`), React `19.3.1`, TypeScript `5`, Tailwind CSS `4.3.3`, `@vercel/analytics` (`2.0.1`), despliegue en Vercel desde `main`. Pipeline local de fotos en `scripts/analizar-fotos.mjs` (`sharp` + Gemini REST).
- **Rutas activas:**
  - `/` — Portada editorial (póster inmersivo + marcas oficiales bajo el pliegue).
  - `/ritmos` — Traductor editorial de ritmos 2D, recta de 100 m 1:1 y tarjeta 9:16 para Stories.
  - `/resultados` — Hoja oficial de marcas, próximos controles y galería en pista.
  - `/entrenos` — Archivo editorial de sesiones clave reales (sin calendario fijo).
  - `/colaborar` — Dossier profesional de colaboraciones y patrocinio.
- **Redirecciones permanentes:**
  - `/simulador` → `/ritmos`
  - `/marcas` → `/colaborar`

---

## 4. Índice de módulos (`/docs/`)

| Ficha | Módulo | Ruta / Alcance | Estado |
| --- | --- | --- | --- |
| [docs/01-portada.md](docs/01-portada.md) | Portada editorial | `/` | **Validado (Congelado V2.8)** |
| [docs/02-ritmos.md](docs/02-ritmos.md) | Traductor de ritmos | `/ritmos` (+ `/simulador`) | **En revisión (V2.9)** |
| [docs/03-entrenos.md](docs/03-entrenos.md) | Archivo de entrenos clave | `/entrenos` | **Validado (Vacío deliberado)** |
| [docs/04-resultados.md](docs/04-resultados.md) | Marcas, controles y galería | `/resultados` | **En revisión** |
| [docs/05-colaborar.md](docs/05-colaborar.md) | Dossier de colaboraciones | `/colaborar` (+ `/marcas`) | **En revisión** |
| [docs/06-admin.md](docs/06-admin.md) | Panel privado móvil | `/admin` (futuro) | **Pendiente** |
| [docs/07-acabado-lanzamiento.md](docs/07-acabado-lanzamiento.md) | Acabado y lanzamiento | Global / SEO / QA | **Pendiente** |
