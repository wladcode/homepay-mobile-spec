# Research: Rediseño visual — dirección "Cuaderno cálido"

**Fecha**: 2026-12-02 · **Spec**: [spec.md](./spec.md) · **Plan**: [plan.md](./plan.md)

> Reemplaza al research del 2026-11-27 (decisiones D1–D21 de la versión azul marino). Se conservan,
> reescritas aquí cuando siguen vigentes, las decisiones de diálogos propios, tope de 130 %, Excel con
> `xlsx-js-style`, PDF sin número de página y variables CSS generadas. Para no confundirlas con las
> decisiones D1–D4 de la spec, aquí se numeran **R1–R13**.

No quedó ningún "NEEDS CLARIFICATION" en el contexto técnico. Las incógnitas eran de implementación y
se resuelven abajo.

---

## R1. Guía visual única en `tema.ts` {#r1}

- **Decision**: reescribir `mobile/src/ui/tema.ts` con: `colores` (los 18 tokens exactos de la Tabla 1
  de la spec), funciones `mezclar(color, base, proporción)`, `rampaSeries(n)`, `textoSobre(color)`,
  `contraste(a, b)`, `argb(color)`, `colorMonto`, `colorDiferencia`, `colorSaldoLibre`, `colorAvance`;
  `tipografia` (7 niveles con familia, tamaño, interlineado y tamaño en PDF), `espacio` (escala
  `0·4·8·12·16·20·24·32·48`) y `medidas` con nombre (margen 20, entre secciones 32, etc.), `radio`
  (8, 12, 16, completo), `tactil = 48`, `icono` (24, 20, 48), `movimiento` (150, 200, 250 ms),
  `sombra` (una sola) y `variablesCss()`. Se borran `primario`, el azul de `acento` y todos los tokens
  viejos. Detalle en [contracts/guia-visual.md](./contracts/guia-visual.md).
- **Tonos derivados** (mezcla con `fondo`, FR-007):
  - `rampaSeries(n)`: `tinta` mezclada con `fondo` de 0,55 (periodo más antiguo) a 1,0 (más reciente).
    0,55 da `#827E79`, 3,77:1 sobre `fondo` (≥ 3:1 exigido por FR-008e y FR-043; 0,50 daría 3,25:1,
    demasiado justo, y 0,45 no llega).
  - `filaAlterna` del PDF: `fondo` (`#FAF7F2`) sobre la página blanca.
  - Velo detrás de diálogos y hojas: `tinta` al 40 % de opacidad.
- **Rationale**: es el lugar único que ya usan pantallas, PDF y Excel; cambiar sus valores y nombres
  propaga el rediseño, y los errores de tipo de TypeScript señalan cada uso del token borrado.
- **Alternatives considered**: mantener nombres viejos (`primario`, `texto`) con valores nuevos — se
  rechaza porque los nombres de la spec (`tinta`, `acento`, `superficieHundida`) son los que usa la
  tarjeta de referencia y la verificación; nombres distintos invitan a errores.

## R2. Fuentes incluidas: Fraunces e Inter {#r2}

- **Decision**:
  - Archivos TTF estáticos de las distribuciones oficiales (Google Fonts / repositorios de las
    fuentes, licencia SIL OFL 1.1), copiados a `mobile/assets/fonts/` con su `OFL-*.txt`:
    `Fraunces_72pt-SemiBold.ttf` (corte óptico de titulares, adecuado para 22–40 pt),
    `Inter_18pt-Regular.ttf`, `Inter_18pt-Medium.ttf`, `Inter_18pt-SemiBold.ttf` (corte para 12–17 pt).
  - Carga con `useFonts` de `expo-font` (ya instalado) en `app/_layout.tsx`, con
    `SplashScreen.preventAutoHideAsync()` de `expo-splash-screen` (ya instalado) hasta que cargan
    **o fallan**. Si fallan, la app sigue con la fuente del sistema (edge case "Fuente incluida no
    disponible") y nunca queda en blanco.
  - Cada nivel de `tipografia` declara `familia` (p. ej. `"Inter-SemiBold"`) y `pesoRespaldo`
    (`"600"`). `Texto` usa `fontFamily` y **no** `fontWeight` cuando la fuente cargó (en Android,
    `fontWeight` con una familia personalizada puede caer a otra fuente); si no cargó, usa
    `fontWeight` con la del sistema. El estado "fuentes listas" se expone desde el layout raíz.
  - Cifras tabulares con `fontVariant: ["tabular-nums"]` (Inter y Fraunces tienen `tnum`).
  - Títulos equilibrados con `textBreakStrategy="balanced"` en Android y `lineBreakStrategyIOS="push-out"`
    en iOS ("cuando el sistema lo permite").
  - **Fraunces 400 no se incluye**: ningún nivel lo usa; confirmado por el usuario y recogido en
    FR-011 (el máximo de 5 archivos incluye la fuente de íconos).
  - Marcadores de posición de los campos en `tintaSecundaria` (FR-032); `tintaTenue` solo para
    deshabilitado e ícono de estados vacíos (FR-043).
- **Rationale**: archivos locales = sin conexión (Principio V); `expo-font` funciona igual en Expo Go y
  en compilaciones propias, así que no cambia el flujo de pruebas de `quickstart.md`.
- **Alternatives considered**:
  - Plugin de configuración de `expo-font` (incrusta en compilación): no funciona en Expo Go, que es la
    herramienta de validación del proyecto.
  - Paquetes `@expo-google-fonts/fraunces` e `/inter`: dos dependencias nuevas para lo mismo que dos
    archivos copiados; la spec pide cargarlas "con lo que el proyecto ya tiene".
  - Fuente variable de Fraunces/Inter: React Native no expone ejes de variación de forma fiable.

## R3. Juego único de íconos de línea {#r3}

- **Decision**: usar **Material Symbols Outlined, peso 300** (licencia Apache 2.0). El archivo
  `MaterialSymbols_300Light.ttf` ya está en `node_modules/@expo-google-fonts/material-symbols/`
  porque lo instala `expo-symbols`; se **copia** a `assets/fonts/MaterialSymbolsOutlined-300.ttf` con
  su licencia y se carga con el mismo `useFonts`. Un componente propio `Icono` (`src/ui/Icono.tsx`)
  dibuja el glifo con `Texto` sin escalado (`allowFontScaling={false}`) a partir de un **mapa cerrado**
  `nombre → código` con los ~25 íconos que usa la app (barra inferior, chevrones, ⋯, filtros, avisos,
  estados vacíos, cerrar, marca de selección, buscar). Los códigos se toman de `symbols.json` del mismo
  paquete al implementar. Cada `Icono` interactivo recibe su nombre accesible desde el botón que lo
  contiene; los decorativos se ocultan al lector de pantalla.
- **Tamaños y trazo**: 24 pt (20 dentro de botones, 48 en estados vacíos). El peso 300 da un trazo de
  ~1,5–1,75 pt a 24 pt, el más cercano a "≈ 1,75" con un solo archivo, y es uniforme en todos los
  íconos (SC-016).
- **Rationale**: un solo juego idéntico en Android e iOS, sin dependencias nuevas, que funciona en
  Expo Go, y el archivo se puede comprobar en la tarjeta de referencia.
- **Alternatives considered**:
  - `SymbolView` de `expo-symbols`: en iOS dibuja SF Symbols y en Android Material Symbols → dos juegos
    distintos, contra FR-015 y SC-016.
  - `react-native-svg` + Lucide/Phosphor: dos dependencias nuevas (Principio I).
  - `@expo/vector-icons`: dependencia nueva, y sus juegos de línea no tienen grosor uniforme.
  - Importar el paquete transitivo desde el código: frágil (desaparece si `expo-symbols` cambia su
    dependencia) y lo marcaría el lint; copiar el archivo lo deja fijo en el repositorio.

## R4. Fuentes dentro del PDF (D4) {#r4}

- **Decision**: un script de desarrollo `mobile/scripts/fuentes-pdf.mjs` (Node, sin dependencias de npm)
  genera `src/exportar/fuentesPdf.ts`, que exporta las reglas `@font-face` con las fuentes en base64:
  Fraunces 600, Inter 400 e Inter 600 (el PDF no usa Inter 500). Antes de codificarlas se recortan a un
  **subconjunto latino** (U+0020–007E, U+00A0–00FF y la puntuación que usa la app: – — ‘ ’ “ ” • … ‹ ›)
  con `pyftsubset` de fontTools, que se usa solo en la máquina del desarrollador y no entra al
  proyecto. El archivo generado lleva el aviso "generado; no editar", se excluye del lint y se
  regenera solo si cambian las fuentes.
- **Rationale**: `expo-print` dibuja el HTML en un WebView sin acceso a los archivos de la app; la única
  forma sin red y sin dependencias de que use Fraunces e Inter es incrustarlas. El subconjunto latino
  cubre todo el español de Ecuador (tildes, ñ, ü, ¿ ¡) y deja cada fuente en decenas de KB en lugar de
  cientos, para que el JS y el tiempo de exportar no crezcan de forma notable.
- **Alternatives considered**:
  - Leer los TTF en tiempo de ejecución con `expo-asset` + `expo-file-system`: `expo-asset` sería una
    dependencia directa nueva.
  - TTF completos: ~1,5 MB extra en el paquete JS y en cada HTML que se imprime.
  - Fuentes del sistema en el PDF: lo rechaza D4.
- **Riesgo**: si el usuario escribe en una descripción un carácter fuera del subconjunto (p. ej. un
  emoji), el WebView usa una fuente del sistema solo para ese carácter; el contenido no cambia.

## R5. Recoloreado de categorías predeterminadas sin cambiar la versión (FR-010, D1) {#r5}

- **Decision**:
  - `modelo.ts`: `TIPOS_PREDETERMINADOS` con los colores de la Tabla 2; `PALETA_COLORES` pasa a los
    6 colores de la Tabla 2; nueva constante `COLORES_FABRICA_ANTERIORES`
    (`necesarios → #2E7D32`, `no-necesarios → #EF6C00`, `pago-deudas → #C62828`,
    `servicios-basicos → #1565C0`, `otros → #546E7A`).
  - `respaldo.ts`: función pura e idempotente `actualizarColoresFabrica(tipos)`: para cada tipo con
    `predeterminado === true` cuyo `id` está en la tabla y cuyo `color` (sin distinguir mayúsculas) es
    **exactamente** el anterior, devuelve el tipo con el color nuevo. **No cambia `modificado`** ni
    ningún otro campo. Todo lo demás se devuelve igual.
  - Se aplica en `cargarDatos` (después de `migrarDatos`) y en `combinar` a los tipos del respaldo
    entrante. Los datos locales ya llegan actualizados desde la carga.
  - Regla de color al combinar: en `combinar`, para un tipo predeterminado presente en ambos lados, si
    el registro ganador tiene un color de fábrica (anterior o nuevo de ese `id`) y el perdedor tiene un
    color que no es de fábrica, el resultado conserva el color del perdedor (el del usuario). El
    resto del registro ganador no cambia.
  - `VERSION_ESQUEMA` sigue en 2. `validarRespaldo` ya acepta cualquier texto como color, así que un
    respaldo nuevo se restaura en la versión anterior de la app (FR-002).
- **Rationale**: no hay cambio de esquema, solo de valores; una función aparte deja `migrarDatos` con
  su significado (cambio de versión) y es fácil de probar. No tocar `modificado` evita que un color de
  fábrica "gane" por ser más reciente al combinar.
- **Alternatives considered**:
  - Subir a v3 con migración: lo descartó el usuario (Clarifications 2026-12-01) porque rompería el
    intercambio de respaldos con la versión anterior.
  - Recolorear siempre las predeterminadas: pisaría colores elegidos por el usuario (FR-002).
  - Recolorear solo en pantalla, sin guardar: el PDF/Excel y los respaldos mostrarían colores distintos;
    además dos fuentes de verdad.
- **Caso aceptado**: si el usuario eligió a mano exactamente el color de fábrica anterior, no se puede
  distinguir y se recolorea; es lo que dice la spec ("exactamente su color de fábrica").

## R6. Componentes de `src/ui/` {#r6}

- **Decision**: 7 componentes nuevos, cada uno ligado a un requisito, y los existentes adaptados:

  | Componente | Requisito | Notas |
  |------------|-----------|-------|
  | `Icono` | FR-015 | R3 |
  | `CifraProtagonista` | FR-017, FR-012 | `adjustsFontSizeToFit`, `numberOfLines={1}`, `minimumFontScale = 22/40`; un solo elemento accesible "Rótulo: $monto" |
  | `BarraAvance` | FR-017 | barra de 6 pt sobre `superficieHundida`; color con `colorAvance(estado)` |
  | `Segmentado` | FR-018 | `ScrollView` horizontal solo si no cabe; `accessibilityRole="tab"` + `selected` |
  | `TiraMeses` | FR-018 | `ScrollView` horizontal; al montar centra el mes elegido (`scrollTo` tras `onLayout`); modo múltiple |
  | `FiltrosPlegables` | FR-019 | fila con `Icono` de filtro, resumen en 1 línea con "…", marcador si hay filtro activo, `accessibilityState.expanded` |
  | `MenuOpciones` | FR-031 | hoja emergente con `Modal` transparente; opciones con estado deshabilitado; atrás o tocar fuera la cierran sin acción |
  | `EstadoVacio` (renombra `SinDatos`) | FR-028 | ícono 48 en `tintaTenue` + frase; mantiene `MENSAJE_SIN_DATOS` |

  Adaptados: `Texto` (7 niveles), `Boton` (variantes `principal`, `secundario`, `destructivo`, `enlace`;
  `cargando` se conserva), `BotonIcono` (recibe un nombre de `Icono`), `Chip`, `Campo` (48 pt),
  `Aviso` (tipos advertencia, error, informativo con ícono), `Total`, `Tabla`, `Tarjeta` (sin sombra,
  borde `borde`), `Monto`, `Barras` (rampa nueva), `SelectorAnio` ("‹ 2026 ›" con `Icono`),
  `SelectorItem`, `dialogo` (superficie, radio 16, sombra, destructivo en `error`).
- **Rationale**: cada pieza nueva aparece en 2 o más pantallas o la define la spec como componente;
  ninguna existe en React Native.
- **Alternatives considered**: librerías de UI (segmentado, bottom sheet): dependencias nuevas.

## R7. Estados, respuesta al toque y movimiento (FR-024 a FR-026) {#r7}

- **Decision**:
  - Presionado: `Pressable` con estilo en función de `pressed`: escala 0,97 y fondo un paso más
    oscuro (`acentoOscuro` o `superficieHundida`), aplicado al instante (≤ 150 ms cumplido sin animar).
  - "Reducir movimiento": `useReducedMotion()` de Reanimated (ya instalado); si está activo, no hay
    escala, solo el cambio de fondo.
  - Transiciones de filtros, menú, diálogos y hojas: `entering`/`exiting` de Reanimated
    (`FadeIn`/`FadeOut`, `SlideInDown`/`SlideOutDown`) con `movimiento.normal = 200 ms` y
    `.reduceMotion(ReduceMotion.System)`. Los `Modal` usan `animationType="none"` para que la
    duración la controle la app (las del sistema pasan de 250 ms).
  - Deshabilitado: `superficieHundida` + `tintaTenue` y `disabled` real en `Pressable`.
  - Área táctil 48: `minHeight/minWidth` o `hitSlop` hasta 48 × 48.
- **Rationale**: Reanimated ya está en el proyecto y respeta la preferencia del sistema; `Pressable`
  da el estado presionado sin estado propio.
- **Alternatives considered**: `Animated` de React Native con `AccessibilityInfo` manual — más código
  para lo mismo.

## R8. Datos derivados y textos nuevos de presentación {#r8}

- **Decision**:
  - `avancePresupuesto(realCentavos, proyectadoCentavos)` en `calculos.ts` → `null` si el proyectado
    total es 0 o no hay presupuesto; si no, `{ porcentaje: Math.trunc(real * 100 / proyectado),
    estado }` con `estado` = `"superado"` si `real > proyectado`, `"atencion"` si
    `real * 100 >= proyectado * 80`, y `"bien"` en otro caso: exactamente los umbrales de `avisoTipo`
    (FR-020 de 001). Con enteros en centavos, 79,9 % → 79 y "bien"; 100,4 % → 100 y "superado".
  - Texto de la línea: `` `${porcentaje} % del presupuesto de ${nombreMes}` `` con el nombre de mes en
    minúsculas de la lista que ya tiene `fechas.ts` ("diciembre").
  - `resumenFiltros(...)` en el archivo nuevo `src/logica/filtros.ts` (no en `reportes.ts`, para
    no alterar su huella): arma "Mes · Diciembre · Todos los tipos · Gastos y
    reposiciones" a partir de los mismos valores de filtro que ya usa la pantalla. Categoría: "Todos
    los tipos", el nombre o "N tipos". Reposición: "Gastos y reposiciones", "Solo gastos" o "Solo
    reposiciones". También devuelve si hay algún filtro distinto de "Todos" (marcador).
  - "1 ítem" / "N ítems" en Catálogo: expresión en la pantalla con `itemsDeTipo` existente.
- **Rationale**: lógica pura con pruebas en `src/logica/` (CLAUDE.md); nada se guarda.

## R9. PDF y Excel {#r9}

- **Decision**: ver [contracts/presentacion-exportados.md](./contracts/presentacion-exportados.md).
  PDF: página blanca, encabezado con "HomePaymentControl" en Fraunces y línea de 1 pt `acento`, `h1`
  en Fraunces, tabla en Inter con `tabular-nums`, `th` en `tinta` sobre `superficieHundida` repetido
  por página (`thead { display: table-header-group }`), filas alternas `fondo`, total en Fraunces con
  línea `borde`, pie solo con la fecha. Excel: fuente estándar; encabezados en negrita blanco sobre
  `tinta`; colores de montos desde `colorMonto`/`colorDiferencia`; total en negrita con borde superior.
- **Rationale**: misma estructura que la versión actual; solo cambian valores y fuentes.

## R10. Splash, ícono y barra de estado (FR-039) {#r10}

- **Decision**: `app.json` → `expo-splash-screen.backgroundColor = #FAF7F2`;
  `android.adaptiveIcon.backgroundColor = #FAF7F2`; `userInterfaceStyle: "light"` se mantiene.
  `splash-icon.png`, `icon.png`, `android-icon-foreground.png`, `android-icon-background.png` e
  `icon.json` se recolorean conservando el mismo dibujo y canal alfa: símbolo en `acento`, fondo crema
  (originales actuales guardados en `linea-base/`). `StatusBar style="dark"`.
  `android-icon-monochrome.png` no cambia (el sistema lo tiñe).
- **Rationale**: FR-039 pide los mismos dibujos con colores nuevos; solo se ve en una compilación nueva.

## R11. Accesibilidad (FR-043 a FR-045) {#r11}

- **Decision**: títulos con `accessibilityRole="header"`; cifra, totales y avisos con `accessible` y
  `accessibilityLabel` combinado ("Total del día: $45,00"); `BotonIcono` exige `etiqueta`;
  menú "Más opciones de <categoría>"; `FiltrosPlegables` anuncia resumen y `expanded`; `Segmentado`
  anuncia la opción seleccionada. Las pruebas de `tema.test.ts` verifican por cálculo los contrastes
  de la Tabla 1, la rampa (≥ 3:1), `textoSobre` en la Tabla 2 y los no textuales (≥ 3:1).
- **Rationale**: piezas de React Native, sin dependencias; los contrastes se prueban en código y la
  persona no técnica los comprueba con la tarjeta de referencia.

## R12. Navegación: cabeceras y barra inferior (FR-016, FR-029) {#r12}

- **Decision**: en `Tabs` (`expo-router/js-tabs`) y `Stack`: `headerStyle` en `fondo` sin sombra,
  `headerTitle` con `Texto nivel="tituloPantalla"` (Fraunces), `headerRight: SelectorAnio` en Día,
  Presupuesto, Dashboard y Reportes, y `headerRight: undefined` en Ajustes. Barra inferior:
  `tabBarIcon` con `Icono` y píldora `acentoSuave` detrás cuando `focused`; `tabBarLabel` con `Texto`
  del tamaño de `etiqueta` sin mayúsculas y `numberOfLines={2}` (D3). La flecha atrás de las pantallas
  apiladas sigue siendo la nativa, teñida en `tinta`.
- **Rationale**: opciones nativas de Expo Router; no se reescribe la navegación (fuera de alcance).

## R13. Verificación y no regresión {#r13}

- **Decision**:
  - Huella SHA-256 de `reportes.ts`, `dinero.ts`, `fechas.ts` y `validaciones.ts`: debe coincidir
    exactamente antes y después (ninguno de los cuatro se edita; `resumenFiltros` va en `filtros.ts`).
  - Todas las pruebas existentes de `tests/logica/` pasan sin editarse.
  - Comparación de PDF y Excel de antes y después con la muestra de quickstart (mismo texto y mismas
    celdas; solo cambian estilos).
  - Búsquedas: `#[0-9A-Fa-f]{6}` fuera de `tema.ts`/`modelo.ts`/`fuentesPdf.ts`; emojis y
    ◀ ▶ ↑ ↓ ← ℹ ✓ ✕ en `app/` y `src/ui/`; `colores.primario`; `<Text` fuera de `Texto.tsx`;
    `Alert.alert` en `app/`.
- **Rationale**: Principio IV y SC-030 a SC-033.
