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

- **Estilo**: Cercano, editorial, deportivo y directo, sin postureo ni épica artificial.
- **Español de Canarias obligatorio** en todos los textos dirigidos a la audiencia:
  - Usar siempre **ustedes / les / sus** (por ejemplo: *"comparen su ritmo"*, *"les muestro"*, *"guarden su tarjeta"*).
  - **Prohibido** usar `vosotros`, `os`, `vuestro` o conjugaciones de segunda persona del plural peninsular.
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
- **Barra superior fija y ligera** (una sola fila): `DERIMAN` en tipografía condensada a la izquierda; en escritorio enlaces centrales (`Inicio`, `Pista 3D`, `Resultados`, `Entrenos`); a la derecha un botón discreto en píldora para `Marcas` (`/marcas`).
- **Barra inferior flotante en móvil**: fija en la base con fondo translúcido claro (`bg-white/90 backdrop-blur-md`), sombra sutil y safe area inferior (`env(safe-area-inset-bottom)`), con 4 pestañas con icono minimalista y etiqueta corta: `Inicio` (`/`), `Pista 3D` (`/simulador`), `Resultados` (`/resultados`) y `Entrenos` (`/entrenos`).

### 4.2. Portada (`/`)
- **Hero minimalista**: nombre grande (`DERIMAN SANTOS`), una línea de contexto (`3000 m obstáculos · Sub-23 · Gran Canaria / Valencia · Tenerife CajaCanarias`) y una frase breve y humana en primera persona (máximo 2 líneas). Sin cajas vacías de placeholder fotográfico.
- **Tarjeta protagonista (CTA)**: invitación directa a `/simulador` (Pista 3D Interactiva de 200 m y 400 m).
- **Marcas interactivas**: las 3 marcas reales (`8:22.07` MMP, `8:58`, `14:58`) en tarjetas limpias; al tocar cualquiera se despliega su desglose (ritmo/km, velocidad media en km/h, paso cada 100 m y por vuelta de 200 m o 400 m) junto a un botón directo para abrir esa prueba en `/simulador`.
- **Accesos rápidos limpios** hacia `/resultados` y `/entrenos`.

### 4.3. Simulador 3D Multi-Pista (`/simulador`)
- Construido con geometría procedural ligera en `three` + `OrbitControls` (carga cliente sin SSR, optimizada para móvil y navegador embebido de Instagram).
- **3 modos de prueba vinculados a marcas reales**:
  1. **200 m Cubierta · 3000 m PC** (`8:22.07`, 15 vueltas): óvalo de 200 m con peralte real en curvas, 6 calles con líneas blancas nítidas e iluminación sobria de pabellón cubierto.
  2. **400 m Aire Libre · 3000 m Obstáculos** (`8:58`, 7,5 vueltas): óvalo plano de 400 m, 8 calles, con 4 vallas de obstáculos modeladas en 3D, ría interior con agua, iluminación de estadio al aire libre y botón **«Ver obstáculo»** con cotas reales desde la perspectiva del atleta (91,4 cm rígida, foso de 3,66 m, 28 vallas y 7 rías a `2:59/km`).
  3. **400 m Aire Libre · 5000 m** (`14:58`, 12,5 vueltas): óvalo plano de 400 m al aire libre.
- **Personalización de superficie en tiempo real**: *Azul Anoeta* (`#1E5EFF`), *Tartán Rojo Clásico* (`#C84B31`), *Azul Olímpico* (`#0284C7`) y *Grafito Técnico* (`#2B303A`).
- **Comparador visual divulgativo**: el visitante elige 5K o 10K y su tiempo (o un preset rápido); proyección a la prueba elegida con Peter Riegel ($T_2 = T_1 \cdot (D_2 / D_1)^{1.06}$) únicamente como referencia visual de pista. Simulación animada con Play/Pausa, Reiniciar, velocidades (`1x`, `5x`, `15x`), cámaras rápidas, cronómetro, vuelta actual, ventaja en metros y vuelta exacta del doblaje.
- **Exportación para Stories (9:16)** en Canvas cliente (`1080×1920` PNG) con estética clara On/Nike, color de pista elegido, dato real de la comparativa y firma `@deriman.snt`.

### 4.4. Resultados (`/resultados`)
- Hoja oficial clara de marcas verificadas, 6º puesto del Campeonato de España sub-23 2026 y bloque de próximos controles (`Enero 2027 · Valencia · Por confirmar`).
- Bloque final discreto y plegable («Sobre el proyecto») indicando en 2 líneas que la web y el simulador 3D los desarrolla el propio Deriman como estudiante de Informática.

### 4.5. Entrenos (`/entrenos`)
- Espacio humano y claro donde se irán publicando entrenamientos clave de cada bloque, manteniendo bloqueados los parciales antes de competir hasta cruzar meta. Preparado para sincronizar con Intervals.icu desde servidor en la siguiente fase (sin exponer GPS ni claves).

### 4.6. Media Kit (`/marcas`)
- Estética editorial clara orientada a marcas canarias con datos reales verificados: calificación oficial de alto rendimiento, marcas con fecha, demografía (90% España, Las Palmas #1, Valencia #2, 18-34), Stories (`835 views / 87 likes`) y Reel de Anoeta (`14.106 views`, `93,9%` no seguidores, `37,5%` skip rate) con fuente y fecha (`Instagram Insights · Dic 2026`), propuesta abierta en español de Canarias y contacto directo `zderimanz@gmail.com`.

---

## 5. Convenciones internas de archivos

- `src/types/athlete.ts`: contratos TypeScript del dominio (`AthleteProfile`, `RaceResult`, `UpcomingControl`, `StarWorkout`, `BrandMetrics`, `AthleteSiteData`).
- `src/data/datos.json`: única fuente local de datos reales verificados.
- `public/recursos/`: carpeta destinada a recursos fotográficos reales del atleta.
