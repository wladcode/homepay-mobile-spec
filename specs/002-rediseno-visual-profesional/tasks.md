---

description: "Task list: Rediseño visual de HomePaymentControl — dirección \"Cuaderno cálido\""
---

# Tasks: Rediseño visual de HomePaymentControl — dirección "Cuaderno cálido"

**Input**: Design documents from `/specs/002-rediseno-visual-profesional/` (spec reescrita el 2026-12-01, plan del 2026-12-02)

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/guia-visual.md](./contracts/guia-visual.md), [contracts/presentacion-exportados.md](./contracts/presentacion-exportados.md), [quickstart.md](./quickstart.md)

**Tests**: Sí. CLAUDE.md exige pruebas para toda función de `src/logica/`, y el plan reescribe `tests/presentacion/tema.test.ts` y `exportar.test.ts`. Las pruebas de lógica se escriben antes que la función y deben fallar primero.

**Punto de partida**: el código de `master` (versión azul marino de esta spec, ya implementada). Ya existen `tema.ts`, `Texto`, `dialogo.tsx`/`mostrarDialogo`, `Tarjeta`, `Tabla`, `Total`, `Aviso`, `Monto`, `Barras`, `SelectorAnio`, `SinDatos` y el Excel con `xlsx-js-style`: se **reescriben**, no se crean de cero.

**Reglas para todas las tareas** (no se repiten en cada una):
- Ningún texto visible cambia salvo la lista cerrada de FR-001. Ninguna función, opción, flujo, validación ni cálculo cambia.
- Colores, tamaños, familias, radios y espacios salen solo de `mobile/src/ui/tema.ts` (FR-006). Nada de hex literales en `app/` ni en `src/ui/` fuera de `tema.ts`.
- Todo texto se dibuja con `Texto` (nunca `<Text>`); diálogos con `mostrarDialogo` (nunca `Alert.alert` en `app/`).
- Rutas relativas a la raíz del repositorio. Comandos desde `mobile/`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1–US5)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: línea base de la versión actual y archivos de fuentes/íconos.

- [ ] T001 Rehacer la línea base de la versión azul marino actual en `specs/002-rediseno-visual-profesional/linea-base/`: capturas (360 pt, texto al 100 %) de las 9 pantallas, barra inferior, un diálogo de confirmación, splash e ícono en `linea-base/capturas/`; PDF y Excel de los 3 reportes ("Resumen", "Comparativa", "Detalle") con la muestra de quickstart §0.3 en `linea-base/exportados/`; y en `linea-base/huella.txt` el SHA-256 de `mobile/src/logica/reportes.ts`, `dinero.ts`, `fechas.ts` y `validaciones.ts` (reemplaza el contenido anterior). Copiar también `mobile/assets/images/splash-icon.png` a `linea-base/iconos-originales/`.
- [X] T002 [P] Agregar las fuentes de texto en `mobile/assets/fonts/`: `Fraunces_72pt-SemiBold.ttf`, `Inter_18pt-Regular.ttf`, `Inter_18pt-Medium.ttf`, `Inter_18pt-SemiBold.ttf` (TTF estáticos de las distribuciones oficiales, licencia SIL OFL 1.1) con `OFL-Fraunces.txt` y `OFL-Inter.txt`. Fraunces 400 NO se incluye (plan, Complexity Tracking). Máximo 5 archivos de fuente en total contando el de íconos (FR-011).
- [X] T003 [P] Copiar `mobile/node_modules/@expo-google-fonts/material-symbols/300Light/MaterialSymbols_300Light.ttf` a `mobile/assets/fonts/MaterialSymbolsOutlined-300.ttf` y agregar `mobile/assets/fonts/LICENSE-MaterialSymbols.txt` (Apache 2.0). No importar `@expo-google-fonts/material-symbols` desde el código (research R3).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: guía visual, carga de fuentes, `Texto`, `Icono` y estados comunes. Nada de las historias empieza antes.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T004 Reescribir `mobile/tests/presentacion/tema.test.ts` según [contracts/guia-visual.md](./contracts/guia-visual.md): (a) `colores` tiene exactamente los 18 tokens y hex de la Tabla 1; (b) contrastes de la columna "Contraste" de la Tabla 1 (`tinta`/`fondo` ≥ 16, `tintaSecundaria`/`fondo` ≥ 4,5, `acento` con blanco ≥ 4,5, `acentoOscuro`/`acentoSuave` ≥ 4,5, `exito`/`advertencia`/`error` sobre `fondo` y sobre su `*Suave` ≥ 4,5, `bordeControl`/`fondo` ≥ 3, `exitoRelleno`/`superficieHundida` ≥ 3, `tintaTenue`/`superficieHundida` ≥ 3); (c) `rampaSeries(n)` va de claro a oscuro, termina en `tinta` y su primer tono tiene ≥ 3:1 sobre `fondo` para n = 2..12; (d) `textoSobre` da blanco para los 6 colores de la Tabla 2; (e) `Object.keys(tipografia)` tiene 7 niveles con los tamaños/interlineados de la Tabla 3; (f) `espacio` = `[0,4,8,12,16,20,24,32,48]` y `tactil === 48`; (g) ningún valor de `colores` es azul (tono HSL entre 190° y 250° con saturación > 25 %); (h) `app.json` usa `#FAF7F2` como fondo del splash y del ícono adaptativo; (i) `colorAvance`, `colorDiferencia`, `colorMonto`, `colorSaldoLibre` y `argb`. Debe fallar con el `tema.ts` actual.
- [X] T005 Reescribir `mobile/src/ui/tema.ts` según [contracts/guia-visual.md](./contracts/guia-visual.md) §1–§4 y §8: `colores` (18 tokens), `BLANCO`, `mezclar`, `rampaSeries` (`mezclar(tinta, fondo, 0.55 → 1.0)`), `filaAlterna = fondo`, `velo` (tinta al 40 %), `sombra`, `contraste`, `textoSobre`, `argb`, `colorMonto`, `colorDiferencia`, `colorSaldoLibre`, `colorAvance`, `tipografia` (7 niveles con `familia`, `pesoRespaldo`, `tamano`, `interlineado`, `tamanoPdf`, `mayusculas`), `escalaMaximaTexto = 1.3`, `espacio`, `medidas`, `radio`, `tactil = 48`, `icono`, `movimiento` y `variablesCss()` (incluye `--familia-serif` y `--familia-sans`). Eliminar `primario`, `texto`, `textoSecundario`, `tono`, `borde`, `bordeCampo`, `fondoDeshabilitado`, `fondoDialogo` y el tipo `NivelTexto` viejo. T004 pasa. (Los errores de tipo en el resto del código se resuelven en las tareas siguientes.)
- [X] T006 Cargar fuentes en `mobile/app/_layout.tsx`: `SplashScreen.preventAutoHideAsync()` (de `expo-splash-screen`) a nivel de módulo; `useFonts` de `expo-font` con `Fraunces-SemiBold`, `Inter-Regular`, `Inter-Medium`, `Inter-SemiBold` y `MaterialSymbols` desde `mobile/assets/fonts/`; ocultar el splash cuando cargan **o fallan**; si fallan, seguir con la fuente del sistema (nunca pantalla en blanco). Exponer el estado "fuentes listas" en un módulo pequeño `mobile/src/ui/fuentes.ts` (`marcarFuentes(ok)`, `fuentesListas()`) que leen `Texto` e `Icono`. Cambiar el `ActivityIndicator` de carga a `colores.acento` y `StatusBar style="dark"`.
- [X] T007 Reescribir `mobile/src/ui/Texto.tsx` con los 7 niveles (`cifraProtagonista`, `tituloPantalla`, `total`, `tituloSeccion`, `cuerpo`, `secundario`, `etiqueta`; por defecto `cuerpo`): con fuentes listas usa `fontFamily` del nivel y no `fontWeight`; sin ellas usa `pesoRespaldo`; `lineHeight` del nivel; color por defecto `tinta` (`tintaSecundaria` en `secundario` y `etiqueta`); `etiqueta` en mayúsculas con `letterSpacing: 0.6` salvo prop `sinMayusculas`; `total` y `cifraProtagonista` con `fontVariant: ["tabular-nums"]`; prop `cifras` para usar Inter 500 tabular en montos de filas; títulos con `textBreakStrategy="balanced"` (Android) y `lineBreakStrategyIOS="push-out"`; mantiene `maxFontSizeMultiplier={escalaMaximaTexto}`.
- [X] T008 [P] Crear `mobile/src/ui/Icono.tsx`: prop `nombre` con la unión cerrada de [contracts/guia-visual.md](./contracts/guia-visual.md) §7 (`dia`, `presupuesto`, `dashboard`, `reportes`, `ajustes`, `anterior`, `siguiente`, `mas`, `abrir`, `cerrar-panel`, `cerrar`, `filtro`, `buscar`, `agregar`, `marca`, `info`, `advertencia`, `error`, `ok`, `vacio-dia`, `vacio-grafico`, `vacio-lista`); mapa `nombre → código` tomado de `node_modules/@expo-google-fonts/material-symbols/symbols.json` (nombres Material entre paréntesis en el contrato); dibuja el glifo con `fontFamily: "MaterialSymbols"`, `allowFontScaling={false}`, tamaño `icono.normal` (24) por defecto y color `tintaSecundaria` por defecto; decorativo (`accessibilityElementsHidden`, `importantForAccessibility="no"`). Si las fuentes no cargaron, ocupa el mismo espacio vacío.
- [X] T009 Reescribir `mobile/src/ui/controles.tsx` con la Tabla 4 (contrato §5) y `Pressable` con estilo según `pressed`: escala `movimiento.escalaPresionado` (0,97) salvo `useReducedMotion()` de `react-native-reanimated`, y fondo un paso más oscuro (`acentoOscuro` en principal, `superficieHundida` en el resto). `Boton` con `variante: "principal" | "secundario" | "destructivo" | "enlace"`, `cargando` (indicador `acento` junto al texto, texto sin cambios), `deshabilitado` (`superficieHundida` + `tintaTenue` + `disabled`), `icono?` (20 pt), radio 12, altura ≥ 48. `BotonIcono` recibe `icono: NombreIcono` y `etiqueta` obligatoria, área 48 × 48, deshabilitado en `tintaTenue`. `Chip` en reposo `superficieHundida`/`tinta`, seleccionado `tinta`/`fondo` o color de categoría con `textoSobre`, radio completo, `hitSlop` hasta 48. `Campo`: fondo `superficie`, borde `bordeControl`, radio 12, alto 48, etiqueta encima en `secundario` 500, error debajo en `error` con `Icono error`, `placeholderTextColor = colores.tintaSecundaria` (FR-032; nunca `tintaTenue`, que no llega a 4,5:1). `Pantalla` con margen lateral 20 sobre `fondo`; `Seccion` con título `tituloSeccion` (`accessibilityRole="header"`), 32 entre secciones y 12 al contenido; `Etiqueta` en nivel `etiqueta`; `FilaChips` con separación 8. Mantener las firmas usadas por las pantallas salvo `BotonIcono.icono` y la variante `peligro`→`destructivo` si existiera.
- [X] T010 Regenerar la tarjeta de referencia como `specs/002-rediseno-visual-profesional/linea-base/tarjeta-referencia.html` (reemplaza `tarjeta-paleta.html`): los 18 colores de la Tabla 1 con hex, los tonos derivados (rampa de 2 a 12, fila alterna), la paleta de categorías (Tabla 2), una muestra de los 7 niveles de texto en Fraunces/Inter y los íconos de [contracts/guia-visual.md](./contracts/guia-visual.md) §7.

**Checkpoint**: tarjeta de referencia disponible (T010); `npx tsc --noEmit` solo falla en pantallas/componentes que aún usan tokens viejos; `npm test` pasa `tema.test.ts`.

---

## Phase 3: User Story 1 - Identidad "Cuaderno cálido" en toda la app (Priority: P1) 🎯 MVP

**Goal**: las 9 pantallas, la barra inferior, los diálogos, el splash y el ícono comparten papel crema, tinta, un único acento terracota, Fraunces + Inter e íconos de línea; las categorías predeterminadas pasan a la paleta nueva sin tocar colores elegidos por el usuario.

**Independent Test**: quickstart §2 (datos y compatibilidad) y la fila "Todas", "Barra inferior" y "Gasto / formularios" de quickstart §3, comparando con la tarjeta de referencia (SC-001 a SC-005, SC-007, SC-015, SC-016).

### Tests for User Story 1

- [X] T011 [P] [US1] Crear `mobile/tests/logica/colores-fabrica.test.ts` (debe fallar primero): `actualizarColoresFabrica` cambia `necesarios #2E7D32→#4A6150`, `no-necesarios #EF6C00→#B45309`, `pago-deudas #C62828→#7C5C8A`, `servicios-basicos #1565C0→#3D5A80`, `otros #546E7A→#6B6259`, también con hex en minúsculas; no cambia un predeterminado con otro color, ni un tipo con `predeterminado: false` aunque tenga el color anterior; no cambia `modificado` ni otros campos; es idempotente. `combinar`: (a) respaldo con colores de fábrica anteriores → quedan los nuevos; (b) local de fábrica más reciente + respaldo con color elegido por el usuario en "otros" → queda el color del usuario y el resto del registro ganador; (c) local con color del usuario + respaldo de fábrica más reciente → queda el color del usuario; (d) ambos con colores del usuario → gana el más reciente (regla actual). `datosIniciales()` usa los colores nuevos. `PALETA_COLORES` es exactamente `["#4A6150","#B45309","#7C5C8A","#3D5A80","#6B6259","#2F7470"]`. `validarRespaldo` acepta un respaldo v2 con los colores nuevos y la versión sigue en 2.

### Implementation for User Story 1

- [X] T012 [US1] En `mobile/src/datos/modelo.ts`: `PALETA_COLORES` = los 6 colores de la Tabla 2 en el orden de T011; `TIPOS_PREDETERMINADOS` con los colores nuevos de [data-model.md](./data-model.md) §1.1; nueva constante exportada `COLORES_FABRICA_ANTERIORES: Readonly<Record<string, string>>` con los 5 colores anteriores por `id`. `VERSION_ESQUEMA` sigue en 2.
- [X] T013 [US1] En `mobile/src/logica/respaldo.ts`: función pura exportada `actualizarColoresFabrica(tipos)` (data-model §1.1: "solo si `predeterminado === true`, el `id` está en la tabla y el color guardado es exactamente el anterior (comparación sin distinguir mayúsculas)"; "No cambia `modificado` ni ningún otro campo"). En `combinar`, aplicarla a `respaldo.datos.tipos` antes de `mapearTipos`, y tras `combinarEntidad("tipo", …)` aplicar la regla de color de data-model §1.1 (ganador con color de fábrica anterior o nuevo de ese `id` + perdedor con color que no es de fábrica → color del perdedor) solo para tipos predeterminados presentes en ambos lados. No cambiar `migrarDatos` ni `validarRespaldo`. T011 pasa.
- [X] T014 [US1] En `mobile/src/datos/almacen.ts` `cargarDatos`: aplicar `actualizarColoresFabrica` a `tipos` del resultado de `migrarDatos(contenido)` (sin escribir el archivo en ese momento; se guarda en el siguiente guardado normal).
- [X] T015 [P] [US1] Barra inferior y cabeceras de pestañas en `mobile/app/(tabs)/_layout.tsx` (FR-016, FR-029, research R12): quitar emojis; `tabBarIcon` con `Icono` (`dia`, `presupuesto`, `dashboard`, `reportes`, `ajustes`) en `acentoOscuro` sobre una píldora `acentoSuave` (radio completo, solo detrás del ícono) si `focused`, y en `tintaSecundaria` si no (FR-008b, FR-029); `tabBarLabel` con `Texto nivel="etiqueta" sinMayusculas numberOfLines={2}` en `acento` si `focused` y `tintaSecundaria` si no; `tabBarStyle` fondo `superficie` con borde superior 1 px `borde`; `headerStyle` fondo `fondo` sin sombra; `headerTitle` con `Texto nivel="tituloPantalla" accessibilityRole="header"` alineado a la izquierda; `sceneStyle` `fondo`. (El selector de año se trata en US2, T031.)
- [X] T016 [P] [US1] Cabeceras de pantallas apiladas en `mobile/app/_layout.tsx`: `headerStyle` en `fondo` sin sombra, `headerTintColor` `tinta`, título con `fontFamily` de `tituloPantalla` (o `headerTitle` con `Texto`), `contentStyle` `fondo`; mismos títulos y `headerBackTitle: "Atrás"`.
- [X] T017 [P] [US1] Reescribir `mobile/src/ui/dialogo.tsx` (FR-030): `Modal` transparente con `animationType="none"`, velo `velo`, caja `superficie` radio 16 con `sombra`, título `tituloSeccion`, mensaje `cuerpo`, botones con `Boton` (cancel → secundario, destructive → destructivo con contorno `error`, default → enlace o principal según el caso actual), entrada/salida `FadeIn`/`FadeOut` de Reanimated de 200 ms con `ReduceMotion.System`. Conservar cola, textos, orden, "OK" por defecto y que atrás/tocar fuera no cierran ni ejecutan. `mobile/tests/presentacion/dialogo.test.ts` sigue pasando sin cambios.
- [X] T018 [P] [US1] Adaptar `mobile/src/ui/Tarjeta.tsx` (fondo `superficie`, borde 1 px `borde`, radio 16, relleno 16, sin sombra), `mobile/src/ui/Total.tsx` (rótulo `etiqueta`, monto en `total` Fraunces con `colorMonto`, línea superior 1 px `borde`, un solo elemento accesible "Etiqueta: $monto"), `mobile/src/ui/Monto.tsx` (cifras tabulares, alineado a la derecha, negativos en `error`) y `mobile/src/ui/Tabla.tsx` (encabezados en `etiqueta` `tintaSecundaria`, filas ≥ 56 con separador 1 px `borde` alineado con el texto, montos a la derecha; FR-022).
- [X] T019 [P] [US1] Adaptar `mobile/src/ui/Barras.tsx`: colores de categoría tal cual, comparativas con la nueva `rampaSeries`, etiqueta corta de periodo junto al valor cuando hay más de 3 series (se mantiene), textos con `Texto`, "…" solo en nombres de categoría.
- [X] T020 [P] [US1] Adaptar `mobile/src/ui/SelectorItem.tsx` (buscador "categoría › ítem"): campo como `Campo` de FR-032 con `Icono buscar`, filas de resultados ≥ 56 con estados de la Tabla 4; mismos mensajes y comportamiento de la spec 003.
- [X] T021 [US1] Aplicar la guía (solo estilos, colores, `Texto` con los niveles nuevos, `Icono` en lugar de ◀ ▶ ✕ ✓ y variantes de `Boton`) sin reorganizar todavía, en `mobile/app/(tabs)/index.tsx`, `mobile/app/(tabs)/presupuesto.tsx`, `mobile/app/(tabs)/dashboard.tsx`, `mobile/app/(tabs)/reportes.tsx` y `mobile/app/(tabs)/ajustes.tsx`: reemplazar todo uso de tokens eliminados en T005 (`colores.primario`, `colores.texto`, `nivel="normal"`, etc.), `BotonIcono icono="◀"/"▶"` → `anterior`/`siguiente`, `"✕"` → `cerrar`. La app compila y funciona igual.
- [X] T022 [US1] Igual que T021 en `mobile/app/catalogo.tsx`, `mobile/app/items.tsx`, `mobile/app/gasto.tsx` y `mobile/app/confirmar-catalogo.tsx`; en el formulario de categoría de `catalogo.tsx`, ofrecer `PALETA_COLORES` (6 colores) con la marca `Icono marca` en `textoSobre(color)` en lugar de "✓", y si el color actual de la categoría no está en la paleta, mostrarlo como muestra adicional al inicio de la fila, seleccionado, y conservarlo al guardar si no se elige otro (data-model §1.2). Mismos campos y validaciones.
- [X] T023 [P] [US1] Splash, ícono y barra de estado (FR-039, research R10): en `mobile/app.json`, `expo-splash-screen.backgroundColor` y `android.adaptiveIcon.backgroundColor` = `#FAF7F2`; recolorear con el mismo dibujo y canal alfa `mobile/assets/images/splash-icon.png` (símbolo en `#C2410C`), `icon.png`, `android-icon-foreground.png`, `android-icon-background.png` (crema y terracota) y el relleno de `mobile/assets/expo.icon/icon.json`; `android-icon-monochrome.png` no cambia; `userInterfaceStyle: "light"` se mantiene.

**Checkpoint**: `npx tsc --noEmit` y `npm test` pasan; toda la app se ve en la paleta nueva con las fuentes e íconos nuevos y sin cambios de disposición.

---

## Phase 4: User Story 2 - El dinero manda y los controles ceden espacio (Priority: P2)

**Goal**: cifra protagonista en Día, Presupuesto y Dashboard; filtros plegados; tira de meses; controles segmentados; un botón relleno por pantalla; menú ⋯ en Catálogo; sin selector de año en Ajustes.

**Independent Test**: en 360 × 780 pt, quickstart §3 filas Día, Presupuesto, Dashboard, Reportes y Catálogo (SC-006, SC-012 a SC-014, SC-017 a SC-019, SC-027 a SC-029); luego repetir todas las acciones de 001 y 003 (SC-030).

### Tests for User Story 2

- [X] T024 [P] [US2] Crear `mobile/tests/logica/avance.test.ts` (debe fallar primero) para `avancePresupuesto(real, proyectado)` según data-model §2.1: `undefined` y `0` → `null`; 79,9 % (79.900 sobre 100.000) → `{ porcentaje: 79, estado: "bien" }`; 80 % → 80 `"atencion"`; 100 % exacto → 100 `"atencion"`; 10.001 sobre 10.000 → 100 `"superado"`; 135 % → 135 `"superado"`; 72.000 sobre 100.000 → 72 `"bien"`; y que para cualquier par coincide con los umbrales de `avisoTipo` (`superado` ⇔ `"superado"`, `ochenta` ⇔ `"atencion"`).
- [X] T025 [P] [US2] Crear `mobile/tests/logica/resumen-filtros.test.ts` (debe fallar primero) para `resumenFiltros` según data-model §2.2: Día por defecto → `"Todos los tipos · Gastos y reposiciones"`, `hayFiltroActivo: false`; categoría "otros" + solo reposiciones → `"otros · Solo reposiciones"`, `true`; 3 categorías → `"3 tipos · …"`; solo gastos → `"… · Solo gastos"`; Reportes con periodo mes diciembre → `"Mes · Diciembre · Todos los tipos · Gastos y reposiciones"`; el periodo no cuenta como filtro activo.

### Implementation for User Story 2

- [X] T026 [US2] Implementar `avancePresupuesto(real: Centavos, proyectado: Centavos | undefined): { porcentaje: number; estado: "bien" | "atencion" | "superado" } | null` en `mobile/src/logica/calculos.ts` (`Math.trunc(real * 100 / proyectado)`; `superado` si `real > proyectado`; `atencion` si `real * 100 >= proyectado * 80`). T024 pasa.
- [X] T027 [US2] Implementar `resumenFiltros(...)` en el archivo nuevo `mobile/src/logica/filtros.ts` (no editar `reportes.ts`: su huella debe coincidir con la línea base; puede importar de él tipos y nombres de periodo) que recibe la misma forma de filtro que usan Día (categorías y reposición) y Reportes (`FiltroReporte`) más la lista de tipos, y devuelve `{ texto, hayFiltroActivo }` con los textos exactos de FR-019 (nombres de periodo y mes como ya los muestra la pantalla de Reportes). T025 pasa.
- [X] T028 [P] [US2] Crear `mobile/src/ui/CifraProtagonista.tsx` (FR-017, FR-012): `Tarjeta` con relleno 20; rótulo en `etiqueta`; cifra en `cifraProtagonista` `tinta` con `numberOfLines={1}`, `adjustsFontSizeToFit`, `minimumFontScale={22 / 40}`; `detalle?` en `secundario`; `children` para la barra; todo como un solo elemento accesible "Rótulo: $monto".
- [X] T029 [P] [US2] Crear `mobile/src/ui/BarraAvance.tsx`: props `avance` (resultado de `avancePresupuesto`) y `nombreMes`; pista `superficieHundida` de alto `medidas.altoBarraAvance` (6) y radio completo; relleno `colorAvance(estado)` con ancho `min(porcentaje, 100) %`; debajo `Texto nivel="secundario"` "`${porcentaje} % del presupuesto de ${nombreMes}`" (mes en minúsculas de `fechas.ts`). No se renderiza si `avance` es `null`.
- [X] T030 [P] [US2] Crear `mobile/src/ui/Segmentado.tsx` (FR-018): props `opciones: { valor, titulo }[]`, `valor`, `onCambio`, `etiqueta`; fondo `superficieHundida` radio 12; segmento activo `tinta` con texto `fondo`; cada segmento ≥ 48 de alto; si no caben con su texto completo, `ScrollView` horizontal dentro de la fila (nunca abrevia ni corta); `accessibilityRole="tab"` con `accessibilityState.selected`.
- [X] T031 [P] [US2] Crear `mobile/src/ui/TiraMeses.tsx` (FR-018): Ene…Dic en un `ScrollView` horizontal de una línea con `Chip`; props `seleccion: string | string[]` ("AAAA-MM"), `multiple?`, `anio`, `onCambio`, `deshabilitado?(mes)` (para meses futuros si la pantalla actual los bloquea); al montar, `scrollTo` para centrar el mes elegido (o el más reciente de los elegidos) tras `onLayout`. Mismas opciones y reglas de selección que la cuadrícula actual.
- [X] T032 [P] [US2] Crear `mobile/src/ui/FiltrosPlegables.tsx` (FR-019): fila tocable ≥ 56 con `Icono filtro`, texto "Filtros" y el resumen en una línea (`numberOfLines={1}`, "…"), marcador visible (punto `acento`) cuando `hayFiltroActivo`, `Icono abrir`/`cerrar-panel`; plegada al montar; al abrir muestra `children` con `FadeIn`/`FadeOut` de 200 ms (`ReduceMotion.System`); `accessibilityLabel` con el resumen y `accessibilityState.expanded`.
- [X] T033 [P] [US2] Crear `mobile/src/ui/MenuOpciones.tsx` (FR-031): `BotonIcono icono="mas"` con `etiqueta` ("Más opciones de <nombre>") que abre una hoja emergente (`Modal` transparente, `animationType="none"`, velo, `superficie` radio 16 arriba, `sombra`, `SlideInDown`/`SlideOutDown` 200 ms con `ReduceMotion.System`) con `opciones: { titulo, onPress, deshabilitado?, destructivo? }[]` como filas ≥ 56 con estados de la Tabla 4 (destructiva en `error`); atrás o tocar fuera cierra sin ejecutar; al elegir, cierra y luego ejecuta.
- [X] T034 [US2] Selector de año (FR-016, D2): en `mobile/src/ui/SelectorAnio.tsx` mostrar "‹ 2026 ›" con `BotonIcono` `anterior`/`siguiente` (48 × 48, misma caja a ambos lados, margen derecho 20) y el año en `tituloSeccion`; mismas reglas de límites. En `mobile/app/(tabs)/_layout.tsx` poner `headerRight: () => <SelectorAnio />` solo en Día, Presupuesto, Dashboard y Reportes, y no en Ajustes.
- [X] T035 [US2] Reorganizar Día en `mobile/app/(tabs)/index.tsx` (FR-033): navegación "‹ fecha ›" con `BotonIcono` y "Hoy" como `Boton` secundario cuando corresponde; `CifraProtagonista rotulo="Total del día"` con la línea de detalle actual (gastos y reposiciones) como `detalle`; "Resumen del día" por categoría sin repetir el total; "Registros" con `FiltrosPlegables` (resumen de `resumenFiltros`, contiene los chips actuales de categoría y reposición) encima de la lista; "Agregar gasto" como único `Boton` principal anclado al pie sobre la barra inferior (fuera del `ScrollView`, con `paddingBottom` de la lista igual a su alto para que el último registro quede por encima); "Eliminar" de cada registro como `Boton variante="destructivo"` (texto `error`, sin contorno; Tabla 4). Si el día no tiene registros, ocultar filtros y resumen (el estado vacío nuevo se pone en US3, T042).
- [X] T036 [US2] Reorganizar Presupuesto en `mobile/app/(tabs)/presupuesto.tsx` (FR-034): `TiraMeses` en una línea en lugar de la cuadrícula; `CifraProtagonista rotulo="Total real"` con `BarraAvance` cuando `avancePresupuesto(real, proyectado)` no es `null`; aviso de mes sin presupuesto; avisos por categoría; tabla "Proyectado frente a real" o "Gasto real por tipo" sin repetir el total real; "Ingresos, ahorros e inversiones". Botones de FR-023: un solo principal ("Crear presupuesto"/"Editar presupuesto"/"Guardar presupuesto"), "Eliminar presupuesto" como enlace destructivo y "Cancelar" secundario.
- [X] T037 [US2] Reorganizar Dashboard en `mobile/app/(tabs)/dashboard.tsx` (FR-035): `Segmentado` Día/Semana/Mes con la navegación "‹ periodo ›" (`BotonIcono`) y después `CifraProtagonista rotulo="Total del periodo"`; secciones actuales en su orden (total por tipo sin repetir el total, número de gastos y reposiciones, avisos, "Comparar meses" con `TiraMeses multiple`, vista anual); sin botón relleno.
- [X] T038 [US2] Reorganizar Reportes en `mobile/app/(tabs)/reportes.tsx` (FR-036): `Segmentado` de tipo con títulos "Resumen", "Comparativa" y "Detalle" (los títulos completos de la vista previa y los exportados no cambian); `FiltrosPlegables` con resumen de `resumenFiltros` (incluye periodo y mes) que contiene el `Segmentado` de periodo (Día/Semana/Mes/Rango de meses/Año), la `TiraMeses` o las fechas, y los chips de categoría y reposición; vista previa visible sin desplazarse en 360 × 780 al 100 %; "Exportar PDF" principal y "Exportar Excel" secundario, ambos deshabilitados mientras se exporta y con `cargando` en el pulsado.
- [X] T039 [US2] Catálogo en `mobile/app/catalogo.tsx` (FR-031): cada fila tocable abre sus ítems; muestra punto de color, nombre en `cuerpo` 500, insignia "Predeterminado" siempre debajo del nombre junto a la descripción (`etiqueta` sobre `superficieHundida`, `tintaSecundaria`, radio 8), "1 ítem"/"N ítems" a la derecha (con `itemsDeTipo`) y un único `MenuOpciones` con Editar, Subir (deshabilitado en la primera fila), Bajar (deshabilitado en la última) y Eliminar (destructiva, misma confirmación y bloqueos de 003). Un solo principal: "Agregar tipo de gasto" o "Guardar" con el formulario abierto.
- [X] T040 [P] [US2] Ítems, Gasto, Confirmar catálogo y Ajustes (FR-023, FR-031, FR-037, FR-038): en `mobile/app/items.tsx` cada fila conserva Editar (secundario) y Eliminar (enlace destructivo), principal "Agregar ítem"/"Guardar"; en `mobile/app/gasto.tsx` principal "Guardar"; en `mobile/app/confirmar-catalogo.tsx` principal "Confirmar catálogo"; en `mobile/app/(tabs)/ajustes.tsx` único principal "Generar respaldo", "Restaurar respaldo" y "Abrir catálogo" secundarios, textos explicativos en `secundario` (el aviso del catálogo va en US3, T044).

**Checkpoint**: US1 + US2 funcionan; todas las acciones de 001 y 003 siguen disponibles.

---

## Phase 5: User Story 3 - Estados que acompañan (Priority: P3)

**Goal**: estados vacíos propios y únicos, avisos con ícono y texto, deshabilitado apagado, respuesta al toque inmediata, accesibilidad de FR-045.

**Independent Test**: quickstart §3 filas "Estados" y estados vacíos de Día/Dashboard, más el lector de pantalla (SC-020 a SC-026).

- [X] T041 [P] [US3] Renombrar `mobile/src/ui/SinDatos.tsx` a `mobile/src/ui/EstadoVacio.tsx` (FR-028): exporta `MENSAJE_SIN_DATOS` (sin cambios) y nuevas constantes `MENSAJE_DIA_VACIO = "Aún no registras gastos este día."`, `MENSAJE_PERIODO_VACIO = "Sin movimientos en este periodo."`, `MENSAJE_ANIO_VACIO = "Sin movimientos en este año."`; componente `EstadoVacio({ texto, icono })` con `Icono` de 48 en `tintaTenue` y la frase en `secundario`, centrado; un solo elemento accesible. Actualizar todos los imports de `SinDatos` en `app/`.
- [X] T042 [US3] Aplicar la Tabla 5 de la spec en las pantallas: `mobile/app/(tabs)/index.tsx` (día sin registros → cifra $0,00 + `MENSAJE_DIA_VACIO` con `vacio-dia`, sin filtros ni resumen; registros sin coincidencias → `MENSAJE_SIN_DATOS` una vez con la fila "Filtros" visible y el filtro conservado); `mobile/app/(tabs)/presupuesto.tsx` (`MENSAJE_SIN_DATOS`); `mobile/app/(tabs)/dashboard.tsx` (periodo sin movimientos → `MENSAJE_PERIODO_VACIO` una sola vez en lugar de los mensajes de "Total por tipo" y "N.º de gastos y reposiciones por tipo", cifra $0,00; "Comparar meses" sin datos → `MENSAJE_SIN_DATOS`; vista anual sin datos → `MENSAJE_ANIO_VACIO`); `mobile/app/(tabs)/reportes.tsx` (vista previa → `MENSAJE_SIN_DATOS`); `mobile/app/items.tsx` ("No hay ítems disponibles", sin botón extra). Ningún mensaje vacío aparece dos veces en una pantalla. Los textos informativos de FR-028 ("Selecciona al menos dos meses para comparar.", "Sin avisos para este mes.", etc.) se mantienen en `secundario`.
- [X] T043 [P] [US3] Reescribir `mobile/src/ui/Aviso.tsx` (FR-027, FR-044): `Aviso` con `tipo: "advertencia" | "error" | "informativo"`, fondo `advertenciaSuave`/`errorSuave`/`acentoSuave`, `Icono` `advertencia`/`error`/`info` (informativo en `acentoOscuro`), texto en el color del estado (informativo en `tinta`), radio 12, un solo elemento accesible con el texto. El aviso por categoría usa `advertencia` para "80% alcanzado en X" y `error` para "Presupuesto superado en X" y "… — sin proyectado". `Nota` (mes sin presupuesto, "Mes sin presupuesto" del Dashboard) pasa a `Aviso tipo="informativo"` con el mismo texto. Revisar usos en `presupuesto.tsx` y `dashboard.tsx`.
- [X] T044 [US3] Ajustes en `mobile/app/(tabs)/ajustes.tsx` (FR-037): si el catálogo no está confirmado, `Aviso tipo="advertencia"` con el texto "El catálogo aún no está confirmado." y debajo `Boton variante="secundario"` "Revisar y confirmar catálogo" (reemplaza la nota gris y el botón relleno actuales); "Generar respaldo" sigue siendo el único principal.
- [X] T045 [US3] Accesibilidad (FR-045) en `mobile/src/ui/` y `mobile/app/`: títulos de pantalla y sección con `accessibilityRole="header"`; `CifraProtagonista`, `Total` y `Aviso` como un solo elemento con etiqueta + monto ("Total del día: $45,00"); todo `BotonIcono`/`MenuOpciones` con nombre en español ("Año anterior", "Día siguiente", "Más opciones de otros", "Quitar <partida>"…); `FiltrosPlegables` anuncia resumen y abierto/plegado; `Segmentado` anuncia la opción seleccionada. Ningún texto visible cambia.
- [X] T046 [US3] Revisión de estados y áreas táctiles en todos los componentes de `mobile/src/ui/` y pantallas de `mobile/app/`: deshabilitados (flechas de año y periodo, Subir/Bajar, exportar) en `superficieHundida` + `tintaTenue` y nunca más contrastados que lo activo; presionado con escala 0,97 + fondo (solo fondo con "reducir movimiento"); todo control con área ≥ 48 × 48 (FR-025); ninguna animación al abrir la app (FR-026).

**Checkpoint**: US1–US3 completas; app lista para la prueba con usuarios de pantallas.

---

## Phase 6: User Story 4 - PDF con la misma identidad (Priority: P4)

**Goal**: PDF sobre blanco con Fraunces + Inter incrustadas, encabezado con línea terracota y tablas cuidadas; mismo contenido.

**Independent Test**: quickstart §4 pasos 1–3 y 5 (US4, SC-032, SC-033 para el PDF).

- [X] T047 [P] [US4] Crear `mobile/scripts/fuentes-pdf.mjs` (Node, sin dependencias npm; research R4): toma `mobile/assets/fonts/Fraunces_72pt-SemiBold.ttf`, `Inter_18pt-Regular.ttf` e `Inter_18pt-SemiBold.ttf`, los recorta con `pyftsubset` (fontTools, herramienta local del desarrollador, invocada con `child_process`) a `U+0020-007E,U+00A0-00FF,U+2013,U+2014,U+2018,U+2019,U+201C,U+201D,U+2022,U+2026,U+2039,U+203A`, y escribe `mobile/src/exportar/fuentesPdf.ts` con el comentario "Generado por scripts/fuentes-pdf.mjs; no editar" y `export const FUENTES_PDF_CSS: string` con 3 reglas `@font-face` (`font-family: "Fraunces"` peso 600; `"Inter"` pesos 400 y 600; `src: url(data:font/ttf;base64,…)`). Documentar el comando de uso al inicio del script. Ejecutarlo y versionar el archivo generado; agregar `src/exportar/fuentesPdf.ts` a los ignores de ESLint en `mobile/eslint.config.js`.
- [X] T048 [US4] Reescribir `mobile/tests/presentacion/exportar.test.ts` (parte PDF) según [contracts/presentacion-exportados.md](./contracts/presentacion-exportados.md): el HTML contiene `@font-face`, `Fraunces` e `Inter`, ningún `http://`/`https://`, ningún hex fuera de `:root` ni del bloque `@font-face`; mismos textos que hoy (`HomePaymentControl`, `<h1>Resumen por tipo y periodo</h1>`, "Periodo: Marzo 2026", celdas, total, "Generado: …"); clases `sube`/`baja`/`negativo`; texto del usuario escapado; sin número de página. Debe fallar con el PDF actual.
- [X] T049 [US4] Reescribir la plantilla de `mobile/src/exportar/pdf.ts` (FR-040): incluir `FUENTES_PDF_CSS` y `variablesCss()`; `body` en Inter (`--familia-sans`) `tinta` sobre blanco; `.app` "HomePaymentControl" en Fraunces 600 `tinta` con `border-bottom: 1pt solid var(--color-acento)`; `h1` Fraunces 600; `.meta` Inter 400 `tintaSecundaria`; `th` Inter 600 `tinta` sobre `superficieHundida` con `thead { display: table-header-group }`; filas alternas `--fila-alterna`; `tr { break-inside: avoid }`; `.num` con `tabular-nums` y `white-space: nowrap`; negativos/sube en `error`, baja en `exito`; `tr.total td` Fraunces 600 `--texto-total` `tinta` con `border-top: 1px solid var(--color-borde)`; pie solo con "Generado: …". El HTML visible (textos y orden) no cambia. T048 pasa.

**Checkpoint**: los 3 PDF se ven con la nueva identidad, iguales con y sin conexión, y con el mismo contenido que la línea base.

---

## Phase 7: User Story 5 - Excel con formato cuidado (Priority: P5)

**Goal**: encabezados en `tinta`, colores de montos de la paleta, total destacado; mismas celdas y valores.

**Independent Test**: quickstart §4 pasos 1–2 y 4 (US5, SC-032 para el Excel).

- [X] T050 [US5] Ampliar `mobile/tests/presentacion/exportar.test.ts` (parte Excel): mismas celdas y valores numéricos que hoy para la muestra; encabezados de columna en negrita con `font.color.rgb === "FFFFFFFF"` y `fill.fgColor.rgb === argb(colores.tinta)`; montos con formato `"$"#,##0.00`; negativos y aumentos con color `argb(colores.error)`, disminuciones `argb(colores.exito)`; fila Total en negrita con borde superior; ninguna referencia a fuentes personalizadas. Debe fallar en el color de encabezado con el Excel actual.
- [X] T051 [US5] Actualizar `mobile/src/exportar/excel.ts` (FR-041): encabezados con `argb(colores.tinta)` y texto blanco; colores de montos con `colorMonto`/`colorDiferencia` vía `argb`; total en negrita con borde superior; título del bloque de encabezado en negrita; mismos anchos automáticos, autofiltro y celdas combinadas; fuente estándar (sin `font.name`). Los valores de las celdas no cambian. T050 pasa.

**Checkpoint**: las 5 historias completas.

---

## Phase 8: Polish & Cross-Cutting Concerns

- [X] T052 Búsquedas de verificación (research R13) desde `mobile/`, cada una sin resultados: `#[0-9A-Fa-f]{6}` en `app/` y `src/ui/` fuera de `tema.ts`; emojis y `◀ ▶ ↑ ↓ ← ℹ ✓ ✕` en `app/` y `src/ui/`; `colores.primario`; `<Text` fuera de `src/ui/Texto.tsx` e `Icono.tsx`; `Alert.alert` en `app/`; `SinDatos`. Corregir lo que aparezca.
- [X] T053 Calidad: `npx expo lint`, `npx tsc --noEmit` y `npm test` sin errores desde `mobile/`; las pruebas existentes de `mobile/tests/logica/` pasan sin haberse editado; el SHA-256 de `reportes.ts`, `dinero.ts`, `fechas.ts` y `validaciones.ts` coincide exactamente con `linea-base/huella.txt`.
- [ ] T054 Ejecutar [quickstart.md](./quickstart.md) completo (§2 a §5) en 360 pt y 430 pt, texto al 100 % y 130 %, modo avión, modo oscuro del sistema, "reducir movimiento" y lector de pantalla; ícono y splash en una compilación de desarrollo. Registrar el resultado en `specs/002-rediseno-visual-profesional/linea-base/resultado.txt` (reemplaza el anterior). La prueba con usuarios de quickstart §6 (SC-034, SC-036) se organiza aparte, con la app ya terminada, y su resultado se anota en el mismo archivo.
- [X] T055 Actualizar `specs/README.md`: fila de la 002 como implementada (dirección "Cuaderno cálido"); en "Reglas vigentes que cambiaron entre specs" agregar: FR-024 de 001 en el Dashboard ("Sin movimientos en este periodo." y "Sin movimientos en este año."), FR-001 de 001 precisado (selector de año solo donde el año filtra datos; no en Ajustes) y la regla de colores de fábrica de FR-010 (formato sigue en v2).
- [X] T056 Actualizar `CLAUDE.md` con las decisiones de diseño y convenciones nuevas de esta feature, una línea por decisión, con referencia a la spec (p. ej. "[002] ..."). No incluyas entradas por incluir, asegúrate siempre de que es información transversal y relevante para el proyecto que pueden aprovechar futuras features. Candidatas (plan, paso 14): reemplazar la línea de "Guía visual única" por la nueva (tokens de la Tabla 1 en `tema.ts`, `Texto` con 7 niveles y familia, `Icono` en lugar de emojis o caracteres); "cambios de valores de fábrica que no son de esquema: función pura idempotente al cargar y al combinar, sin subir `VERSION_ESQUEMA`, solo si el valor guardado es exactamente el de fábrica anterior y sin tocar `modificado`"; "fuentes e íconos como archivos en `assets/fonts/` cargados con `expo-font`; fuentes del PDF regeneradas con `scripts/fuentes-pdf.mjs`".

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: T001 antes de cualquier cambio de código (la línea base debe capturar la versión actual). T002 y T003 en paralelo.
- **Foundational (Phase 2)**: depende de T002–T003. T004 → T005 → T006/T007/T008 → T009 → T010 (tarjeta de referencia). Bloquea todas las historias.
- **US1 (Phase 3)**: depende de Phase 2. T011 → T012 → T013 → T014 (datos) es independiente de T015–T023 (presentación). T021 y T022 dependen de T009 y T018.
- **US2 (Phase 4)**: depende de US1 (las pantallas ya compilan con la guía nueva). T024 → T026; T025 → T027; T028–T033 en paralelo; T035–T039 dependen de sus componentes y de T026/T027.
- **US3 (Phase 5)**: depende de US2 en las pantallas que reorganiza (T042 sobre T035–T038). T041 y T043 pueden empezar tras Phase 2.
- **US4 (Phase 6)** y **US5 (Phase 7)**: solo dependen de Phase 2 (T005). Pueden hacerse en paralelo con US1–US3.
- **Polish (Phase 8)**: al final.

### User Story Dependencies

- **US1 (P1)**: base; nada más la necesita salvo US2/US3 en las pantallas.
- **US2 (P2)**: usa los componentes adaptados de US1.
- **US3 (P3)**: usa la disposición de US2.
- **US4 (P4)** y **US5 (P5)**: independientes de US1–US3; comparten `exportar.test.ts` (T048 antes que T050).

### Within Each User Story

- Pruebas de lógica primero y fallando (T011, T024, T025, T048, T050).
- Modelo/lógica → componentes → pantallas.

### Parallel Opportunities

- T002 ∥ T003.
- T007 ∥ T008 tras T005/T006.
- US1: T011 ∥ T015 ∥ T016 ∥ T017 ∥ T018 ∥ T019 ∥ T020 ∥ T023.
- US2: T024 ∥ T025 ∥ T028 ∥ T029 ∥ T030 ∥ T031 ∥ T032 ∥ T033.
- US3: T041 ∥ T043.
- US4/US5 completas en paralelo con US1–US3 (otra persona o rama).

---

## Parallel Example: User Story 1

```bash
Task: "T011 [US1] tests/logica/colores-fabrica.test.ts"
Task: "T015 [US1] Barra inferior y cabeceras en app/(tabs)/_layout.tsx"
Task: "T017 [US1] Reescribir src/ui/dialogo.tsx"
Task: "T018 [US1] Adaptar Tarjeta, Total, Monto, Tabla"
Task: "T023 [US1] Splash, ícono y app.json"
```

## Parallel Example: User Story 2

```bash
Task: "T024 [US2] tests/logica/avance.test.ts"
Task: "T025 [US2] tests/logica/resumen-filtros.test.ts"
Task: "T028 [US2] src/ui/CifraProtagonista.tsx"
Task: "T030 [US2] src/ui/Segmentado.tsx"
Task: "T031 [US2] src/ui/TiraMeses.tsx"
Task: "T032 [US2] src/ui/FiltrosPlegables.tsx"
Task: "T033 [US2] src/ui/MenuOpciones.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 (línea base primero) y Phase 2.
2. Phase 3 (US1): la app entera con la identidad nueva y los colores de categoría migrados, sin reorganizar.
3. **Validar**: quickstart §2 y filas "Todas"/"Barra inferior"/"Gasto" de §3; `npm test`.

### Incremental Delivery

1. US1 → identidad (MVP).
2. US2 → cifra protagonista, filtros plegados, segmentados, menú ⋯.
3. US3 → estados vacíos, avisos, accesibilidad.
4. US4 → PDF; US5 → Excel (pueden adelantarse en paralelo).
5. Polish → verificación, quickstart, README y CLAUDE.md.

---

## Notes

- [P] = archivos distintos y sin dependencias pendientes.
- Hacer commit tras cada tarea o grupo lógico; cada checkpoint deja la app funcionando.
- Si una tarea exige cambiar un texto fuera de la lista de FR-001, parar y proponerlo; no cambiarlo.
