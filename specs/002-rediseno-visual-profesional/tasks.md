---

description: "Task list: Rediseño visual profesional de HomePaymentControl"
---

# Tasks: Rediseño visual profesional de HomePaymentControl

**Input**: Design documents from `/specs/002-rediseno-visual-profesional/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md) (D1–D21), [data-model.md](./data-model.md), [contracts/guia-visual.md](./contracts/guia-visual.md), [contracts/presentacion-exportados.md](./contracts/presentacion-exportados.md), [quickstart.md](./quickstart.md)

**Tests**: solo los que piden el plan y el research:
- `tests/presentacion/tema.test.ts`;
- `tests/presentacion/dialogo.test.ts`;
- `tests/presentacion/recursos.test.ts`;
- `tests/presentacion/exportar.test.ts`;
- la referencia previa en `tests/presentacion/__referencia__/`.

La suite existente `tests/logica/` NO se modifica. Jest solo recoge `tests/**/*.test.ts` (`package.json`), así que los archivos de prueba son `.ts`, aunque importen módulos `.tsx`.

**Organization**: por historia de usuario. US1 son las pantallas, los diálogos, el ícono y el splash (P1), US2 el PDF (P2) y US3 el Excel (P3).

**Reglas globales (aplican a TODAS las tareas)**:
- NO modificar `mobile/src/datos/*` (incluidas sus 2 llamadas a `Alert.alert`, research D16), `mobile/src/logica/*`, `mobile/tests/logica/*` ni los contratos de `specs/001-*`.
- NO cambiar ningún texto visible, mensaje, opción, orden de elementos ni navegación (FR-001, FR-004). Los únicos elementos visibles nuevos permitidos son:
  - la línea "HomePaymentControl" del PDF;
  - el pie del PDF, que repite literalmente la línea `Generado: …` que ya existe;
  - la etiqueta corta de periodo en las barras cuando hay más de 3 series, derivada del texto de la leyenda;
  - el indicador de carga del botón al exportar;
  - el botón "OK" de los diálogos sin botones, que es el mismo que pone hoy `Alert.alert`.
- Colores: solo lo que exporta `src/ui/tema.ts` (`colores.*`, `tono()`, `rampaSeries()`, `textoSobre()`, `argb()`, `bordeCampo`, `colorDiferencia()`), más `tipo.color`, que es un dato. Tamaños de letra: solo `texto.<nivel>`, vía `Texto` o `nivel`. Espaciados: solo `espacio.<clave>` o `0`. Radios: solo `radio.<clave>`.
- **Texto**: todo texto en pantalla usa `Texto` de `src/ui/Texto.tsx`, nunca `Text` de `react-native` (research D19).
- **Diálogos**: todo diálogo de `app/` y `src/ui/` usa `mostrarDialogo` de `src/ui/dialogo.tsx`, nunca `Alert.alert` (research D16).
- **"…"**: `numberOfLines` y `ellipsizeMode` solo se usan para el nombre del tipo en `src/ui/Barras.tsx` (research D21). Los montos nunca se acortan.
- No crear un componente de título de pantalla: los títulos de pantalla son los de la navegación (research D6).
- **Antes de escribir código** que use una API de Expo o React Native (`Modal`, `maxFontSizeMultiplier`, opciones de cabecera y pestañas de Expo Router, `app.json`), consultar la documentación de Expo SDK 58 (`https://docs.expo.dev/versions/v58.0.0/`) y de React Native 0.88, como pide `mobile/AGENTS.md`.
- Todas las rutas son relativas a `mobile/` salvo las que empiezan por `specs/`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)

---

## Phase 1: Setup (línea base)

**Purpose**: congelar el estado actual para comparar después y cambiar la librería de Excel.

- [ ] T001 Con la versión actual en un teléfono, seguir los pasos 1 a 3 de [quickstart.md §0](./quickstart.md). Guardar todo en `specs/002-rediseno-visual-profesional/linea-base/`:
  - el respaldo `antes.json`;
  - los 3 reportes de marzo en PDF y Excel con el filtro "Todos" (`antes-*`);
  - capturas de las 8 pantallas;
  - capturas de cada diálogo listado en [quickstart.md §3b](./quickstart.md): eliminar gasto, eliminar presupuesto, eliminar tipo (sin registros, y con registros → "Eliminar todo" → "Confirmar eliminación"), reasignar, restaurar respaldo → "Respaldo restaurado", revisar catálogo, exportar sin datos y respaldo no válido;
  - capturas del splash y del ícono en el lanzador de Android.
- [X] T002 Desde `mobile/`, ejecutar `sha256sum src/datos/* src/logica/* tests/logica/* > ../specs/002-rediseno-visual-profesional/linea-base/huella.txt` (research D9.6)
- [X] T003 Ejecutar `npm test`, `npm run lint` y `npx tsc --noEmit` en `mobile/` y anotar el resultado en `specs/002-rediseno-visual-profesional/linea-base/resultado.txt`. Todo debe pasar antes de seguir
- [X] T004 Crear `tests/presentacion/ayuda-exportar.ts` con lo siguiente. Los `jest.mock` de `expo-print`, `expo-sharing`, `expo-file-system` y `../../src/datos/almacen` (con funciones vacías) **no** van aquí: van al principio de cada archivo de prueba que importe `src/exportar/*` (T005, T041, T044), porque Jest solo los adelanta de forma fiable dentro del propio archivo de prueba.
  - `datosEjemplo()`: un juego fijo con 2 tipos y gastos de febrero y marzo del mismo año. Marzo tiene al menos 12 gastos y 1 reposición. Un tipo **sube** de febrero a marzo y el otro **baja**, para que la comparativa tenga una diferencia positiva y otra negativa. Reutiliza las funciones de `tests/logica/ayuda.ts` sin modificarlas;
  - `reportesEjemplo()`: los 3 reportes de `src/logica/reportes.ts` con un `ahora` fijo: el resumen y el detalle de marzo, y la comparativa de febrero contra marzo, que incluye las columnas "Diferencia $" y "Diferencia %";
  - `textoVisible(html)`: quita `<style>…</style>` y las etiquetas, decodifica `&amp; &lt; &gt; &quot;` y devuelve las líneas no vacías, sin espacios sobrantes;
  - `celdas(libro)`: `XLSX.utils.sheet_to_json(libro.Sheets["Reporte"], { header: 1, defval: "" })`.

  Ver research D9.4.
- [X] T005 Crear el script de un solo uso `tests/presentacion/generar-referencia.test.ts`. Solo se ejecuta si `process.env.GENERAR_REFERENCIA === "1"`; si no, queda en `test.skip`. Escribe en `tests/presentacion/__referencia__/`, para los 3 reportes, `<clave>.pdf.json` con `textoVisible(htmlReporte(r))` y `<clave>.xlsx.json` con `celdas(libroReporte(r))`. Ejecutarlo con el código **actual**, antes de T006 (`GENERAR_REFERENCIA=1 npx jest tests/presentacion/generar-referencia.test.ts`). Comprobar que se crearon 6 archivos y borrar el script (research D9.2)
- [X] T006 Reemplazar `xlsx` por `xlsx-js-style` con versión exacta en `package.json` (`npm uninstall xlsx && npm install --save-exact xlsx-js-style`). No añadir ninguna otra dependencia (research D8)
- [X] T007 En `src/exportar/excel.ts` y `tests/presentacion/ayuda-exportar.ts`, cambiar solo `import * as XLSX from "xlsx"` por `import * as XLSX from "xlsx-js-style"`, y ejecutar `npx tsc --noEmit`. Si el paquete no trae tipos, crear `types/xlsx-js-style.d.ts` con `declare module "xlsx-js-style"`, declarando solo lo que se usa: `utils.aoa_to_sheet`, `utils.encode_cell`, `utils.book_new`, `utils.book_append_sheet`, `utils.sheet_to_json`, `write`, y los tipos `WorkBook`, `WorkSheet` y `CellObject` (con `z?` y `s?`). No añadir dependencias

---

## Phase 2: Foundational (guía visual única)

**Purpose**: `src/ui/tema.ts` como única fuente del sistema visual. Bloquea US1, US2 y US3.

**⚠️ CRITICAL**: ninguna historia empieza hasta terminar esta fase.

- [X] T008 Escribir `tests/presentacion/tema.test.ts`, que debe fallar antes de T009–T012. Debe verificar:
  - (a) las claves de `colores`, sin contar las de `coloresAntiguos` (si existe), son exactamente estas 9: `primario, acento, texto, textoSecundario, fondo, superficie, exito, advertencia, error`;
  - (b) contraste ≥ 4,5:1 de `texto` y `textoSecundario` sobre `fondo` y sobre `superficie`, de `#FFFFFF` sobre `primario` y sobre `acento`, y de `exito`, `advertencia` y `error` sobre `superficie`;
  - (c) contraste ≥ 3:1 de `textoSecundario` sobre `tono(textoSecundario, 0.15)`, que es el estado deshabilitado (research D11);
  - (d) `Object.keys(texto).length === 5`;
  - (e) `rampaSeries(1)` es `[colores.primario]`. Para cada n de 2 a 12, `rampaSeries(n)` devuelve n tonos de luminancia estrictamente decreciente, el último es `primario` y el primero es `tono(primario, 0.6)` (research D3);
  - (f) **3:1 no textual** (research D20): para cada n de 2 a 12, `rampaSeries(n)[0]` tiene contraste ≥ 3:1 sobre `superficie` y sobre `fondo`, y `bordeCampo` lo tiene sobre `superficie`. Además, `bordeCampo === tono(colores.texto, 0.5)`;
  - (g) `textoSobre(c)` da contraste ≥ 4,5:1 sobre cada `c` de `PALETA_COLORES` (`src/datos/modelo.ts`);
  - (h) `argb("#1F3A5F") === "FF1F3A5F"`;
  - (i) `colorDiferencia(1) === colores.error`, `colorDiferencia(-1) === colores.exito` y `colorDiferencia(0) === colores.texto` (research D18);
  - (j) `escalaMaximaTexto === 1.3` (research D19);
  - (k) `variablesCss()` empieza por `:root{` y contiene `--color-primario:#1F3A5F`, `--texto-secundario:9pt` y `--borde-campo:#8D8F92`.
- [X] T009 En `src/ui/tema.ts`, definir `colores` con los valores de research D2:
  - `primario #1F3A5F`, `acento #2F6FB2`, `texto #1B1F24`;
  - `textoSecundario #5B6470`, `fondo #F5F6F8`, `superficie #FFFFFF`;
  - `exito #2E7D32`, `advertencia #8A5A00`, `error #B3261E`.

  Definir también estas funciones, según [contracts/guia-visual.md](./contracts/guia-visual.md):
  - `tono(color, intensidad)`: mezcla lineal en RGB del color con blanco, redondeando cada canal. `intensidad` va de 0 a 1 y es la proporción del color;
  - `rampaSeries(n)`: n tonos de `primario`, con intensidad repartida por igual de **0,6** (la serie más antigua, la más clara) a **1,0** (la más reciente). Con `n=1` devuelve `[primario]`;
  - `textoSobre(color)`: devuelve `#FFFFFF` o `colores.texto`, el que tenga mayor contraste según la luminancia relativa WCAG;
  - `argb(color)`: convierte `"#RRGGBB"` en `"FFRRGGBB"`.
- [X] T010 En `src/ui/tema.ts`, definir los tokens restantes:
  - `texto`, con los 5 niveles de research D4:
    - `tituloPantalla {tamano 22, peso "700", tamanoPdf 16}`;
    - `tituloSeccion {17, "600", 12}`;
    - `total {20, "700", 11}`;
    - `normal {15, "400", 10}`;
    - `secundario {13, "400", 9}`.
  - `espacio = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32 }`;
  - `radio = { s: 6, m: 10 }`;
  - `tactil = 44`;
  - `escalaMaximaTexto = 1.3`;
  - `bordeCampo = tono(colores.texto, 0.5)`;
  - `colorDiferencia(d)`: `d > 0` → `colores.error`, `d < 0` → `colores.exito`, `0` → `colores.texto`.
- [X] T011 En `src/ui/tema.ts`, implementar `variablesCss()`, que devuelve `:root{…}` con:
  - `--color-<token>` (9);
  - `--color-<token>-suave` = `tono(token, 0.12)`;
  - `--borde` = `tono(texto, 0.18)`;
  - `--borde-campo` = `bordeCampo`;
  - `--fila-alterna` = `tono(primario, 0.04)`;
  - `--texto-<nivel>` en `pt` (de `tamanoPdf`);
  - `--peso-<nivel>`;
  - `--espacio-<clave>` en `px`.
- [X] T012 En `src/ui/tema.ts`, añadir el objeto temporal `coloresAntiguos` con la marca `/** @deprecated se elimina en T055 */`, para que la app siga compilando durante la migración. Mapea:
  - `tarjeta` → `superficie`;
  - `textoSuave` → `textoSecundario`;
  - `peligro` → `error`;
  - `primarioSuave`, `peligroSuave` y `advertenciaSuave` → `tono(…, 0.12)`;
  - `borde` → `tono(texto, 0.18)`;
  - `deshabilitado` → `tono(textoSecundario, 0.15)`.

  Reexportar `colores` como la unión `{ ...colores, ...coloresAntiguos }` solo hasta T055, para que los usos existentes sigan compilando. La prueba (a) de T008 excluye estas claves.
- [X] T013 Ejecutar `npm test` en `mobile/`: `tests/presentacion/tema.test.ts` y toda `tests/logica/` deben pasar. Después, crear la **tarjeta de referencia de la paleta** que usa SC-002 (Principio IV). El script de un solo uso `tests/presentacion/generar-tarjeta.test.ts` se ejecuta solo si `process.env.GENERAR_TARJETA === "1"`; si no, queda en `test.skip`. Escribe `../specs/002-rediseno-visual-profesional/linea-base/tarjeta-paleta.html`, una página HTML autónoma sin recursos externos, con un `<style>` que empieza con `variablesCss()`. Contiene:
  - un recuadro de muestra por cada uno de los 9 colores base, con su nombre y su hex;
  - un recuadro por cada tono derivado que se usa: `tono(…, 0.12)` de los 9 colores, `tono(texto, 0.18)`, `bordeCampo`, `tono(textoSecundario, 0.15)`, `tono(primario, 0.04)`, `tono(primario, 0.14)` (ícono) y `rampaSeries(12)`;
  - una línea de muestra por cada uno de los 5 niveles de `texto`, a su tamaño y peso, con el nombre del nivel.

  Ejecutarlo (`GENERAR_TARJETA=1 npx jest tests/presentacion/generar-tarjeta.test.ts`), comprobar que el archivo se abre en el navegador del teléfono o se imprime bien, y borrar el script. Si `tema.ts` cambia después, se vuelve a generar.

**Checkpoint**: guía visual lista. La app compila y se ve casi igual que antes, porque aún no usa los tokens nuevos.

---

## Phase 3: User Story 1 - Pantallas con apariencia profesional y coherente (Priority: P1) 🎯 MVP

**Goal**: las 8 pantallas, los diálogos, el ícono y el splash comparten tipografía, paleta, espaciado, jerarquía, estados y accesibilidad mínima (FR-005 a FR-013, FR-017 a FR-022).

**Independent Test**: seguir la lista de [quickstart.md §3 y §3b](./quickstart.md) en teléfonos de 360 pt y de 430 pt de ancho, con la letra del sistema al 100% y al 130%, y comparar el contenido con las capturas de `linea-base/`.

### Componentes base (src/ui)

- [X] T014 [US1] Crear `src/ui/Texto.tsx` (research D19, [contrato](./contracts/guia-visual.md) §Texto) con `export function Texto({ nivel = "normal", style, ...props }: TextProps & { nivel?: keyof typeof texto })`. Renderiza `<Text {...props} maxFontSizeMultiplier={escalaMaximaTexto} style={[{ fontSize: texto[nivel].tamano, fontWeight: texto[nivel].peso, color: colores.texto }, style]} />`. Es el **único** archivo de `app/` y `src/ui/` que importa `Text` de `react-native`
- [X] T015 [US1] Rehacer en `src/ui/controles.tsx` los estilos de `Boton` según [contracts/guia-visual.md](./contracts/guia-visual.md), sin cambiar props ni textos. El título se renderiza con `Texto` (T014).
  - **Variantes**:
    - primario: fondo `primario`, texto blanco con peso 600;
    - secundario: fondo `superficie`, borde y texto `primario`;
    - peligro: fondo `superficie`, borde y texto `error`.
  - **Medidas**: alto mínimo `tactil`, radio `radio.s`.
  - **Estados** (research D11):
    - presionado: `opacity: 0.75`;
    - deshabilitado: fondo y borde `tono(textoSecundario, 0.15)`, texto `textoSecundario`.
  - **Prop nueva opcional `cargando?: boolean`** (research D14): cuando es `true`, el botón queda deshabilitado y muestra un `ActivityIndicator size="small"` del color del texto del botón, a `espacio.s` a la izquierda del título, que no cambia.

  Depende de T014.
- [X] T016 [US1] En `src/ui/controles.tsx`, rehacer los demás componentes según el contrato. Todo texto pasa a `Texto`.
  - **`Chip`**:
    - alto mínimo `tactil`;
    - seleccionado: fondo `acento` con texto blanco; si recibe la prop `color`, fondo `color` con texto `textoSobre(color)` (FR-017);
    - presionado: `opacity: 0.75`;
    - el nombre **no** se acorta: sin `numberOfLines`; un nombre largo pasa a 2 líneas (research D21);
    - el contenedor `Chips` usa `flexDirection: "row"`, `flexWrap: "wrap"` y `gap: espacio.s`.
  - **`Campo`**:
    - etiqueta con `Texto nivel="secundario"`, peso 600, color `textoSecundario`, a `espacio.xs` del campo;
    - el `TextInput` tiene alto ≥ `tactil`, borde 1 px `bordeCampo` (≥ 3:1, research D20), radio `radio.s`, `fontSize: texto.normal.tamano` y `maxFontSizeMultiplier={escalaMaximaTexto}`; con error, borde `error`.
  - **`TextoError`**: `Texto nivel="secundario"` color `error`.
  - **`Seccion`**: título con `Texto nivel="tituloSeccion"`, color `primario`, `accessibilityRole="header"` (FR-019), margen superior `espacio.xl` e inferior `espacio.s`.
  - **`PuntoColor`** y el objeto exportado `estilos`: pasar a tokens.

  Depende de T015 (mismo archivo).
- [X] T017 [P] [US1] Escribir `tests/presentacion/dialogo.test.ts`, que debe fallar antes de T018 (research D16). Importa `mostrarDialogo` y `colaDialogos` de `../../src/ui/dialogo` y, en `beforeEach`, llama a `colaDialogos.vaciar()`. Debe verificar:
  - (a) `mostrarDialogo("T", "M")` → `colaDialogos.actual()` es `{ titulo: "T", mensaje: "M", botones: [{ text: "OK" }] }`;
  - (b) con dos llamadas seguidas, `actual()` es la primera; tras `elegir(0)`, es la segunda; tras otro `elegir(0)`, es `null`;
  - (c) `elegir(i)` ejecuta una sola vez el `onPress` del botón `i`, y cuando se ejecuta, `actual()` ya no es ese diálogo;
  - (d) si un `onPress` llama a `mostrarDialogo("Siguiente")`, después de `elegir` el `actual()` es "Siguiente";
  - (e) `colaDialogos` **no** tiene ninguna operación para cerrar sin elegir: `Object.keys(colaDialogos)` es exactamente `["actual", "elegir", "suscribir", "vaciar"]`. Con los botones `[{ text: "Cancelar", style: "cancel", onPress: a }, { text: "Eliminar", style: "destructive", onPress: b }]`, `elegir(0)` ejecuta `a` y nunca `b` (FR-021);
  - (f) los botones conservan el orden de la llamada;
  - (g) `suscribir(fn)` avisa a `fn` en cada cambio y devuelve una función para cancelar la suscripción.
- [X] T018 [US1] Crear `src/ui/dialogo.tsx` (FR-021, research D16, [contrato](./contracts/guia-visual.md) §Diálogos) con estas exportaciones:
  - `type BotonDialogo = { text: string; style?: "default" | "cancel" | "destructive"; onPress?: () => void }`.
  - `mostrarDialogo(titulo: string, mensaje?: string, botones?: BotonDialogo[]): void`: tiene la misma firma que `Alert.alert` y encola el diálogo. Sin `botones` (o con una lista vacía), usa `[{ text: "OK" }]`.
  - `colaDialogos`: objeto con exactamente `actual()`, `elegir(indice)`, `suscribir(fn)` y `vaciar()`. `elegir(indice)` saca el diálogo actual y **después** ejecuta el `onPress` de ese botón. No hay forma de cerrar un diálogo sin pulsar uno de sus botones, igual que `Alert.alert` hoy (FR-021, research D16).
  - `DialogoHost()`: se suscribe a `colaDialogos` y, si `actual()` no es `null`, renderiza un `Modal` de React Native con:
    - props `transparent`, `animationType="fade"`, `statusBarTranslucent` y `onRequestClose={() => {}}`: el botón atrás de Android no hace nada;
    - fondo `View` a pantalla completa, sin acción al tocarlo, de color `tono(colores.texto, 0.5)` con opacidad 0,6;
    - una tarjeta `View` con `accessibilityViewIsModal`, fondo `superficie`, radio `radio.m`, relleno `espacio.xl`, margen horizontal `espacio.l` y ancho máximo 400;
    - el título con `Texto nivel="tituloSeccion"` y `accessibilityRole="header"`;
    - el mensaje, si lo hay, con `Texto nivel="normal"`, a `espacio.s` del título;
    - los botones con `Boton`: `cancel` → `variante="secundario"`, `destructive` → `variante="peligro"` y el resto → `variante="primario"`. Con 1 o 2 botones van en fila, alineados a la derecha, con `gap: espacio.s`; con 3 o más van apilados a lo ancho. Siempre en el orden de la llamada, con `espacio.l` sobre ellos.

  Verificar en la documentación de React Native 0.88 las props de `Modal` antes de usarlas. Debe pasar T017. Depende de T014, T015 y T017.
- [X] T019 [P] [US1] Crear `src/ui/Tarjeta.tsx` con `Tarjeta({ children })`: fondo `superficie`, borde 1 px `tono(texto, 0.18)` (decorativo, exento de 3:1), radio `radio.m`, relleno `espacio.l` y separación inferior `espacio.m`
- [X] T020 [P] [US1] Crear `src/ui/Tabla.tsx` con dos componentes. Todo texto con `Texto`.
  - `EncabezadoTabla({ columnas, alineaciones })`: `nivel="secundario"`, peso 600, color `textoSecundario` y línea inferior `tono(texto, 0.18)`.
  - `FilaTabla({ celdas, alineaciones })`:
    - `nivel="normal"`, relleno vertical `espacio.m` y divisoria `tono(texto, 0.18)`;
    - las celdas de monto van alineadas a la derecha, con `fontVariant: ["tabular-nums"]` y en un contenedor con `flexShrink: 0`, sin acortar;
    - las etiquetas largas pasan a varias líneas, sin `numberOfLines` (research D15, D21);
    - una celda puede recibir un nodo, como un `Monto` con su color, en lugar de texto.
- [X] T021 [P] [US1] Crear `src/ui/Total.tsx` con `Total({ etiqueta, centavos, color })`:
  - la etiqueta con `Texto nivel="normal"` y peso 600;
  - el monto con `Texto nivel="total"`, alineado a la derecha, con cifras tabulares y `flexShrink: 0`. Su color es la prop opcional `color` si se pasa; si no, `colores.primario` cuando `centavos >= 0` y `colores.error` cuando es negativo (FR-010, research D18);
  - línea superior de 1,5 px `primario` y relleno superior `espacio.s`;
  - es un solo elemento accesible: `accessible`, con `accessibilityLabel` igual a `` `${etiqueta}: ${formatearMonto(centavos)}` `` (FR-019).

  El monto se formatea con `formatearMonto` de `src/logica/dinero.ts`, sin modificarlo.
- [X] T022 [P] [US1] Ajustar `src/ui/Monto.tsx` y `src/ui/SinDatos.tsx` (FR-010, research D18):
  - **`Monto({ centavos, estilo, color })`**: usa `Texto nivel="normal"` con `fontVariant: ["tabular-nums"]` y `flexShrink: 0`. El color se elige así:
    - si se pasa la prop nueva opcional `color`, ese;
    - si no, `colores.error` cuando `centavos < 0`;
    - si no, `colores.texto`.

    El color va antes de `estilo` en el arreglo de estilos, y `estilo` ya no debe traer `color`. El texto sale de `formatearMonto`, que ya da `-$45,00`.
  - **`SinDatos`**: `Texto nivel="normal"`, color `textoSecundario`, centrado y relleno `espacio.xl`. El texto `TEXTO_SIN_DATOS` no cambia.
- [X] T023 [P] [US1] Ajustar `src/ui/Aviso.tsx` (FR-013, FR-018, FR-019) sin cambiar el texto de `textoAviso`:
  - fondo `tono(advertencia, 0.12)` o `tono(error, 0.12)`;
  - borde izquierdo de 4 px en `advertencia` o `error`;
  - texto con `Texto nivel="secundario"`, peso 600, en el color del estado y sin `numberOfLines`;
  - el contenedor es un solo elemento accesible (`accessible`, `accessibilityLabel={textoAviso(aviso, tipo)}`);
  - eliminar los hex `#E0B54A` y `#E8A1A1`.
- [X] T024 [US1] En `src/ui/Barras.tsx` (FR-006, research D3, D12, D15 y D21):
  - eliminar `COLORES_SERIE`; `colorSerie(i, n)` usa `rampaSeries(n)[i]`, con la serie más antigua como la más clara (intensidad 0,6). Con una sola serie se mantiene `fila.color`;
  - si `series.length > 3`, cada línea de barra muestra antes del valor una etiqueta corta derivada de `series[i]`: completa si es numérica (`/^\d+$/`) y, si no, sus 3 primeras letras. Va con `Texto nivel="secundario"`, color `textoSecundario` y ancho fijo de 36 pt;
  - el nombre del tipo es el **único** texto con `numberOfLines={1}` (con "…") en todo `app/` y `src/ui/`;
  - los valores van con cifras tabulares, `flexShrink: 0` y sin acortar;
  - en `TablaValores`, usar `EncabezadoTabla` y `FilaTabla` de `src/ui/Tabla.tsx`;
  - todo texto con `Texto`.

  Depende de T020.
- [X] T025 [P] [US1] Ajustar `src/ui/SelectorAnio.tsx` a tokens: `Texto nivel="normal"` con peso 600, color `primario`, alto mínimo `tactil` y espaciados `espacio.*`

### Pantallas (una tarea por archivo; mismo contenido y orden)

En cada pantalla:
- (1) todo `Text` pasa a `Texto` con el `nivel` adecuado; el `Text` sale del import de `react-native`;
- (2) todo `Alert.alert(` pasa a `mostrarDialogo(`, con los mismos argumentos, textos, botones, `style` y `onPress`; el `Alert` sale del import;
- (3) todos los `fontSize`, `padding/margin/gap` y colores literales pasan a tokens;
- (4) contenido y orden sin cambios.

- [X] T026 [US1] `app/_layout.tsx`:
  - montar `<DialogoHost />` una sola vez, como hermano de `Stack` y **fuera** del proveedor de datos (que solo muestra su pantalla de carga hasta que cargan los datos), para que se vea sobre cualquier pantalla;
  - fondo de pantallas `colores.fondo`;
  - cabeceras de navegación con fondo `superficie` y tinte `primario`. El título se renderiza con `headerTitle: ({ children }) => <Texto nivel="tituloPantalla" accessibilityRole="header">{children}</Texto>`, para aplicar el tope de 130% y anunciarlo como encabezado (FR-019, D19). Si "Catálogo de tipos de gasto" no cabe a 360 pt con la letra al 130%, usar `nivel="tituloSeccion"` y anotarlo en la fila "Título de pantalla" de `specs/002-rediseno-visual-profesional/contracts/guia-visual.md`;
  - pantalla de carga con `ActivityIndicator` color `primario` y `gap` igual a `espacio.m`;
  - mantener `StatusBar style="dark"`.

  Verificar en la documentación de Expo Router (SDK 58) la firma de `headerTitle`. Depende de T018.
- [X] T027 [US1] `app/(tabs)/_layout.tsx`:
  - pestaña activa en `primario`, inactiva en `textoSecundario`;
  - fondo `superficie` y borde superior `tono(texto, 0.18)`;
  - el título de la cabecera de cada pestaña igual que en T026 (`headerTitle` con `Texto`);
  - la etiqueta de cada pestaña con `tabBarLabel: ({ children, color }) => <Texto nivel="secundario" style={{ color }}>{children}</Texto>`, con el mismo texto, para aplicar el tope de 130%;
  - el selector de año sigue visible (FR-001 de 001);
  - los íconos emoji de las pestañas no se tocan (excepción de FR-006).

  Verificar las opciones en la documentación de Expo Router (SDK 58). Depende de T026.
- [X] T028 [P] [US1] `app/(tabs)/index.tsx` (Día):
  - contenedores con `Tarjeta`;
  - totales por tipo con `FilaTabla`, y total del día con `Total`;
  - lista de gastos con los montos a la derecha (`Monto`);
  - las 2 llamadas a `Alert.alert` ("Revisa tu catálogo", "Eliminar gasto") pasan a `mostrarDialogo`.
- [X] T029 [P] [US1] `app/gasto.tsx`: campos con `Campo` y `TextoError`, botón principal `Boton` primario, chips de tipo con `Chip` (sin acortar) y literales sustituidos por tokens
- [X] T030 [P] [US1] `app/catalogo.tsx`:
  - lista de tipos con `Tarjeta` y `FilaTabla`;
  - formulario con `Campo`;
  - chips de color con la prop `color`, que ya aplica `textoSobre`;
  - las 5 llamadas a `Alert.alert` pasan a `mostrarDialogo`: "No se puede eliminar", "Eliminar tipo de gasto", `Eliminar «…»` con sus 3 botones, el "Confirmar eliminación" anidado y "Confirmar reasignación". El anidado se sigue abriendo desde el `onPress` de "Eliminar todo", y la cola de T018 lo muestra después de cerrar el primero.
- [X] T031 [P] [US1] `app/confirmar-catalogo.tsx`: lista de tipos dentro de `Tarjeta` y literales sustituidos por tokens, sin añadir títulos
- [X] T032 [P] [US1] `app/(tabs)/presupuesto.tsx`:
  - secciones de ingresos, proyectados, ahorros e inversiones con `Seccion` y `Tarjeta`;
  - totales con `Total`;
  - **saldo libre**: `<Monto centavos={saldoEnVivo ?? 0} estilo={{ fontSize: texto.total.tamano, fontWeight: texto.total.peso }} color={(saldoEnVivo ?? 0) < 0 ? colores.error : colores.exito} />`, que conserva el significado actual: negativo en error, cero o positivo en éxito (excepción (b) de FR-010, research D18);
  - proyectado frente a real con `EncabezadoTabla` y `FilaTabla`; la **diferencia** usa `Monto` sin `color` (negativa → `error` por defecto), y se quita el `colores.peligro` escrito a mano;
  - avisos con `Aviso`;
  - "sin presupuesto" con el estilo de `SinDatos`, sin cambiar su texto;
  - "Eliminar presupuesto" pasa a `mostrarDialogo`.
- [X] T033 [P] [US1] `app/(tabs)/dashboard.tsx`:
  - gráficos con `Barras`, pasando `series` como hoy; la gama de azules y las etiquetas salen de T024;
  - tablas con `TablaValores` y totales con `Total`;
  - **comparativa** (research D18): el texto de la diferencia (monto y porcentaje) usa `color: colorDiferencia(f.diferencia ?? 0)` en lugar de los `colores.peligro`/`colores.exito` escritos a mano, y lo mismo para la fila de total. Así una subida va en `error` y una bajada en `exito`, como hoy;
  - "sin presupuesto" y "sin datos" con el estilo de `SinDatos`.
- [X] T034 [P] [US1] `app/(tabs)/reportes.tsx`:
  - filtros con `Chips` y `Chip`;
  - vista previa con `EncabezadoTabla`, `FilaTabla` y `Total`; en la comparativa de 2 meses, las celdas "Diferencia $" y "Diferencia %" con `colorDiferencia`;
  - las 2 llamadas a `Alert.alert` ("Sin datos", "No se pudo exportar") pasan a `mostrarDialogo`;
  - estado de exportación (research D14):
    - cambiar `useState(false)` por `useState<"pdf" | "xlsx" | null>(null)`;
    - en `exportar(formato)`, `setExportando(formato)` en lugar de `true`, y en el `finally` existente, `setExportando(null)`;
    - los dos `Boton` llevan `deshabilitado={exportando !== null}`, y cada uno `cargando={exportando === "pdf"}` o `cargando={exportando === "xlsx"}`;
    - la lógica de exportar, el `catch` y sus mensajes no cambian.
- [X] T035 [P] [US1] `app/(tabs)/ajustes.tsx`:
  - secciones con `Seccion` y `Tarjeta`, y botones `Boton` con su variante actual;
  - las 5 llamadas a `Alert.alert` pasan a `mostrarDialogo`: "No se pudo generar el respaldo", "No se pudo leer el archivo", "Respaldo no válido", "Restaurar respaldo" y el "Respaldo restaurado" que se abre desde el `onPress` de "Restaurar".

### Ícono, splash y barra de estado (FR-022, research D17)

- [X] T036 [P] [US1] Escribir `tests/presentacion/recursos.test.ts`, que debe fallar antes de T037. Lee `app.json` y `assets/expo.icon/icon.json` con `fs` y comprueba que:
  - la entrada `expo-splash-screen` de `expo.plugins` tiene `backgroundColor === colores.primario`;
  - `expo.android.adaptiveIcon.backgroundColor === tono(colores.primario, 0.14)`, que es `#E0E3E9`;
  - `fill["automatic-gradient"]` de `icon.json` es `"extended-srgb:"` seguido de los canales de `colores.primario` divididos entre 255, con 5 decimales, más `",1.00000"`. Para `#1F3A5F` es `0.12157,0.22745,0.37255`;
  - `expo.userInterfaceStyle === "light"`, que fija el modo claro.
- [X] T037 [US1] Cambiar solo estos colores:
  - en `app.json`, el `backgroundColor` de `expo-splash-screen` a `#1F3A5F` y `android.adaptiveIcon.backgroundColor` a `#E0E3E9`;
  - en `assets/expo.icon/icon.json`, `fill.automatic-gradient` a `extended-srgb:0.12157,0.22745,0.37255,1.00000`.

  Nada más cambia en esos archivos, y `splash-icon.png` no se toca. Debe pasar T036.
- [X] T038 [P] [US1] Recolorear **una sola vez** `assets/images/icon.png`, `assets/images/android-icon-foreground.png` y `assets/images/android-icon-background.png` con la regla de research D17:
  - para cada píxel con alfa > 0, calcular su luminancia relativa WCAG `Y`;
  - `t = min(1, (1 − Y) / (1 − 0.1789))`;
  - pintar el píxel con `tono("#1F3A5F", t)`, conservando su alfa.

  Usar un script de un solo uso **fuera del repositorio**, en el directorio temporal (Python + Pillow, por ejemplo), y no añadir dependencias al proyecto. Antes, copiar los originales a `specs/002-rediseno-visual-profesional/linea-base/iconos-originales/`. Comprobar que:
  - las dimensiones y el canal alfa son idénticos a los originales;
  - el celeste `#E6F4FE` queda cerca de `#E0E4E9` y el azul `#0274E0` cerca de `#1F3A5F`.

  `android-icon-monochrome.png`, `splash-icon.png` y `favicon.png` no cambian.

### Cierre de US1

- [X] T039 [US1] Ejecutar las búsquedas de [quickstart.md §1](./quickstart.md) (reglas 1–3 y 5–7 del contrato) sobre `app/` y `src/ui/` y corregir lo que aparezca. Deben quedar:
  - sin hex fuera de `tema.ts`;
  - sin `fontSize` numérico literal (solo `texto.<nivel>.tamano`);
  - sin `padding/margin/gap` literal distinto de 0;
  - sin `import { … Text … } from "react-native"` fuera de `src/ui/Texto.tsx`;
  - sin `Alert.alert`;
  - sin `numberOfLines` ni `ellipsizeMode` fuera de `src/ui/Barras.tsx`.
- [ ] T040 [US1] Ejecutar `npm test` y `npx tsc --noEmit`. Luego, en Android, seguir [quickstart.md §3](./quickstart.md) en Expo Go y [§3b](./quickstart.md) en una **development build** (`npx expo run:android` o `eas build --profile development`), porque el ícono y el splash no cambian en Expo Go. Hacerlo con anchos de 360 pt y 430 pt, con la letra del sistema al 100%, en "Grande" (≈130%) y al máximo, y con TalkBack. Para el punto SC-002, comparar cada pantalla y cada diálogo con `linea-base/tarjeta-paleta.html` (T013), sin herramientas técnicas. Anotar los resultados en `specs/002-rediseno-visual-profesional/linea-base/revision-us1.md`, incluida la comparación de cada diálogo con su captura de T001

**Checkpoint**: US1 entregable (MVP).

---

## Phase 4: User Story 2 - Reportes PDF con la misma imagen profesional (Priority: P2)

**Goal**: el PDF tiene encabezado con el nombre de la app, una tabla con jerarquía, diferencias en color y un pie con la línea "Generado: …", con variables CSS generadas desde `tema.ts` (FR-010, FR-014, FR-016).

**Independent Test**: exportar los 3 reportes en PDF y compararlos con `linea-base/`, según [quickstart.md §4](./quickstart.md).

- [X] T041 [US2] Escribir la parte PDF de `tests/presentacion/exportar.test.ts`, que debe fallar antes de T042. Importa `tests/presentacion/ayuda-exportar.ts` y, para cada uno de los 3 reportes de `reportesEjemplo()`, comprueba que:
  - la última línea de `textoVisible(htmlReporte(r))` empieza por `Generado:` y es exactamente igual a la línea de `r.encabezado` que empieza por `Generado:`;
  - quitando esa última línea y la primera ("HomePaymentControl"), el resto es igual a `__referencia__/<clave>.pdf.json`;
  - fuera del bloque `:root{…}` del HTML no aparece ningún `#[0-9a-fA-F]{3,8}`;
  - existe `<thead`;
  - no aparece la palabra "Página".

  Solo en la comparativa (research D18): en las columnas "Diferencia $" y "Diferencia %", la celda de la fila del tipo que sube lleva `class="sube"`, la del que baja lleva `class="baja"` y una celda con 0 no lleva ninguna de las dos. En la fila Total de la comparativa, las celdas de diferencia llevan `sube` o `baja` según el signo del total. La hoja de estilos contiene las reglas `tr.total td.sube` y `tr.total td.baja`, para que el color de `tr.total td` no las tape. En el resumen y el detalle no aparece `class="sube"`, `"baja"` ni `"negativo"`.
- [X] T042 [US2] Reescribir solo la plantilla de `htmlReporte` en `src/exportar/pdf.ts`, según research D7 y D18 y [contracts/presentacion-exportados.md](./contracts/presentacion-exportados.md). `exportarPdf` y `escapar` no cambian.
  - **Hoja de estilos**: `<style>` empieza con `variablesCss()` y usa solo `var(--…)`.
  - **Página**: `@page { size: A4; margin: 16mm 14mm 18mm; }`.
  - **Encabezado**:
    - primera línea "HomePaymentControl", en `text-transform: uppercase`, `--texto-secundario` y `--color-primario`;
    - `h1` con `--texto-tituloPantalla`;
    - el resto de líneas de `encabezado` en `--texto-secundario` y `--color-textoSecundario`;
    - separador de 2 px en `--color-primario`.
  - **Tabla**:
    - `thead { display: table-header-group }`, con fondo `--color-primario` y texto blanco;
    - filas alternas en `--fila-alterna`, y `tr { break-inside: avoid }`;
    - montos a la derecha con `font-variant-numeric: tabular-nums`;
    - `tr.total`, con la misma condición que hoy: peso 700, color `--color-primario` y borde superior de 1.5px en `--color-primario`.
  - **Diferencias y negativos**, según el valor numérico crudo `v` de la celda (sin tocar su texto):
    - si la columna es "Diferencia $" o "Diferencia %", `class="sube"` cuando `v > 0` y `class="baja"` cuando `v < 0`;
    - si no, toda celda de tipo `monto` con `v < 0` lleva `class="negativo"`;
    - CSS, después de la regla `tr.total td`: `td.sube, td.negativo, tr.total td.sube, tr.total td.negativo { color: var(--color-error) } td.baja, tr.total td.baja { color: var(--color-exito) }`. Así la fila Total conserva el color de sus diferencias (research D18).
  - **Pie**, último elemento del `body`, sin nada después: la línea de `reporte.encabezado` que empieza por `Generado:`, copiada literalmente, en `--texto-secundario` y sin número de página.
- [ ] T043 [US2] Ejecutar `npm test`, que debe pasar T041. Exportar en Android los 3 PDF de marzo, la comparativa de febrero contra marzo y uno de 60 gastos o más. Compararlos con `linea-base/` y anotar en `specs/002-rediseno-visual-profesional/linea-base/revision-us2.md` que:
  - los registros, montos, totales y líneas de encabezado son los mismos;
  - la cabecera de la tabla se repite en cada página;
  - no hay filas cortadas;
  - las diferencias van en rojo si suben y en verde si bajan;
  - el pie es correcto.

**Checkpoint**: US2 entregable independientemente de US3.

---

## Phase 5: User Story 3 - Reportes Excel con formato profesional (Priority: P3)

**Goal**: el Excel tiene título, encabezados, totales y diferencias con estilo real, anchos automáticos y autofiltro, sin cambiar ningún valor (FR-010, FR-015, FR-016).

**Independent Test**: exportar el detalle de un mes con 12 gastos y los otros 2 reportes, y compararlos con `linea-base/` según [quickstart.md §4](./quickstart.md).

- [X] T044 [US3] Añadir la parte Excel a `tests/presentacion/exportar.test.ts`, que debe fallar antes de T045–T046. Para cada reporte de `reportesEjemplo()`, comprueba que:
  - `celdas(libroReporte(r))` es idéntico a `__referencia__/<clave>.xlsx.json`;
  - en la fila de columnas, cada celda tiene `s.font.bold === true`, `s.font.color.rgb === "FFFFFFFF"` y `s.fill.fgColor.rgb === argb(colores.primario)`;
  - la celda A1 tiene `s.font.bold === true`;
  - la fila Total, si existe (en resumen y comparativa), tiene `s.font.bold === true` en todas sus celdas;
  - `!autofilter` existe;
  - `!merges` incluye `{ s: { r: 0, c: 0 }, e: { r: 0, c: columnas.length - 1 } }`.

  Solo en la comparativa: en "Diferencia $" y "Diferencia %", la celda que sube tiene `s.font.color.rgb === argb(colores.error)`, la que baja `argb(colores.exito)`, y su `v` y su `z` son los de la referencia. Además, ninguna celda tiene un `z` que contenga `[Red]`.
- [X] T045 [US3] En `libroReporte` de `src/exportar/excel.ts`, aplicar estilos `s` según [contracts/presentacion-exportados.md](./contracts/presentacion-exportados.md):
  - **Fila 1**: negrita, Calibri 12.
  - **Filas 2 a k**: Calibri 9, color `argb(colores.textoSecundario)`.
  - **Fila de columnas**: negrita, texto `FFFFFFFF`, fondo `argb(colores.primario)` (`patternType: "solid"`) y borde inferior.
  - **Datos**: Calibri 10.
  - **Fila Total**: solo en resumen y comparativa, con la misma condición que `pdf.ts` (`fila[0] === "Total" && clave !== "detalle"`). En negrita y con borde superior `argb(colores.primario)`.
  - **Diferencias y negativos** (research D18): en las columnas "Diferencia $" y "Diferencia %", `font.color.rgb = argb(colores.error)` si `v > 0` y `argb(colores.exito)` si `v < 0`. En cualquier otra celda de monto con `v < 0`, `argb(colores.error)`. Este color se combina con los demás estilos de la celda, como la negrita del total.
  - **Formatos numéricos**: conservar sin cambios `celda.z` de moneda `"$"#,##0.00` y de porcentaje `0.0"%"`.
- [X] T046 [US3] En `src/exportar/excel.ts`:
  - sustituir los anchos fijos (`24`/`16`) por `wch = max(10, min(50, longitud del texto mostrado más largo de la columna + 2))`;
  - añadir `!merges` de la fila 1 a lo ancho de `reporte.columnas.length`;
  - añadir `!autofilter`, desde la fila de columnas hasta la última fila de datos;
  - el nombre de la hoja (`"Reporte"`) no cambia y la fecha sigue como texto `DD/MM/AAAA`.
- [ ] T047 [US3] Ejecutar `npm test`, que debe pasar T044. Abrir en Excel o Google Sheets los archivos exportados en Android, incluida la comparativa de febrero contra marzo, y compararlos con `linea-base/`. Comprobar:
  - mismas filas y valores;
  - los montos se pueden sumar;
  - los estilos se ven;
  - las diferencias van en rojo si suben y en verde si bajan;
  - ninguna columna muestra "#####".

  Anotar en `specs/002-rediseno-visual-profesional/linea-base/revision-us3.md`

**Checkpoint**: las 3 historias completas.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T048 Ejecutar `grep -rn coloresAntiguos app src` y migrar cualquier uso restante en `app/` o `src/ui/` a los nombres nuevos
- [X] T049 Ejecutar `grep -rnE "colores\.(tarjeta|textoSuave|peligro|primarioSuave|peligroSuave|advertenciaSuave|borde|deshabilitado)" app src` y sustituir cada aparición por su equivalente nuevo de T012
- [X] T050 Ejecutar todas las búsquedas de [quickstart.md §1](./quickstart.md) sobre `app/`, `src/ui/` y `src/exportar/` y dejarlas vacías. Confirmar también que `grep -rn "Alert" src/datos` solo muestra las 2 llamadas de `contexto.tsx`, que son la excepción documentada en research D16
- [X] T051 Ejecutar `npm test`, `npm run lint` y `npx tsc --noEmit` en `mobile/`. Todo pasa, incluidas las pruebas de tema, diálogo, recursos y exportar, y `sha256sum -c ../specs/002-rediseno-visual-profesional/linea-base/huella.txt` responde `OK` en todos los archivos, lo que prueba que `src/datos/`, `src/logica/` y `tests/logica/` no cambiaron
- [ ] T052 Seguir [quickstart.md §2](./quickstart.md) y anotar el resultado en `specs/002-rediseno-visual-profesional/linea-base/revision-final.md`:
  - instalar sobre la versión anterior;
  - restaurar `linea-base/antes.json`, que debe dar 0 nuevos y 0 actualizados, ahora con el diálogo propio;
  - comprobar que un respaldo nuevo se restaura en la versión anterior;
  - recorrer completo [001/quickstart.md](../001-control-gastos-hogar/quickstart.md) (SC-003).
- [ ] T053 Seguir [quickstart.md §5](./quickstart.md): registrar un gasto debe llevar menos de 30 s (SC-007). Si es posible, hacer la prueba con 10 personas (SC-006, SC-008). Anotar en `specs/002-rediseno-visual-profesional/linea-base/revision-final.md`
- [ ] T054 Repetir T040, T043 y T047 en un iPhone con VoiceOver, en una development build de iOS para ver el ícono y el splash, con Texto más grande en el nivel equivalente a 130% y al máximo. Anotar en `specs/002-rediseno-visual-profesional/linea-base/revision-ios.md`
- [X] T055 En `src/ui/tema.ts`, eliminar `coloresAntiguos` y la unión temporal, de modo que `colores` vuelva a tener solo las 9 claves base (data-model: no queda ningún alias antiguo). Ejecutar de nuevo `npx tsc --noEmit` y `npm test`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (T001–T007)**: T001–T003 antes de tocar código. T004 → T005, y T005 se ejecuta **antes** de T006 y de cualquier cambio en `src/exportar/`. T006 → T007.
- **Foundational (T008–T013)**: depende de Setup y bloquea US1, US2 y US3. T008 primero (pruebas). T009 → T010 → T011 → T012 van en orden porque tocan el mismo archivo. T013 al final; su tarjeta de la paleta se necesita en T040 y T054.
- **US1 (T014–T040)**: depende de Foundational.
  - T014 (`Texto`) antes de todo lo demás de US1.
  - T014 → T015 → T016, los dos últimos en `controles.tsx`.
  - T017 en paralelo con T015–T016. T018 requiere T014, T015 y T017.
  - T019–T023 y T025 en paralelo entre sí, tras T014. T020 antes de T024.
  - T026 requiere T018. T026 → T027.
  - T028–T035 en paralelo, tras T016, T018–T025 y T026. T034 requiere la prop `cargando` de T015.
  - T036 → T037. T038 es independiente de T036–T037 (otros archivos) y puede ir en paralelo con las pantallas.
  - T039–T040 al final.
- **US2 (T041–T043)**: depende de Foundational y de T004–T005. Es independiente de US1 y US3.
- **US3 (T044–T047)**: depende de Foundational y de T004–T007. Es independiente de US1 y US2. T041 y T044 editan el mismo archivo de pruebas, así que no deben hacerse a la vez.
- **Polish (T048–T055)**: después de las historias que se entreguen. T055 va al final, solo tras T048–T049.

### User Story Dependencies

- **US1 (P1)**: sin dependencias de otras historias.
- **US2 (P2)**: sin dependencias de otras historias. Usa `colores`, `variablesCss` y `colorDiferencia`/clases de `tema.ts` (Foundational), no componentes de US1.
- **US3 (P3)**: sin dependencias de otras historias.

---

## Parallel Example: User Story 1

```text
# Tras T014 (Texto):
T015→T016 src/ui/controles.tsx      T017 tests/presentacion/dialogo.test.ts
T019 src/ui/Tarjeta.tsx   T020 src/ui/Tabla.tsx   T021 src/ui/Total.tsx
T022 Monto/SinDatos       T023 src/ui/Aviso.tsx   T025 src/ui/SelectorAnio.tsx
T036 tests/presentacion/recursos.test.ts          T038 recoloreo de PNG (fuera del repo)
# T018 dialogo.tsx tras T015+T017; T024 Barras.tsx tras T020

# Tras T018 y T026–T027, pantallas en paralelo:
T028 index.tsx   T029 gasto.tsx   T030 catalogo.tsx   T031 confirmar-catalogo.tsx
T032 presupuesto.tsx   T033 dashboard.tsx   T034 reportes.tsx   T035 ajustes.tsx
```

## Parallel Example: US2 y US3

```text
# Tras Foundational, US2 (src/exportar/pdf.ts) y US3 (src/exportar/excel.ts) pueden avanzar
# en paralelo; solo deben coordinar las ediciones de tests/presentacion/exportar.test.ts.
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Setup (T001–T007): la línea base (también los diálogos, el splash y el ícono), la huella y la referencia, **antes** de cualquier cambio.
2. Foundational (T008–T013).
3. US1 (T014–T040). Validar con quickstart §3 y §3b y **parar a revisar**: es lo que el usuario ve a diario.

### Incremental Delivery

1. MVP (US1) → entregar. Para ver el ícono y el splash hace falta una compilación nueva.
2. US2 (PDF) → validar con quickstart §4 → entregar.
3. US3 (Excel) → validar con quickstart §4 → entregar.
4. Polish (T048–T055) para cerrar: sin nombres de colores antiguos, búsquedas vacías, huella intacta y datos sin regresión.

### Notes

- Cada tarea debe dejar la app compilando y `npm test` en verde. Excepción: las pruebas escritas para fallar primero (T008, T017, T036, T041, T044) quedan en rojo solo hasta la tarea que las cumple.
- Si una tarea exigiera cambiar un texto, un cálculo o un archivo de `src/logica/` o `src/datos/`, detenerse: queda fuera de alcance (FR-001).
- `tests/presentacion/__referencia__/` se genera una sola vez (T005) y no se regenera después de los cambios.
- Al pasar a `mostrarDialogo`, revisar que cada llamada conserve exactamente sus argumentos. Es un cambio de nombre, no una reescritura del flujo.
