# Research: Rediseño visual profesional

Stack, convenciones y estructura: los de [001/plan.md](../001-control-gastos-hogar/plan.md) y
[001/data-model.md](../001-control-gastos-hogar/data-model.md), sin cambios. Aquí solo se
resuelven las decisiones propias de la capa de presentación.

## Punto de partida (medido en el código actual)

| Hallazgo | Dato |
|----------|------|
| Ya existe un archivo de tema | `mobile/src/ui/tema.ts` con 13 colores y una escala de espaciado (4–24) |
| Tamaños de letra usados | 10 distintos (11, 12, 13, 14, 15, 16, 17, 18, 20, 22) escritos a mano en pantallas |
| Espaciados escritos a mano | ~50 valores literales (`gap: 8`, `paddingVertical: 6/7/10`…) fuera de la escala |
| Colores fuera del tema | `pdf.ts` (5 hex propios), `Aviso.tsx` (2 bordes), `Barras.tsx` (8 colores de series) |
| Colores de tipos de gasto | 15 hex en `src/datos/modelo.ts`: son **datos** (paleta de elección del usuario) → no se tocan |
| Modo oscuro | `app.json` fija `userInterfaceStyle: "light"` → se mantiene (spec: sin tema oscuro) |

## D1. Dónde vive el sistema visual ("variables CSS")

- **Decision**: una única fuente de verdad: `mobile/src/ui/tema.ts` (tokens de color,
  tipografía, espaciado, radios). Las pantallas la consumen como hoy vía `StyleSheet`. El PDF
  **genera variables CSS** (`:root { --color-primario: …; --texto-total: …; --espacio-m: … }`)
  a partir de esos mismos tokens, y toda su hoja de estilos usa solo `var(--…)`. El Excel lee los
  tokens que su formato admite (anchos, formatos numéricos).
- **Rationale**: React Native **no soporta variables CSS** (sus estilos son objetos JS, no CSS);
  el único lugar donde existen variables CSS reales es el HTML del PDF (`expo-print`). Generar
  las variables desde `tema.ts` cumple "definida en un único lugar" (FR-005/007/008) y "centraliza
  en variables CSS" sin duplicar valores ni añadir dependencias.
- **Alternatives considered**:
  - Archivo `.css` compartido → RN no lo interpreta sin librerías (NativeWind, etc.); rechazado:
    dependencia nueva.
  - Variables CSS escritas a mano en el PDF y tokens TS en la app → dos fuentes que se
    desincronizan; rechazado.

## D2. Paleta (azul marino + grises neutros, Clarificación 2)

- **Decision**: 9 colores base; los "suaves" (fondos de aviso, bordes, rampa de series) se
  **derivan** de un color base mezclándolo con blanco mediante una función de `tema.ts`, no se
  escriben como hex sueltos.

| Token | Valor | Uso | Contraste |
|-------|-------|-----|-----------|
| `primario` | `#1F3A5F` azul marino | Títulos de tabla, botón principal, barra de pestañas activa, totales | 11,6:1 sobre blanco |
| `acento` | `#2F6FB2` | Selección (chips activos), enlaces, foco | 5,1:1 sobre blanco |
| `texto` | `#1B1F24` | Texto principal | 16:1 |
| `textoSecundario` | `#5B6470` | Ayudas, notas, etiquetas | 5,9:1 sobre `fondo` |
| `fondo` | `#F5F6F8` | Fondo de pantalla | — |
| `superficie` | `#FFFFFF` | Tarjetas, tablas, campos (borde = `texto` al 18%) | — |
| `exito` | `#2E7D32` | Estados positivos (saldo libre ≥ 0) | 5,1:1 |
| `advertencia` | `#8A5A00` | "80% alcanzado" | 5,6:1 |
| `error` | `#B3261E` | Errores, "Presupuesto superado", botón eliminar | 6,5:1 |

- **Rationale**: continúa el azul actual (`#1565C0`) en versión más sobria; todos los textos
  superan AA (4,5:1) (FR-017). Derivar los tonos suaves mantiene la paleta limitada (FR-005/006).
- **Alternatives considered**: mantener `#1565C0` (demasiado saturado para "sobrio"); paleta con
  colores suaves escritos a mano (crecería sin control, como pasa hoy).

## D3. Colores de las series en los gráficos

- **Decision**: reemplazar los 8 colores de `COLORES_SERIE` por una **rampa del primario**
  (de claro a oscuro: la serie más antigua es la más clara, la más reciente es `primario`),
  generada por `tema.ts` según el número de series. El tono más claro de la rampa es
  `tono(primario, 0.6)` (`#79899F`, contraste 3,56:1 sobre `superficie` y 3,30:1 sobre `fondo`)
  para cumplir el 3:1 de los elementos no textuales (FR-017, D20); la rampa va de 0,6 a 1,0. La leyenda y el valor junto a cada barra se
  mantienen. Con una sola serie, cada barra sigue usando el color del tipo de gasto (dato).
- **Rationale**: las series son meses o años (ordenados en el tiempo), así que una rampa es la
  codificación natural y respeta FR-006; el valor en texto evita depender solo del color (FR-018).
- **Alternatives considered**: mantener 8 colores categóricos (rompe FR-006); usar los colores de
  tipos de gasto (confunde tipo con periodo).

## D4. Tipografía (Clarificación 3: fuente del sistema)

- **Decision**: sin `fontFamily` en la app (fuente del sistema: Roboto/San Francisco). En PDF,
  `font-family: -apple-system, Roboto, "Helvetica Neue", Arial, sans-serif` (ya usada hoy).
  Escala de 5 niveles en `tema.ts`:

| Nivel | App (pt) | PDF (pt) | Peso | Uso |
|-------|----------|----------|------|-----|
| `tituloPantalla` | 22 | 16 | 700 | Título de pantalla / reporte |
| `tituloSeccion` | 17 | 12 | 600 | Secciones, encabezados de tabla |
| `total` | 20 | 11 | 700 | Totales (siempre `primario`, cifras tabulares) |
| `normal` | 15 | 10 | 400 | Filas, campos, botones (botones con peso 600) |
| `secundario` | 13 | 9 | 400 | Ayudas, notas, metadatos, pie |

- **Rationale**: reduce de 10 a 5 tamaños (FR-007, SC-002); cifras tabulares
  (`fontVariant: ["tabular-nums"]`) para alinear montos (FR-010). La app respeta el tamaño de
  letra del sistema hasta 130% (tope con `maxFontSizeMultiplier`, ver D19).
- **Alternatives considered**: fuente incluida (descartada en Clarificación 3).

## D5. Espaciado y forma

- **Decision**: escala única `espacio = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32 }`
  (extiende la actual); radios `{ s: 6, m: 10 }`; altura mínima tocable 44 pt (FR-017). Todo
  `padding/margin/gap` de pantallas y `src/ui` usa solo estos tokens.
- **Rationale**: la escala ya existe y se usa parcialmente; extenderla es el cambio mínimo.

## D6. Componentes de presentación compartidos

- **Decision**: completar los pocos componentes de `src/ui/` ya existentes (`controles.tsx`,
  `Monto`, `Aviso`, `SinDatos`, `Barras`) y agregar solo los imprescindibles para la jerarquía:
  `Tarjeta`, `FilaTabla`/`EncabezadoTabla` (en `Tabla.tsx`) y `Total`. **No se crea un
  componente de título de pantalla**: los títulos de pantalla los pone hoy la navegación
  (cabeceras de Expo Router y pestañas) y se estilizan en los dos `_layout.tsx`. Los títulos de
  sección ya existen en `Seccion` (`controles.tsx`). Crear otro componente añadiría texto (FR-001)
  o código sin uso (Principio I). Resuelve el hallazgo U3 del análisis. Las pantallas
  reemplazan estilos sueltos por estos componentes sin cambiar su contenido ni su orden.
- **Rationale**: FR-009…FR-013 exigen el mismo estilo en todas partes; con componentes comunes la
  consistencia se garantiza por construcción. Son 3 componentes pequeños (Principio I).
- **Alternatives considered**: solo tokens sin componentes (cada pantalla volvería a combinar
  tokens a su manera).

## D7. PDF (expo-print)

- **Decision**: reescribir solo la plantilla HTML/CSS de `src/exportar/pdf.ts`:
  - `:root` con variables CSS generadas desde `tema.ts` (D1).
  - Encabezado: "HomePaymentControl" (secundario, `primario`), título del reporte, y las líneas
    de año/periodo/filtros/fecha de generación que ya entrega `reporte.encabezado`, separadas
    del contenido por una línea `primario`.
  - Tabla: `thead` con fondo `primario` y texto blanco, `display: table-header-group` (se repite
    en cada página), filas alternas con tono derivado, `tr { break-inside: avoid }`, montos a la
    derecha con cifras tabulares, fila Total con borde superior `primario` y peso 700.
  - `@page { size: A4; margin: 16mm 14mm 18mm; }`.
  - Pie al final del documento en `texto.secundario`. Repite **literalmente** la línea
    `Generado: dd/mm/aaaa hh:mm` que ya produce `reporte.encabezado` (`src/logica/reportes.ts`),
    sin texto nuevo (FR-001; hallazgo I1 del análisis). **Sin número de página** (Clarificación
    2026-11-27).
- **Por qué no hay número de página**: en Android (Chromium) se podría numerar con las cajas de
  margen de `@page`. En iOS, `expo-print` usa WebKit, que no las admite, y numerar exigiría una
  dependencia nueva. El usuario eligió quitar el número en ambas plataformas para que los PDF sean
  idénticos.
- **Rationale**: los datos y textos del reporte no cambian (FR-003). Solo cambia cómo se
  muestran.

## D8. Excel: reemplazar `xlsx` por `xlsx-js-style` (Clarificación 2026-11-27)

- **Decision**: sustituir la dependencia `xlsx` (SheetJS 0.18.5, edición comunitaria) por
  `xlsx-js-style`, una variante de SheetJS 0.18.5 con la misma API que además **escribe estilos
  de celda** mediante la propiedad `s`. Es un **reemplazo uno por uno**: el número de dependencias
  externas sigue siendo uno. Solo cambia el `import` en `src/exportar/excel.ts`, y
  `src/logica/reportes.ts` no se toca. Se fija una versión exacta en `package.json`.
  - **Encabezados de columna**: negrita, texto blanco, fondo `primario` (`#1F3A5F`) y borde
    inferior.
  - **Título** (fila 1): negrita, tamaño `tituloSeccion` en pt, combinado a lo ancho de la tabla.
    Las líneas de año, periodo, filtros y fecha van en `textoSecundario`.
  - **Fila Total**: negrita, con borde superior `primario`.
  - **Fuente**: Calibri, el estándar de Excel y lo más cercano a la fuente del sistema
    (Clarificación 3), con los tamaños de `texto.*.tamanoPdf`.
  - Los colores salen de `tema.ts`, convertidos a ARGB sin `#`, el formato que pide Excel.
- **Riesgo**: `xlsx-js-style` lo mantiene la comunidad y no el equipo de SheetJS. Mitigación: se
  fija la versión exacta, la API es idéntica (volver a `xlsx` es cambiar una línea) y se prueba con
  `exportar.test.ts`, que lee el libro y compara los valores.
- **Además**, con funciones que ya estaban disponibles:
  - **Anchos de columna** calculados según el contenido más largo de cada columna (mín. 10,
    máx. 50 caracteres), en lugar de los fijos 24/16 de hoy.
  - **Título combinado**: la primera fila del encabezado se combina (`!merges`) a lo ancho de la
    tabla.
  - **Autofiltro** (`!autofilter`) sobre la fila de encabezados de columna, para ordenar y
    filtrar (US3).
  - **Formatos numéricos**: se mantienen los actuales (moneda `"$"#,##0.00` y porcentaje). La
    columna Fecha sigue siendo texto `DD/MM/AAAA`, como define el contrato 001; convertirla en
    fecha de Excel cambiaría el tipo de la celda (FR-003).
  - El nombre de la hoja (`Reporte`) no cambia: cambios mínimos.
- **Alternatives considered**:
  - Mantener `xlsx` sin estilos (con autofiltro, título combinado y posición del total): el
    usuario lo rechazó, porque FR-015 exige estilos reales.
  - SheetJS Pro: de pago. Rechazado.
  - Escribir a mano el `styles.xml` dentro del zip: necesitaría una librería zip (otra
    dependencia), porque SheetJS no expone su zip interno. Rechazado.
  - Exportar SpreadsheetML 2003 (`.xml`): admite estilos, pero cambia la extensión y Excel muestra
    una advertencia al abrirlo. Rompe el contrato de nombre `.xlsx`. Rechazado.

## D9. Verificación de no regresión

- **Decision**:
  1. La suite actual `npm test` (lógica pura) debe pasar sin modificar ninguna prueba existente.
  2. **Referencia previa (hallazgo U1)**: antes de tocar `pdf.ts` y `excel.ts`, un script de un
     solo uso guarda en `tests/presentacion/__referencia__/` el texto visible del HTML actual y las
     celdas (`sheet_to_json`) del libro actual para los 3 reportes de un juego de datos fijo. Ese
     juego de datos reutiliza `tests/logica/ayuda.ts`, sin modificarlo.
  3. Nueva prueba `tests/presentacion/exportar.test.ts`, que compara el resultado nuevo contra esa
     referencia. Comprueba que el texto es el mismo, salvo la línea "HomePaymentControl" y el pie,
     que repite la línea "Generado: …" ya existente. Comprueba que las celdas son idénticas, que
     no hay colores hex fuera de `:root` y que los estilos de Excel son los del contrato.
  4. **Imitaciones de módulos nativos (hallazgo U2)**: la prueba usa `jest.mock` para
     `expo-print`, `expo-sharing`, `expo-file-system` y `../../src/datos/almacen`. Así se pueden
     importar `pdf.ts` y `excel.ts` sin entorno nativo y sin modificar `src/datos/`.
  5. Prueba `tests/presentacion/tema.test.ts`: contraste AA, 5 niveles de texto como máximo, gama
     de series, `textoSobre` y `argb`.
  6. **Huella de lo que no cambia (hallazgo R2)**: el proyecto no es un repositorio git. Por eso
     se guarda el hash SHA-256 de cada archivo de `src/datos/`, `src/logica/` y `tests/logica/`
     antes de empezar, y se compara al final.
  7. Revisión manual con [quickstart.md](./quickstart.md), incluido el recorrido completo de
     [001/quickstart.md](../001-control-gastos-hogar/quickstart.md) (SC-003, hallazgo C1).
- **Rationale**: FR-001…FR-003 y SC-003/SC-004 se pueden verificar automáticamente con jest-expo,
  que ya está. Lo visual lo verifica una persona (Principio IV).

## D10. Texto sobre colores de tipo de gasto (Clarificación 2026-11-27)

- **Decision**: función `textoSobre(color)` en `tema.ts`. Devuelve `#FFFFFF` o `colores.texto`,
  el que dé mayor contraste según la luminancia relativa de WCAG. Se usa en chips activos de tipo
  y en cualquier texto colocado sobre `tipo.color`. Los colores de los tipos no cambian.
- **Rationale**: cumple FR-017 sin tocar los datos del usuario. Se verifica en `tema.test.ts`
  con los 15 colores de la paleta de tipos de `modelo.ts`.

## D11. Estados de interacción (FR-012, Clarificación 2026-11-27)

- **Decision**: los estados se definen una sola vez, en `Boton`, `Chip` y las filas tocables de
  `src/ui/`:
  - **Presionado**: `opacity: 0.75`, igual que hoy en `Boton`.
  - **Deshabilitado**: fondo `tono(textoSecundario, 0.15)` y texto `textoSecundario`
    (contraste ≥ 3:1 sobre ese fondo, comprobado en `tema.test.ts`). `disabled` impide la
    reacción al tocar, como hoy. Hoy el texto deshabilitado es blanco sobre gris (`#AEB6BF`) y no
    llega a 3:1.
  - **Seleccionado**: fondo `acento`, o `tipo.color` en filtros por tipo, con texto
    `textoSobre(fondo)`.
- **Alternatives considered**: oscurecer el fondo al presionar. Se descartó porque el usuario
  eligió conservar la opacidad.

## D12. Etiqueta de periodo en las barras (FR-006, Clarificación 2026-11-27)

- **Decision**: en `Barras.tsx`, cuando `series.length > 3`, cada línea de barra muestra antes del
  valor una etiqueta corta derivada del **mismo texto de la leyenda**, sin texto nuevo. Si el
  nombre es numérico (un año), se usa completo. Si no, se usan sus primeras 3 letras ("Enero" →
  "Ene"). La etiqueta se calcula en `Barras.tsx` y no toca `src/logica/`. Va en
  `texto.secundario`, color `textoSecundario` y ancho fijo de 36 pt, de modo que con 12 series en
  360 pt la barra conserva al menos 120 pt.
- **Rationale**: los periodos se distinguen sin depender del tono (FR-018) y no se añaden
  colores.

## D13. Lector de pantalla mínimo (FR-019, Clarificación 2026-11-27)

- **Decision**:
  - **Títulos de pantalla**: los anuncia como encabezado la propia cabecera de navegación. Se
    comprueba que lo hace y no hace falta código.
  - **Títulos de sección**: el título de `Seccion` lleva `accessibilityRole="header"`.
  - **Totales**: `Total` es un solo elemento (`accessible`) con
    `` accessibilityLabel={`${etiqueta}: ${formatearMonto(centavos)}`} ``.
  - **Avisos**: `Aviso` es un solo elemento cuya etiqueta es `textoAviso(aviso, tipo)`.
  - Ningún texto visible cambia.
- **Alternatives considered**: una revisión completa (descartada por el usuario y anotada en
  "fuera de alcance").

## D14. Indicador de carga al exportar (FR-020, Clarificación 2026-11-27)

- **Decision**:
  - `Boton` recibe una prop opcional `cargando?: boolean`. Cuando es `true`, muestra un
    `ActivityIndicator` pequeño, del color del texto del botón, a la izquierda del título. El
    título no cambia y el botón queda deshabilitado.
  - En `app/(tabs)/reportes.tsx`, el estado `exportando: boolean` pasa a
    `exportando: "pdf" | "xlsx" | null`, para saber qué botón se pulsó. Es estado de presentación
    y la lógica de exportar no cambia.
  - Los dos botones quedan deshabilitados mientras `exportando !== null`. Solo el pulsado lleva
    `cargando`. El `finally` existente devuelve el estado a `null`, tanto si termina bien como si
    falla.
- **Rationale**: `ActivityIndicator` viene con React Native, sin dependencia nueva, y ya se usa en
  `app/_layout.tsx`.

## D15. Anchos de pantalla (Clarificación 2026-11-27)

- **Decision**: se verifica en 360 pt y en 430 pt de ancho, en vertical (`app.json` ya fija
  `orientation: "portrait"`). Reglas:
  - Ninguna fila usa anchos fijos que sumen más de 360 − 2·`espacio.l`.
  - Las etiquetas largas se ajustan a varias líneas en las tablas.
  - En los gráficos se mantiene `numberOfLines={1}` solo para el nombre del tipo, que sigue
    visible en la tabla que acompaña al gráfico.
  - Los montos nunca se truncan.
- **Rationale**: cubre el caso límite "textos y montos largos" con el ancho mínimo acordado.

## D16. Diálogos propios (FR-021, Clarificación 2026-11-27, tercera sesión)

- **Punto de partida**: hay 15 llamadas a `Alert.alert` en `app/` (confirmaciones de eliminar
  gasto, presupuesto y tipo, reasignar, restaurar, revisar catálogo, exportar sin datos, y avisos de
  error o de éxito) y 2 en `src/datos/contexto.tsx` (no se pudieron leer o guardar los datos).
- **Decision**:
  - Un solo módulo `src/ui/dialogo.tsx` con:
    - `mostrarDialogo(titulo, mensaje?, botones?)`: **misma firma** que `Alert.alert`
      (`{ text, style?: "default" | "cancel" | "destructive", onPress? }[]`). En las pantallas
      solo cambia el import y el nombre de la función; textos, botones, orden y `onPress` quedan
      iguales.
    - `<DialogoHost />`: se monta una vez en `app/_layout.tsx` y dibuja el diálogo con `Modal`
      de React Native (`transparent`, `animationType="fade"`), sin dependencias.
    - Una cola en memoria: si un `onPress` abre otro diálogo (catálogo → "Confirmar
      eliminación"; ajustes → "Respaldo restaurado"), el primero se cierra antes de mostrar el
      segundo.
  - Se reemplazan **todas** las llamadas de `app/` (confirmaciones y mensajes), para que todos los
    diálogos que el usuario ve en las pantallas tengan el mismo estilo (SC-001).
  - **Sin botones** (`botones` omitido): se muestra un único botón "OK", el mismo texto que pone
    hoy `Alert.alert`, así que ningún texto cambia (FR-001).
  - **Estilo**: tarjeta `superficie`, radio `radio.m`, relleno `espacio.xl`, título
    `texto.tituloSeccion` color `texto` (`accessibilityRole="header"`), mensaje `texto.normal`,
    fondo de la pantalla `tono(texto, 0.5)` semitransparente. Botones con los estilos de
    `Boton`: `cancel` → secundario, `destructive` → peligro (color `error`), `default` →
    principal. Con 1 o 2 botones van en una fila alineada a la derecha, en el orden de la llamada;
    con 3 o más van apilados a lo ancho, en el mismo orden.
  - **Solo se cierra con un botón**, igual que `Alert.alert` hoy: el botón atrás de Android
    (`onRequestClose={() => {}}`) y tocar fuera del diálogo (el fondo es un `View` sin acción)
    no hacen nada. Así no cambia ningún flujo (FR-001) y nunca se ejecuta una acción sin elegirla
    (Principio V). Se rechazó cerrar con atrás o con un toque fuera, porque sería un
    comportamiento nuevo (análisis U1).
  - **Accesibilidad**: `accessibilityViewIsModal` y el foco va al título al abrirse.
  - **Excepción**: las 2 alertas de `src/datos/contexto.tsx` siguen siendo nativas. Son mensajes
    de error de lectura o guardado (no confirmaciones), poco frecuentes, y tocar `src/datos/`
    rompería la huella SHA-256 que prueba que los datos no cambiaron (D9). Quedan anotadas en el
    quickstart.
- **Rationale**: los diálogos nativos no admiten la paleta ni la escala tipográfica. Una función
  con la misma firma vuelve mecánico el cambio en las pantallas y conserva el comportamiento.
  `Modal` viene con React Native, sin dependencia nueva.
- **Alternatives considered**:
  - Una librería de diálogos: rechazada, sería una dependencia nueva.
  - Un componente `<Dialogo>` declarativo con su propio estado en cada pantalla: rechazado,
    reescribiría los flujos y su orden (riesgo para FR-001).
  - Cambiar también `contexto.tsx`: rechazado por lo dicho en la excepción.
- **Nota de implementación**: antes de escribir el código, confirmar en la documentación de
  React Native 0.88 / Expo SDK 58 las props de `Modal` (`statusBarTranslucent`,
  `navigationBarTranslucent`, `onRequestClose`).

## D17. Ícono, splash y barra de estado (FR-022)

- **Punto de partida**: los recursos son los del ejemplo de Expo:
  - `icon.png`: degradado azul `#0475E0`/`#3DA0FE` con cuadrícula.
  - `android-icon-background.png`: celeste `#E6F4FE` con cuadrícula `#8EC8F6`.
  - `android-icon-foreground.png`: el símbolo en azul `#0274E0` (degradado), con fondo
    transparente.
  - `android-icon-monochrome.png`: el símbolo en gris (Android lo tiñe con el tema del
    sistema).
  - `assets/expo.icon` (iOS): relleno `extended-srgb:0,0.478,1` y símbolo blanco.
  - splash: fondo `#208AEF` y `splash-icon.png` con el símbolo blanco.
  - La barra de estado ya está en `style="dark"` en `app/_layout.tsx`.
- **Decision**:
  - **Splash**: en `app.json`, `expo-splash-screen.backgroundColor` pasa a `#1F3A5F`
    (`primario`). El símbolo ya es blanco, así que `splash-icon.png` no cambia.
  - **iOS**: en `assets/expo.icon/icon.json`, el relleno pasa al `primario` en extended-srgb
    (`0.12157,0.22745,0.37255,1`). Las capas (símbolo y cuadrícula) no cambian.
  - **Android e `icon.png`**: `icon.png`, `android-icon-foreground.png` y
    `android-icon-background.png` se **recolorean una sola vez**, con una regla única:
    - Para cada píxel con alfa > 0, se calcula su luminancia relativa WCAG `Y`.
    - Se pinta con `tono(primario, t)`, donde `t = min(1, (1 − Y) / (1 − Y₀))`. `Y₀ = 0,1789`
      es la luminancia de `#0274E0`, el azul más oscuro del ícono de Expo.
    - El alfa se conserva.
    - Resultado: el azul más oscuro pasa a `primario` y el blanco sigue blanco. Celeste
      `#E6F4FE` → `#E0E4E9`, cuadrícula `#8EC8F6` → `#8190A5`, `#3DA0FE` → `#495F7D`.
    - Forma, cuadrícula, degradados y transparencias se conservan: mismo dibujo, solo
      cambian los colores.
  - El recoloreo lo hace un script de un solo uso, que queda fuera del repositorio, en el
    directorio temporal del desarrollador (Python + Pillow, o cualquier editor de imágenes). Solo
    se suben los PNG resultantes, sin dependencia nueva en el proyecto.
  - `adaptiveIcon.backgroundColor` pasa a `#E0E3E9` (`tono(primario, 0.14)`, el mismo tono que
    el fondo recoloreado). Se usa si el lanzador no carga `backgroundImage`.
  - `android-icon-monochrome.png` no cambia: lo tiñe el sistema. `favicon.png` es solo para la
    web, que está fuera de alcance, y tampoco cambia.
  - Se descartó dejar el foreground azul con el fondo en `primario`: el símbolo azul `#0274E0`
    quedaría sobre azul marino, con poco contraste y un color fuera de la paleta.
  - **Barra de estado**: se mantiene `style="dark"` sobre cabeceras `superficie`, y el modo
    claro queda fijo. Dentro de `DialogoHost`, el `Modal` usa `statusBarTranslucent` para que el
    fondo semitransparente cubra también la barra.
  - Estos valores hex viven en `app.json` y en `icon.json`, que no admiten imports. Son
    copias documentadas de `colores.primario` y de `tono(primario, 0.14)`. Una prueba de `tema.test.ts` comprueba que
    coinciden, así que siguen dependiendo de una sola fuente.
- **Rationale**: cumple "solo colores, sin logotipo nuevo" con el menor cambio posible.
  Splash e iOS son puro cambio de configuración.
- **Alternatives considered**:
  - Un ícono nuevo: descartado por el usuario.
  - Un splash claro con el símbolo en azul marino: obligaría a editar `splash-icon.png` y no
    aporta nada.
- **Verificación**: ícono, splash y barra de estado solo se ven en una compilación nueva
  (development build o EAS), no en Expo Go con recarga.

## D18. Montos negativos (FR-010, Clarificación 2026-11-27, tercera sesión)

- **Punto de partida**: `formatearMonto` ya produce `-$45,00` (`src/logica/dinero.ts`, que no
  se toca). Hoy los colores van escritos a mano en cada pantalla: saldo libre `< 0` en
  `peligro` y `≥ 0` en `exito`, diferencia del presupuesto `< 0` en `peligro`, y diferencia de
  la comparativa del dashboard `> 0` en `peligro` y `< 0` en `exito`.
- **Decision**:
  - `Monto` aplica por defecto el color `error` cuando `centavos < 0`. Acepta una prop
    `color` para los casos con significado propio, que la reemplaza.
  - El saldo libre conserva su significado actual (`< 0` en `error`, `≥ 0` en `exito`). Es la
    excepción (b) de FR-010.
  - `Total` usa `primario` si el monto es `≥ 0` y `error` si es negativo. También acepta una
    prop `color` que lo reemplaza.
  - En la fila de total del PDF, las reglas `tr.total td.sube` y `tr.total td.baja` son más
    específicas que `tr.total td`, así que el color de las diferencias no se pierde en esa fila.
  - La **comparativa** (dashboard) usa la función `colorDiferencia(d)` de `tema.ts`:
    `d > 0` → `error`, `d < 0` → `exito`, `0` → `texto`. Se aplica también a "Diferencia %".
  - **PDF**: las celdas numéricas de las columnas "Diferencia $" y "Diferencia %" (comparativa
    de 2 meses) llevan la clase `sube` o `baja` (`color: var(--color-error)` o
    `var(--color-exito)`). Cualquier otra celda de monto negativa lleva la clase `negativo`
    (`var(--color-error)`). Hoy no hay ninguna, así que es solo defensivo.
  - **Excel**: la misma regla, con color de fuente en el estilo de la celda
    (`font.color.rgb = argb(...)`). El valor y el formato numérico (`"$"#,##0.00`) no cambian.
    No se usa `[Red]` en el formato, porque no es un color de la paleta.
- **Rationale**: un solo lugar decide el color de los montos. Se respeta la elección del
  usuario y el significado que ya tiene la comparativa.

## D19. Tamaño de letra del sistema hasta 130% (Clarificación 2026-11-27, tercera sesión)

- **Decision**:
  - `tema.ts` exporta `escalaMaximaTexto = 1.3`.
  - Nuevo componente `src/ui/Texto.tsx`: envuelve el `Text` de React Native con
    `maxFontSizeMultiplier={escalaMaximaTexto}` y acepta `nivel` (uno de los 5 de `texto`),
    que fija tamaño y peso.
  - Todas las pantallas y componentes usan `Texto` en lugar de `Text`. El `TextInput` de
    `Campo` lleva el mismo tope, y las cabeceras de navegación también
    (`headerTitleStyle` + `headerTitleAllowFontScaling` donde aplique).
  - Regla nueva verificable por búsqueda: no se importa `Text` de `react-native` fuera de
    `src/ui/Texto.tsx`.
- **Rationale**: React 19 ya no aplica `defaultProps` a componentes de función, así que no hay
  un tope global fiable. El componente pone el tope en un solo lugar y además hace cumplir la
  escala de 5 niveles (FR-007).
- **Alternatives considered**:
  - Añadir `maxFontSizeMultiplier` a cada `<Text>` (unos 89 usos): se olvida fácilmente y no se
    puede verificar con una búsqueda simple.
  - `allowFontScaling={false}`: el usuario lo rechazó, porque eligió respetar el tamaño hasta 130%.
- **Verificación**: Android "Tamaño de fuente" en "Grande" (≈1,3) y en el máximo. A partir de 1,3
  el texto deja de crecer. iOS: Texto más grande.
- **Nota de implementación**: confirmar el nombre de la prop en la documentación de React Native
  0.88 antes de escribir el código.

## D20. Contraste de elementos no textuales ≥ 3:1 (FR-017, Clarificación 2026-11-27, tercera sesión)

Valores medidos con la fórmula de WCAG y la misma mezcla con blanco que hace `tono()`:

| Elemento | Antes | Decisión | Contraste |
|----------|-------|----------|-----------|
| Borde de campo de formulario | `borde` = `tono(texto, 0.18)` → 1,44:1 ✗ | nuevo token `bordeCampo` = `tono(texto, 0.5)` `#8D8F92` | 3,24:1 sobre `superficie` |
| Tono más claro de la rampa de series | sin mínimo | `rampaSeries(n)` va de intensidad 0,6 a 1,0 | 3,56:1 (blanco), 3,30:1 (`fondo`) |
| Borde izquierdo / ícono de aviso | `advertencia`/`error` sobre su tono 0,12 | sin cambio | 5,0:1 / 5,4:1 |
| Indicador de carga | color del texto del botón | sin cambio (blanco sobre `primario`, `textoSecundario` sobre gris deshabilitado ≥ 3:1) | ≥ 3:1 |
| Separadores entre filas, borde de tarjeta | `borde` 0,18 | sin cambio: son decorativos (exentos, FR-017) | — |

- `tema.test.ts` comprueba: `bordeCampo` y `rampaSeries(n)[0]` (para n = 2…12) ≥ 3:1 sobre
  `superficie` y `fondo`.
- Las barras de una sola serie usan `tipo.color` (dato del usuario) y quedan exentas.

## D21. Textos largos: dónde se permite "…" (Edge Cases, Clarificación 2026-11-27, tercera sesión)

- **Decision**:
  - `numberOfLines={1}` (con "…" al final) **solo** en el nombre del tipo dentro de `Barras`,
    porque el nombre completo se ve en la tabla que acompaña al gráfico en la misma pantalla.
  - Los `Chip` **no** acortan: en el formulario de gasto no hay otra lista en la misma pantalla
    que muestre el nombre completo, así que no se cumpliría la condición de la spec. Van en una
    fila con `flexWrap`. Un nombre muy largo ocupa todo el ancho y pasa a 2 líneas, y el alto
    mínimo sigue siendo `tactil`.
  - En ningún otro sitio de `app/` ni `src/ui/` se usa `numberOfLines` ni `ellipsizeMode`.
  - Los montos van en un contenedor `flexShrink: 0`. Las descripciones, los avisos y los mensajes
    pasan a varias líneas.
  - El caso se valida a 360 pt con letra al 130%.
- **Rationale**: es lo que eligió el usuario y lo que ya hacía D15, ahora con una regla que se
  puede comprobar buscando en el código.
