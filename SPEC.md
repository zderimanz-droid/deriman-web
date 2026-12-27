# SPEC.md — Deriman Santos Santana (Web Oficial V1)

Documento normativo de identidad, tono, dirección visual y arquitectura técnica para el proyecto `deriman-web`. Ninguna implementación ni copia de texto puede contradecir estas reglas.

---

## 1. Identidad del atleta

- **Nombre**: Deriman Santos Santana.
- **Disciplina principal**: Atleta sub-23 español de 3000 m obstáculos.
- **Origen y base de entrenamiento**: Natural de Las Palmas de Gran Canaria; residente y entrenando en Valencia.
- **Club**: Tenerife CajaCanarias.
- **Reconocimiento oficial**: Deportista canario de alto rendimiento con calificación oficial.
- **Formación**: Estudiante de Ingeniería Informática.
- **Contacto y redes**:
  - Email: `zderimanz@gmail.com`
  - Instagram y TikTok: `@deriman.snt`

---

## 2. Tono, voz y veracidad

- **Estilo**: Sobrio, directo y cercano, sin postureo ni épica artificial.
- **Español de Canarias obligatorio** en todos los textos dirigidos a la audiencia:
  - Usar siempre **ustedes / les / sus** (por ejemplo: *"prueben su ritmo"*, *"les muestro"*, *"compartan su tarjeta"*).
  - **Prohibido** usar `vosotros`, `os`, `vuestro` o conjugaciones de segunda persona del plural peninsular.
- **Honestidad deportiva estricta**:
  - **Prohibido** proclamar objetivos futuros como seguros (no escribir frases como *"persiguiendo la mínima"*, *"rumbo a..."* ni asegurar clasificaciones o marcas futuras).
  - Los próximos eventos sin confirmación oficial deben mostrarse siempre con estado honesto (`Por confirmar` o `En preparación`).
- **Cero invención**:
  - **Prohibido** inventar marcas, fechas, sedes, entrenamientos, testimonios, patrocinadores o métricas de redes sociales.
  - Todo dato mostrado en la web debe provenir exclusivamente de `src/data/datos.json` o de una fuente externa oficial verificada (como la API de Intervals.icu en servidor).

---

## 3. Dirección visual anti-IA (Regla 85 / 10 / 5)

Estética técnica inspirada en **hoja de cronometraje oficial** y **marcador de estadio**.

### Paleta estricta
- **85% — Base neutra oscura**:
  - Fondo principal: `#090B0E`
  - Superficies / paneles: `#12161E`
  - Separadores y contenedores con bordes finos de `1 px` y texto blanco limpio de alto contraste.
- **10% — Azul pista Anoeta (`#1E5EFF`)**:
  - Reservado exclusivamente a la pista 3D y a estados activos / foco de interacción.
- **5% — Amarillo ría / marcador (`#F5C518`)**:
  - Uso quirúrgico únicamente para énfasis de alto valor: MMP (mejor marca personal) y cronómetro.

### Prohibiciones visuales
- Prohibidos degradados morados o arcoíris.
- Prohibidos brillos neón, `box-shadow` luminosos o glassmorphism genérico.
- Prohibidas tarjetas flotantes genéricas de plantilla SaaS o estética gaming.

### Tipografía
- **Cifras grandes y encabezados numéricos**: tipografía sans condensada.
- **Marcas, cronos, ritmos y parciales**: tipografía monoespaciada con numerales tabulares (`font-variant-numeric: tabular-nums`) para alineación vertical estricta en tablas y relojes.

---

## 4. Arquitectura V1

### 4.1. Portada (`/`)
- Presentación sobria con foto real (usar un placeholder limpio y técnico hasta añadir fotografías definitivas en `public/recursos/`).
- Tres marcas oficiales verificadas traducidas a ritmo por kilómetro (`min/km`):
  - `3000 m pista corta` (`8:22.07`, MMP)
  - `3000 m obstáculos` (`8:58`, récord de Canarias)
  - `5000 m` (`14:58`)
- Acceso directo al simulador 3D multi-pista (200 m cubierta y 400 m aire libre).

### 4.2. Protagonista V1 — Motor Paramétrico Multi-Pista 3D (200 m y 400 m)
- **Motor paramétrico multi-pista ligero en Three.js**, construido con geometría procedural optimizada para cargar rápido en móvil dentro del navegador embebido de Instagram (sin modelos pesados ni texturas voluminosas).
- **Dos configuraciones reglamentarias vinculadas a marcas reales**:
  - **Pista Corta de 200 m (cubierta con peralte)**: vinculada a la MMP de `3000 m pista corta` (`8:22.07`, ritmo `2:47/km`).
  - **Pista de 400 m (aire libre plana)**: vinculada al `3000 m obstáculos` (`8:58`, ritmo `2:59/km`, con vallas y ría) y al `5000 m` (`14:58`, ritmo `3:00/km`).
- **Personalización de pistas**:
  - Selector de superficie real: *Azul Anoeta*, *Tartán Rojo Clásico*, *Azul Olímpico* y *Grafito Técnico*.
  - Selector de entorno: cubierta / aire libre.
- **Comparativa matemática**: proyecta el ritmo de un corredor popular (a partir de su marca en **5K o 10K**) a la prueba seleccionada mediante la fórmula de **Peter Riegel**:
  $$T_2 = T_1 \cdot \left(\frac{D_2}{D_1}\right)^{1.06}$$
- **Exportación de tarjeta 9:16 para Stories** generada íntegramente en cliente mediante HTML5 Canvas, reflejando la pista, superficie y entorno elegidos por el usuario, sin backend de renderizado.

### 4.3. Historial de competiciones y próximos controles
- Historial en formato de **tabla oficial de resultados** (prueba, marca/puesto, fecha, sede y observaciones verificadas).
- Bloque de **próximos controles** (enero 2027 en Valencia) con estado honesto (`Por confirmar` / `En preparación`).

### 4.4. Entrenamientos estrella (preparado para Intervals.icu)
- Contrato tipado (`StarWorkout` en `src/types/athlete.ts`) preparado para conectarse a la API de **Intervals.icu** exclusivamente desde el servidor de Next.js (Route Handlers / Server Components).
- Reglas de seguridad y privacidad obligatorias cuando se conecte:
  - Filtrado por `tags` específicos para publicar solo sesiones seleccionadas.
  - **Nunca** exponer coordenadas GPS, polilíneas, rutas ni la API key en el cliente.
  - Uso de caché de servidor para evitar llamadas directas por visita.
  - Bloqueo automático (`visibility: 'locked'` + `unlockAt`) para ocultar parciales sensibles hasta una fecha post-competición.
- Traducción de métricas técnicas a lenguaje comprensible para corredores populares.

### 4.5. Bloque compacto Lab / Ingeniería
- Sección técnica breve que documenta **solo lo construido de verdad** en la web:
  1. Motor matemático de proyección (fórmula de Peter Riegel y conversión a ritmos y parciales de 200 m / 400 m).
  2. Motor paramétrico multi-pista 3D procedural en Three.js (200 m cubierta con peralte y 400 m aire libre con vallas y ría).
  3. Integración y contrato de servidor con Intervals.icu.

### 4.6. Ruta `/marcas` (Media Kit en vivo)
- Orientada principalmente a **marcas canarias** y colaboraciones afines al atletismo y la tecnología.
- Contenidos verificados:
  - Calificación oficial de deportista canario de alto rendimiento.
  - Marcas oficiales con fecha y contexto.
  - Demografía real de audiencia.
  - Métricas reales de Stories y Reels indicando siempre **fuente y fecha de consulta**.
  - **Propuesta abierta sin paquetes cerrados** ni tarifas prefabricadas, con contacto directo a `zderimanz@gmail.com`.

---

## 5. Convenciones de archivos y datos

- `src/types/athlete.ts`: contratos TypeScript del dominio (`AthleteProfile`, `RaceResult`, `UpcomingControl`, `StarWorkout`, `BrandMetrics`, `AthleteSiteData`).
- `src/data/datos.json`: única fuente local de datos reales verificados.
- `public/recursos/`: carpeta destinada a recursos fotográficos reales del atleta.
