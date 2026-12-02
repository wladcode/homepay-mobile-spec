# Contrato: guía visual (`mobile/src/ui/tema.ts`) — "Cuaderno cálido"

Interfaz interna que usan las pantallas (`app/`), los componentes (`src/ui/`) y los exportadores
(`src/exportar/`). **Ningún otro archivo define colores, tamaños, familias ni espacios** (FR-006). Las
únicas excepciones con hex literales son `src/datos/modelo.ts` (colores de categorías, que son datos)
y `src/exportar/fuentesPdf.ts` (generado). Reemplaza al contrato azul marino del 2026-11-27.

## 1. `colores` (Tabla 1 de la spec, valores exactos)

| Token | Hex | Uso permitido |
|-------|-----|---------------|
| `fondo` | `#FAF7F2` | Fondo de todas las pantallas y cabeceras; filas alternas del PDF |
| `superficie` | `#FFFDF9` | Tarjetas, barra inferior, diálogos, hojas, campos |
| `superficieHundida` | `#F2ECE3` | Chips/segmentos en reposo, insignias, presionado, deshabilitado, pista de la barra de avance, `th` del PDF |
| `tinta` | `#1F1B16` | Texto principal, cifras, chip/segmento seleccionado, encabezados del Excel |
| `tintaSecundaria` | `#5E554B` | Texto secundario, etiquetas, íconos inactivos |
| `tintaTenue` | `#857A6E` | **Solo** texto e íconos deshabilitados e ícono de estado vacío (los marcadores de posición van en `tintaSecundaria`) |
| `borde` | `#E8DFD3` | Bordes de tarjeta, separadores, línea de totales (decorativos) |
| `bordeControl` | `#8F8273` | Borde de campos y botones en contorno |
| `acento` | `#C2410C` | Botón principal, pestaña activa, enlaces de acción, indicador de carga, línea del PDF, splash/ícono |
| `acentoOscuro` | `#9A3412` | Terracota como texto/ícono sobre `superficieHundida`/`acentoSuave` (incluido el ícono de la pestaña activa sobre su píldora); principal presionado |
| `acentoSuave` | `#F6E3D8` | Píldora de la pestaña activa (solo detrás del ícono), fondo del aviso informativo |
| `exito` | `#4A6150` | Texto/ícono "dentro del presupuesto", saldo libre ≥ 0, disminución del gasto |
| `exitoRelleno` | `#5F7A61` | **Solo** barras y rellenos |
| `exitoSuave` | `#E3EAE1` | Fondo del aviso positivo (reservado; hoy sin uso) |
| `advertencia` | `#8A5A00` | Aviso 80 %, catálogo sin confirmar, barra de avance ≥ 80 % |
| `advertenciaSuave` | `#F5E9CF` | Fondo del aviso de advertencia |
| `error` | `#A8321E` | Superado, negativos, aumento del gasto, acciones destructivas, errores de campo |
| `errorSuave` | `#F6DEDA` | Fondo del aviso de error |

Blanco puro (`#FFFFFF`, constante interna `BLANCO`) solo como fondo del PDF y como texto sobre
`acento`, `tinta` (Excel) y colores de categoría. **No hay azul** fuera de los colores de categoría.

## 2. Derivados y funciones

| Nombre | Firma / valor | Regla |
|--------|---------------|-------|
| `mezclar` | `(color, base, proporcion) => hex` | `color·p + base·(1−p)` por canal |
| `rampaSeries` | `(n) => hex[]` | `mezclar(tinta, fondo, 0,55 → 1,0)`; claro = periodo más antiguo; `n = 1` → `[tinta]`; el más claro ≥ 3:1 sobre `fondo` |
| `filaAlterna` | `fondo` | PDF |
| `velo` | `tinta` al 40 % | detrás de diálogos y hojas |
| `sombra` | una sola, cálida y difusa | solo diálogos y hojas (`shadowColor: tinta`, opacidad baja, radio grande; `elevation` en Android) |
| `contraste` | `(a, b) => número` | fórmula WCAG |
| `textoSobre` | `(color) => BLANCO \| tinta` | el de mayor contraste (FR-009) |
| `argb` | `(hex) => "FFRRGGBB"` | Excel |
| `colorMonto` | `(centavos, normal = tinta)` | negativo → `error` (FR-021) |
| `colorDiferencia` | `(d)` | `d > 0` → `error`, `d < 0` → `exito`, 0 → `tinta` |
| `colorSaldoLibre` | `(centavos)` | `< 0` → `error`, si no `exito` |
| `colorAvance` | `(estado)` | `bien` → `exitoRelleno`, `atencion` → `advertencia`, `superado` → `error` |

## 3. `tipografia` (Tabla 3)

| Nivel | `familia` (fuente cargada) | `pesoRespaldo` | Tamaño / interlineado (pt) | PDF (pt) | Notas |
|-------|---------------------------|----------------|---------------------------|----------|-------|
| `cifraProtagonista` | `Fraunces-SemiBold` | 600 | 40 / 44 | — | se reduce hasta 22 en 1 línea |
| `tituloPantalla` | `Fraunces-SemiBold` | 600 | 28 / 34 | 18 | `h1` del PDF |
| `total` | `Fraunces-SemiBold` | 600 | 22 / 28 | 11 | cifras tabulares |
| `tituloSeccion` | `Inter-SemiBold` | 600 | 17 / 24 | 12 | |
| `cuerpo` | `Inter-Regular` (`Inter-Medium` en cifras de filas) | 400 / 500 | 16 / 24 | 10 | |
| `secundario` | `Inter-Regular` | 400 | 14 / 20 | 9 | |
| `etiqueta` | `Inter-Medium` | 500 | 12 / 16 | 8 | MAYÚSCULAS, `letterSpacing 0,6`; sin mayúsculas en la barra inferior |

- `escalaMaximaTexto = 1.3` (tope 130 %, en `Texto`).
- Fuente del nombre de la app en el PDF: `Fraunces-SemiBold`.
- `Texto` es el único sitio que usa `<Text>`: con fuentes cargadas aplica `fontFamily` y no
  `fontWeight`; si no cargaron, usa la del sistema con `pesoRespaldo`.

## 4. Espaciado, forma, íconos, movimiento

| Grupo | Valores |
|-------|---------|
| `espacio` | `0, 4, 8, 12, 16, 20, 24, 32, 48` |
| `medidas` | `margenPantalla 20` · `entreSecciones 32` · `tituloAContenido 12` · `rotuloAControles 8` · `entreChips 8` · `rellenoTarjeta 16` · `rellenoCifra 20` · `altoFila 56` (mínimo) · `altoCampo 48` · `altoBarraAvance 6` |
| `radio` | `insignia 8` · `control 12` (botones, campos, segmentado, avisos) · `tarjeta 16` (tarjetas, diálogos, hojas) · `completo 999` (chips, píldora) |
| `tactil` | `48` (mínimo en ambas dimensiones; puede venir de `hitSlop`) |
| `icono` | `normal 24` · `boton 20` · `vacio 48` |
| `movimiento` | `rapido 150` · `normal 200` · `lento 250` (ms); `escalaPresionado 0.97` |
| Bordes | 1 px; separador de fila alineado con el texto |

## 5. Estados (Tabla 4)

| Estado | Fondo | Texto/ícono | Otros |
|--------|-------|-------------|-------|
| Chip/segmento en reposo | `superficieHundida` | `tinta` | sin borde |
| Chip/segmento seleccionado | `tinta` (o color de categoría) | `fondo` (o `textoSobre(color)`) | |
| Botón principal | `acento` | `BLANCO`, Inter 600 | |
| Botón secundario | transparente | `tinta` | borde 1 px `bordeControl` |
| Botón destructivo | transparente | `error` | borde `error` solo en diálogos |
| Enlace de acción | transparente | `acento` (`acentoOscuro` sobre fondos hundidos/suaves) | |
| Presionado | `acentoOscuro` (principal) / `superficieHundida` (resto) | — | escala 0,97 salvo "reducir movimiento" |
| Deshabilitado | `superficieHundida` | `tintaTenue` | `disabled` real |
| Cargando | — | indicador `acento` junto al texto | texto sin cambios |

## 6. Componentes (`src/ui/`) y su contrato

| Componente | Props clave | Reglas |
|------------|-------------|--------|
| `Texto` | `nivel` | 7 niveles; tope 130 % |
| `Icono` | `nombre` (unión cerrada), `tamano?`, `color?` (activo: `acento`; sobre `acentoSuave`/`superficieHundida`: `acentoOscuro`) | mapa cerrado de glifos Material Symbols 300; sin escalado por tamaño de texto; decorativo por defecto |
| `Boton` | `titulo`, `variante: principal \| secundario \| destructivo \| enlace`, `cargando?`, `deshabilitado?`, `icono?` | máx. un `principal` visible por pantalla (FR-023) |
| `BotonIcono` | `icono`, `etiqueta` (obligatoria) | 48 × 48 |
| `Chip` | `titulo`, `activo`, `color?` | estados §5 |
| `Segmentado` | `opciones`, `valor`, `onCambio`, `etiqueta` | 1 línea; desplazable si no cabe; nunca abrevia |
| `TiraMeses` | `seleccion: string \| string[]`, `multiple?`, `anio` | centra el mes elegido (o el más reciente) al abrir |
| `FiltrosPlegables` | `resumen`, `hayFiltroActivo`, `children` | plegado al abrir; "…" en el resumen; anuncia `expanded` |
| `MenuOpciones` | `etiqueta` ("Más opciones de X"), `opciones: { titulo, onPress, deshabilitado?, destructivo? }[]` | hoja emergente; atrás/tocar fuera cierran sin acción |
| `CifraProtagonista` | `rotulo`, `centavos`, `detalle?`, `children?` (barra) | 1 por pantalla; un solo elemento accesible |
| `BarraAvance` | `avance`, `nombreMes` | solo en Presupuesto |
| `EstadoVacio` | `texto`, `icono` | 1 vez por pantalla (FR-028) |
| `Aviso` | `tipo: advertencia \| error \| informativo`, texto | fondo suave + ícono + radio 12 |
| `Total`, `Tabla`, `Tarjeta`, `Monto`, `Barras`, `SelectorAnio`, `SelectorItem`, `Campo`, `dialogo` | sin cambio de props salvo lo indicado en research R6 | aplican §1–§5 |

## 7. Íconos (mapa cerrado de `Icono`)

Barra inferior: `dia` (calendar_today), `presupuesto` (account_balance_wallet), `dashboard` (bar_chart),
`reportes` (description), `ajustes` (settings). Navegación: `anterior` (chevron_left), `siguiente`
(chevron_right), `mas` (more_horiz), `abrir` (expand_more), `cerrar-panel` (expand_less), `cerrar`
(close). Acciones: `filtro` (tune), `buscar` (search), `agregar` (add), `marca` (check). Avisos:
`info` (info), `advertencia` (warning), `error` (error), `ok` (check_circle). Estados vacíos:
`vacio-dia` (receipt_long), `vacio-grafico` (insert_chart), `vacio-lista` (inventory_2). Los nombres
entre paréntesis son los de Material Symbols; los códigos se fijan al implementar.

## 8. `variablesCss()`

Genera `:root{…}` con `--color-<token>` para los 18 colores, `--fila-alterna`, `--texto-<nivel>` y
`--peso-<nivel>` (tamaño en PDF), `--familia-serif`, `--familia-sans` y `--espacio-<n>`. La plantilla del
PDF no contiene hex literales fuera de este bloque.
