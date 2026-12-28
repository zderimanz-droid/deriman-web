# SPEC.md — Deriman Santos Santana (Web Oficial V2)

Documento normativo de identidad, tono, dirección visual y arquitectura técnica para el proyecto `deriman-web`. Ninguna implementación ni texto público puede contradecir estas reglas.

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

## 2. Tono, voz, perspectiva y veracidad

- **Estilo**: Cercano, divulgativo, editorial y con cero ego. Nunca usar frases chulas, de vacile ni de derrota («¿cuánto aguantarías?», «te saca X metros de paliza», etc.).
- **Voz cercana en singular (`tú / tu / te`) en español natural de Canarias**:
  - Cuando la web se dirige a una persona navegando en su móvil, usar siempre **singular cercano (`tú / tu / te`)** en español natural de Canarias (por ejemplo: *"Elige tu ritmo"*, *"Toca cualquier marca"*, *"Ver 100 metros a velocidad real"*).
  - **Prohibido** usar `vosotros`, `os`, `vuestro` o conjugaciones de segunda persona del plural peninsular, y evitar el plural frío (`ustedes / elijan / metan`) en botones, etiquetas o inputs individuales.
  - En `/colaborar`, mantener un tono profesional cercano dirigido a marcas y equipos.
- **Perspectiva de atleta (obligatoria — nunca entrenador)**:
  - Deriman habla siempre desde su experiencia como **atleta en activo**, nunca desde el rol de entrenador.
  - **Sí puede** compartir sensaciones, datos reales, aprendizajes de competición y lo que a él le funciona en pista y en su día a día (en español de Canarias, tono cercano y sin dar lecciones).
  - **Nunca** prescribe entrenamientos, ni pauta series, ni calcula planes o ritmos de entrenamiento para el visitante. El simulador es exclusivamente una comparativa visual divulgativa de ritmos de competición y `/entrenos` documenta únicamente sesiones propias de Deriman.
- **Cero jerga informática en la cara pública**:
  - No mencionar `datos.json`, `Three.js`, `StarWorkout`, `contrato servidor` ni terminología técnica de programación en textos visibles al visitante (salvo una breve mención humana en el bloque plegable «Sobre el proyecto» en `/resultados`).
- **Honestidad deportiva estricta**:
  - **Prohibido** proclamar objetivos futuros como seguros (no escribir *"persiguiendo la mínima"*, *"rumbo a..."* ni asegurar clasificaciones o marcas futuras).
  - Los próximos eventos sin confirmación oficial se muestran siempre con estado honesto (`Por confirmar` o `En preparación`).
- **Cero invención**:
  - **Prohibido** inventar marcas, fechas, sedes, entrenamientos, testimonios, patrocinadores o métricas de redes sociales.
  - Todo dato mostrado proviene exclusivamente de `src/data/datos.json` o de una fuente externa oficial verificada.

---

## 3. Dirección visual — Editorial Deportiva Clara (On Running / Nike)

Estética deportiva luminosa, limpia, espaciosa y directa, pensada primero para móvil y navegación tipo App.

### Paleta estricta
- **Fondo principal**: blanco hueso limpio (`#F6F6F3`).
- **Superficies / tarjetas**: blanco puro (`#FFFFFF`) con esquinas redondeadas limpias (`rounded-2xl`) y bordes muy suaves (`#E6E6E1`).
- **Texto**:
  - Principal: negro tinta (`#0B0D10`).
  - Secundario: gris sobrio (`#5A606B`).
- **Acentos deportivos (uso contenido)**:
  - **Azul pista Anoeta (`#1E5EFF`)**: acciones principales, pestaña activa y elementos destacados de interacción.
  - **Amarillo marcador (`#F5C518` / `#E5B300`)**: uso puntual únicamente para resaltar la MMP (`8:22.07`) y detalles de cronómetro.

### Principios de composición y prohibiciones
- Mucho espacio en blanco (aire generoso entre bloques y secciones).
- Prohibidas cajas estilo terminal oscura, degradados morados, brillos neón, muros de texto, placeholders de foto vacíos o jerga de programación en interfaz pública.
- Tipografía:
  - **Titulares y cifras grandes**: `Barlow Condensed` (600, 700, 800).
  - **Cuerpo y lectura**: `Inter` (400, 500, 600).
  - **Marcas, ritmos, cronómetros y parciales**: `JetBrains Mono` (400, 500, 600) con `tabular-nums`.

---

## 4. Arquitectura V2 (Rutas tipo App)

### 4.1. Navegación tipo App (`Navbar`)
- **Barra superior fija y ligera** (una sola fila): `DERIMAN` en tipografía condensada a la izquierda; en escritorio enlaces centrales (`Inicio`, `Ritmos`, `Resultados`, `Entrenos`); a la derecha un botón discreto en píldora para `Colaborar` (`/colaborar`).
- **Barra inferior flotante en móvil**: fija en la base con fondo translúcido claro (`bg-white/90 backdrop-blur-md`), sombra sutil y safe area inferior (`env(safe-area-inset-bottom)`), con 4 pestañas con icono minimalista y etiqueta corta: `Inicio` (`/`), `Ritmos` (`/ritmos`), `Resultados` (`/resultados`) y `Entrenos` (`/entrenos`).

### 4.2. Portada (`/`)
- **Hero minimalista**: nombre grande (`DERIMAN SANTOS`), una línea de contexto (`3000 m obstáculos · Sub-23 · Gran Canaria / Valencia · Tenerife CajaCanarias`), una frase breve y humana en primera persona, acceso editorial directo a `/ritmos` visible sin hacer scroll en móvil («¿A cuánto va la pista? Tradúcelo a tu ritmo →») y foto editorial solo si existe en `media.json`.
- **Marcas interactivas**: las 3 marcas reales (`8:22.07` MMP, `8:58`, `14:58`) en tarjetas limpias; al tocar cualquiera se despliega su desglose (ritmo/km, velocidad media en km/h, paso cada 100 m y por vuelta de 200 m o 400 m) junto a un botón directo para abrir esa prueba en `/ritmos`.
- **Accesos rápidos limpios** hacia `/resultados` y `/entrenos`.

### 4.3. Traductor Editorial de Ritmos (`/ritmos` + redirección desde `/simulador`)
- Experiencia 2D ligera 100 % HTML/CSS/SVG sin librerías 3D, diseñada mobile-first y con cero ego: el visitante primero entiende **su propio ritmo** con equivalencias cotidianas positivas y después lo ve situado en la misma escala junto a referencias urbanas, las marcas de Deriman y la élite mundial.
- **Bloque 1 — Tu ritmo**: botones rápidos (`6:30/km`, `5:30/km`, `5:00/km`, `4:15/km`, `3:45/km`) + deslizador suave (`7:30/km` a `2:45/km`), mostrando al instante km/h, paso por 100 m y equivalencia cotidiana real.
- **Bloque 2 — Prueba y Regla Urbana (`5` a `25 km/h`)**: selector de 1 prueba a la vez (`3.000 m PC`, `3.000 m Obstáculos`, `5.000 m`) con contexto cotidiano, hitos urbanos (`6 km/h` caminar rápido, `16 km/h` bici urbana, `20 km/h` patinete / tope de cinta) y 3 marcadores diferenciados (**Tú**, **Deriman**, **Élite**) sin solapamientos en móvil.
- **Bloque 3 — Recta real de 100 metros (1:1)**: 3 carriles rectos horizontales animados con `requestAnimationFrame` a velocidad real 1:1 con cronómetro y tiempos de llegada exactos.
- **Bloque 4 — Tarjeta editorial 9:16 para Stories**: campo opcional `@usuario`, vista previa en vivo en Canvas (`1080×1920`) con colores 100 % consistentes con la regla y botón «Descargar tarjeta para mi Story».

### 4.4. Resultados (`/resultados`)
- Hoja oficial clara de marcas verificadas, 6º puesto del Campeonato de España sub-23 2026, bloque de próximos controles (`Enero 2027 · Valencia · Por confirmar`) y galería editorial «En pista» con lightbox cuando existan fotos en `media.json`.
- Bloque final discreto y plegable («Sobre el proyecto») indicando en 2 líneas que la web y sus herramientas interactivas las desarrolla el propio Deriman como estudiante de Informática.

### 4.5. Entrenos (`/entrenos`)
- Espacio humano y claro donde se irán publicando entrenamientos clave de cada bloque, manteniendo bloqueados los parciales antes de competir hasta cruzar meta. Preparado para sincronizar con Intervals.icu desde servidor en la siguiente fase (sin exponer GPS ni claves).

### 4.6. Dossier de colaboraciones y patrocinio (`/colaborar` + redirección desde `/marcas`)
- Estética editorial clara abierta a marcas canarias, nacionales e internacionales con datos reales verificados: calificación oficial de alto rendimiento, marcas con fecha, demografía (90% España, Las Palmas #1, Valencia #2, 18-34), Stories (`835 views / 87 likes`) y Reel de Anoeta (`14.106 views`, `93,9%` no seguidores, `37,5%` skip rate) con fuente y fecha (`Instagram Insights · Dic 2026`), propuesta abierta sin paquetes cerrados y contacto directo `zderimanz@gmail.com`.

---

## 5. Convenciones internas de archivos

- `src/types/athlete.ts`: contratos TypeScript del dominio (`AthleteProfile`, `RaceResult`, `UpcomingControl`, `StarWorkout`, `BrandMetrics`, `AthleteSiteData`).
- `src/data/datos.json`: única fuente local de datos reales verificados.
- `public/recursos/`: carpeta destinada a recursos fotográficos reales del atleta.
