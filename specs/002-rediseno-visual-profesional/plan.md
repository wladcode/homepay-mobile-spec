# Implementation Plan: Rediseño visual de HomePaymentControl — dirección "Cuaderno cálido"

**Branch**: `002-rediseno-visual-profesional` | **Date**: 2026-12-02 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-rediseno-visual-profesional/spec.md` (reescrita el 2026-12-01)

> Este plan **reemplaza por completo** al del 2026-11-27 (azul marino), que está implementado en `master`.
> El punto de partida del código es, por tanto, esa versión: ya existen `tema.ts`, `Texto` (tope 130 %),
> `mostrarDialogo`/`DialogoHost`, `Tarjeta`, `Tabla`, `Total` y el Excel con `xlsx-js-style`. Este plan
> los **reutiliza y reescribe**; no los vuelve a crear. `tasks.md` todavía es el de la versión anterior y
> se regenera con `/speckit-tasks`.

## Summary

Se reemplaza la apariencia de la app por la dirección "Cuaderno cálido" sin cambiar ninguna función:

1. **Guía visual** (`mobile/src/ui/tema.ts`, reescrita): los 18 tokens de la Tabla 1, tonos derivados
   (rampa de `tinta` mezclada con `fondo`, filas alternas), 7 niveles tipográficos con familia
   (Tabla 3), escala de espaciado de 8 valores, radios, área táctil de 48, tamaños de ícono y
   duraciones de movimiento. Sigue generando las variables CSS del PDF ([research R1](./research.md#r1)).
2. **Fuentes incluidas**: Fraunces 600 e Inter 400/500/600 como TTF estáticos en `mobile/assets/fonts/`,
   cargados con `expo-font` (ya instalado), con respaldo a la fuente del sistema si fallan (R2).
3. **Íconos de línea**: la fuente Material Symbols (peso 300) que ya trae `expo-symbols` se copia a
   `assets/fonts/` y se dibuja con un componente propio `Icono` igual en Android e iOS (R3).
   Ninguna dependencia nueva.
4. **Componentes nuevos** que pide la spec (cifra protagonista, barra de avance, control segmentado,
   tira de meses, filtros plegados, menú "Más opciones", estado vacío) y los existentes adaptados (R6).
5. **Pantallas** reorganizadas solo como permite FR-004 (R7).
6. **Datos** (FR-010): una función pura recolorea las 5 categorías predeterminadas que conservan su
   color de fábrica exacto, al cargar y al combinar respaldos, **sin subir la versión** (v2) (R5).
   Un único dato derivado nuevo, el porcentaje de avance del presupuesto, en `calculos.ts` (R8).
7. **PDF** con Fraunces e Inter incrustadas en base64 (subconjunto latino) para que se vea igual sin
   conexión (R4); **Excel** con encabezados en `tinta` y colores de montos de la paleta (R9).
8. **Splash, ícono y barra de estado** en crema y terracota, mismo dibujo (R10).

## Technical Context

**Language/Version**: TypeScript estricto · Expo SDK 58 · React Native 0.88 · React 19.3 · Expo Router (sin cambios)

**Primary Dependencies**: las actuales, **sin agregar ninguna**. Se usan por primera vez paquetes que ya
están en `package.json`: `expo-font` (cargar fuentes), `react-native-reanimated` (transiciones de
150–250 ms y `useReducedMotion`) y `expo-splash-screen` (mantener el splash hasta cargar las fuentes).
La fuente de íconos se copia como archivo desde `@expo-google-fonts/material-symbols`, que instala
`expo-symbols`; no se importa ese paquete desde el código (R3). `xlsx-js-style` se mantiene.

**Storage**: `datos.json` y respaldo en **v2, sin cambios de estructura**. Solo cambia el valor `color`
de las categorías predeterminadas con color de fábrica intacto (FR-010, [data-model.md](./data-model.md)).

**Testing**: `jest-expo`. Se mantienen todas las pruebas de `tests/logica/`. Se agregan pruebas de
`actualizarColoresFabrica`, de la regla de color en `combinar`, de `avancePresupuesto` y de
`resumenFiltros` (en `filtros.ts`). Se reescriben `tests/presentacion/tema.test.ts` y `exportar.test.ts` con la nueva
guía. Validación visual manual con [quickstart.md](./quickstart.md) y la tarjeta de referencia.

**Target Platform**: Android e iOS, teléfonos en vertical de 360 a 430 pt; Expo Go para desarrollo.

**Project Type**: mobile-app (presentación + un ajuste de datos acotado).

**Performance Goals**: registrar un gasto sigue tomando < 30 s (SC-035). Las fuentes se cargan una vez
durante el splash. Los estilos siguen siendo estáticos (`StyleSheet.create`). Exportar un PDF no debe
tardar perceptiblemente más que hoy; por eso las fuentes del PDF van recortadas a un subconjunto latino (R4).

**Constraints**:
- Sin servidor ni red: fuentes e íconos van dentro de la app y del PDF (Principio V, SC-033).
- `src/logica/reportes.ts`, `dinero.ts`, `fechas.ts` y `validaciones.ts` no cambian su comportamiento;
  el contenido de los exportados se verifica con una huella SHA-256 y con la comparación de quickstart.
- Los únicos cambios fuera de `src/ui/`, `src/exportar/` y `app/` son: `modelo.ts` (colores),
  `respaldo.ts` (FR-010), `almacen.ts` (una llamada), `calculos.ts` (`avancePresupuesto`) y el
  archivo nuevo `filtros.ts` (`resumenFiltros`). `reportes.ts` no se toca, para que su huella
  SHA-256 coincida exactamente con la línea base.
- Ningún texto cambia salvo la lista cerrada de FR-001. Los 2 `Alert.alert` de `src/datos/contexto.tsx`
  siguen nativos (FR-030).
- Ícono y splash solo se ven en una compilación nueva (development build o EAS); en Expo Go se
  verifica el resto.

**Scale/Scope**: 9 pantallas + 2 layouts · ~13 componentes existentes de `src/ui/` a adaptar y 7
nuevos · 2 exportadores · 5 archivos de fuente · ~25 íconos · ~3.300 líneas de presentación por revisar.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Cómo lo cumple el plan | Estado |
|-----------|------------------------|--------|
| **I. Simplicidad ante todo** | Ninguna dependencia nueva: fuentes como archivos cargados con `expo-font`; íconos con la fuente que ya trae `expo-symbols` y un componente de ~40 líneas; animaciones con Reanimated, ya instalado. Se reescribe el `tema.ts` existente en lugar de crear otra capa. Los 7 componentes nuevos corresponden cada uno a un componente que la spec define (FR-017, FR-018, FR-019, FR-028, FR-031, FR-015). FR-010 es una función pura de ~15 líneas, sin migración de versión. Las fuentes del PDF se generan una vez con un script, sin leer archivos en tiempo de ejecución. | ✅ Pasa |
| **II. Idioma y mercado: Ecuador** | Ningún texto cambia fuera de FR-001; los nuevos (línea de avance, resumen de filtros, "N ítems", nombres de íconos) están en español de Ecuador. `$1.234,56` lo sigue dando `dinero.ts`. | ✅ Pasa |
| **III. Cero alcance fantasma** | No hay funciones nuevas, tema oscuro, ajustes de apariencia ni fuentes en Excel. El único dato derivado nuevo (porcentaje de avance) lo pide FR-017 y no se guarda. `exitoSuave` se define porque está en la Tabla 1, pero ningún mensaje lo usa (como dice la spec). | ✅ Pasa |
| **IV. Verificable por una persona no técnica** | [quickstart.md](./quickstart.md) recorre SC-001 a SC-036 con la tarjeta de referencia, en 360 pt y 430 pt, al 100 % y 130 %, en modo avión, y compara PDF/Excel de antes y después. | ✅ Pasa |
| **V. Respeto por los datos del usuario** | La estructura y la versión del formato no cambian. FR-010 solo toca colores que siguen siendo exactamente los de fábrica, no altera `modificado` y nunca reemplaza un color elegido por el usuario, ni al combinar. Los respaldos siguen siendo intercambiables en ambos sentidos (la versión anterior acepta cualquier color en texto). Las confirmaciones no cambian. | ✅ Pasa |

**Re-evaluación post-diseño (Fase 1)**: ✅ Sin violaciones. Las decisiones D3 y D4 de la spec (etiquetas
en dos líneas, fuentes dentro del PDF) se implementan tal como están adoptadas.

**Correcciones del análisis (2026-12-02, aprobadas)**: Fraunces solo en 600 y límite de 5 archivos
con la fuente de íconos (FR-011); ícono de la pestaña activa en `acentoOscuro` (FR-029); marcadores de
posición en `tintaSecundaria` (FR-032, FR-043); "dos diferencias visibles" admite el color (FR-012);
`resumenFiltros` en `filtros.ts` para que la huella de `reportes.ts` coincida; la tarjeta de referencia
se genera al final de la Fase B.

## Project Structure

### Documentation (this feature)

```text
specs/002-rediseno-visual-profesional/
├── plan.md                         # Este archivo (reescrito el 2026-12-02)
├── research.md                     # Fase 0: decisiones R1–R13 (reescrito)
├── data-model.md                   # Fase 1: datos v2 + FR-010 + estructura de la guía visual
├── quickstart.md                   # Fase 1: validación (no regresión, lista visual, exportados)
├── contracts/
│   ├── guia-visual.md              # Tokens, tipografía, componentes, estados y reglas de color
│   └── presentacion-exportados.md  # PDF y Excel (el contenido sigue en 001/003)
├── linea-base/                     # Capturas, huella y exportados de la versión azul marino (se rehace)
└── tasks.md                        # Fase 2 (/speckit-tasks) — el actual es de la versión anterior
```

### Source Code (solo lo que se toca)

```text
mobile/
├── app.json                      # splash crema + adaptiveIcon.backgroundColor = fondo (R10)
├── assets/
│   ├── fonts/                    # NUEVO: Fraunces_72pt-SemiBold.ttf, Inter_18pt-{Regular,Medium,SemiBold}.ttf,
│   │                             #   MaterialSymbolsOutlined-300.ttf + OFL-Fraunces.txt, OFL-Inter.txt,
│   │                             #   LICENSE-MaterialSymbols.txt (R2, R3)
│   ├── expo.icon/icon.json       # relleno → acento/fondo (R10)
│   └── images/                   # icon.png, android-icon-*.png, splash-icon.png recoloreados (R10)
├── scripts/
│   └── fuentes-pdf.mjs           # NUEVO: genera src/exportar/fuentesPdf.ts (base64, subconjunto latino) (R4)
├── app/
│   ├── _layout.tsx               # useFonts + splash; cabecera con título Fraunces; StatusBar oscuro
│   ├── (tabs)/_layout.tsx        # barra inferior con Icono + píldora; sin selector de año en Ajustes
│   ├── (tabs)/index.tsx          # Día: cifra protagonista, filtros plegados, "Agregar gasto" anclado
│   ├── (tabs)/presupuesto.tsx    # tira de meses, cifra + barra de avance, aviso informativo
│   ├── (tabs)/dashboard.tsx      # segmentado, cifra, estados vacíos únicos, rampa de tinta
│   ├── (tabs)/reportes.tsx       # segmentado de tipo y periodo, filtros plegados, exportar
│   ├── (tabs)/ajustes.tsx        # un botón relleno, aviso de catálogo sin confirmar
│   └── catalogo.tsx, items.tsx, gasto.tsx, confirmar-catalogo.tsx   # guía, menú ⋯, campos, paleta nueva
├── src/
│   ├── ui/
│   │   ├── tema.ts               # REESCRITO (contrato guia-visual.md)
│   │   ├── fuentes.ts            # NUEVO: estado "fuentes listas" que fija _layout.tsx y leen Texto e Icono (R2)
│   │   ├── Icono.tsx             # NUEVO: Material Symbols con mapa cerrado nombre → glifo (R3)
│   │   ├── CifraProtagonista.tsx # NUEVO: rótulo + cifra 40 pt que se reduce hasta 22 pt (FR-017)
│   │   ├── BarraAvance.tsx       # NUEVO: barra fina + "NN % del presupuesto de <mes>" (FR-017)
│   │   ├── Segmentado.tsx        # NUEVO: control segmentado, desplazable si no cabe (FR-018)
│   │   ├── TiraMeses.tsx         # NUEVO: Ene…Dic en una línea, selección simple o múltiple (FR-018)
│   │   ├── FiltrosPlegables.tsx  # NUEVO: fila "Filtros" con resumen y marcador (FR-019)
│   │   ├── MenuOpciones.tsx      # NUEVO: hoja emergente "Más opciones" (FR-031)
│   │   ├── EstadoVacio.tsx       # RENOMBRA SinDatos.tsx: ícono 48 + frase de la Tabla 5 (FR-028)
│   │   ├── Texto.tsx             # 7 niveles con familia; tope 130 % (se mantiene)
│   │   ├── controles.tsx         # Boton (principal/secundario/destructivo/enlace), BotonIcono(Icono),
│   │   │                         #   Chip, Campo 48 pt, Pantalla, Seccion; estados de la Tabla 4
│   │   ├── Aviso.tsx, Total.tsx, Tabla.tsx, Tarjeta.tsx, Monto.tsx, Barras.tsx,
│   │   │   SelectorAnio.tsx, SelectorItem.tsx, dialogo.tsx      # adaptados
│   ├── exportar/
│   │   ├── pdf.ts                # CSS con @font-face, Fraunces/Inter, encabezado con línea acento
│   │   ├── fuentesPdf.ts         # GENERADO por scripts/fuentes-pdf.mjs (no se edita a mano)
│   │   └── excel.ts              # encabezados en tinta, colores de montos desde tema.ts
│   ├── logica/
│   │   ├── respaldo.ts           # + actualizarColoresFabrica(); combinar respeta el color del usuario
│   │   ├── calculos.ts           # + avancePresupuesto() (mismos umbrales que avisoTipo)
│   │   └── filtros.ts            # NUEVO: resumenFiltros() (texto de la fila "Filtros"); reportes.ts no cambia
│   └── datos/
│       ├── modelo.ts             # PALETA_COLORES = Tabla 2; TIPOS_PREDETERMINADOS con color nuevo;
│       │                         #   + COLORES_FABRICA_ANTERIORES
│       └── almacen.ts            # cargarDatos aplica actualizarColoresFabrica tras migrarDatos
└── tests/
    ├── logica/                   # existentes sin cambios + colores-fabrica.test.ts, avance.test.ts,
    │                             #   resumen-filtros.test.ts (prueba filtros.ts)
    └── presentacion/             # tema.test.ts y exportar.test.ts reescritos; dialogo.test.ts se mantiene
```

**Structure Decision**: se respeta la estructura vigente. Los componentes nuevos van en `src/ui/`; la
lógica pura nueva (FR-010, FR-017, FR-019) va en `src/logica/` con pruebas, como pide CLAUDE.md. No se
toca `ios/` ni `android/`.

## Fases de implementación (orden sugerido; cada paso deja la app funcionando)

**Fase A — Línea base** (antes de tocar código)
1. Rehacer `linea-base/`: capturas de las 9 pantallas, diálogos, splash e ícono de la versión azul
   marino actual; PDF y Excel de los 3 reportes con la muestra de quickstart; huella SHA-256 de
   `reportes.ts`, `dinero.ts`, `fechas.ts` y `validaciones.ts`.

**Fase B — Fundamentos** (bloquea lo demás)
2. Fuentes e íconos en `assets/fonts/` con sus licencias; `useFonts` + splash en `app/_layout.tsx`.
3. `tema.ts` reescrito y `tests/presentacion/tema.test.ts`.
4. `Texto` (7 niveles), `Icono` y estados comunes en `controles.tsx`.
5. Tarjeta de referencia (colores, tonos, paleta de categorías, 7 niveles, íconos), necesaria para
   validar cada historia.

**Fase C — Datos y lógica pura** (independiente de B; con pruebas primero)
6. `modelo.ts` (Tabla 2, colores de fábrica), `actualizarColoresFabrica`, regla de color en `combinar`,
   llamada en `almacen.ts`.
7. `avancePresupuesto` y `resumenFiltros`.

**Fase D — Componentes y pantallas** (P1–P3)
8. Componentes nuevos y adaptados de `src/ui/`; barra inferior y cabeceras.
9. Pantallas una por una: Día → Presupuesto → Dashboard → Reportes → Ajustes → Catálogo/Ítems →
   Gasto → Confirmar catálogo.

**Fase E — Exportados** (P4–P5)
10. `scripts/fuentes-pdf.mjs` → `fuentesPdf.ts`; plantilla del PDF; `exportar.test.ts`.
11. Excel con encabezados en `tinta` y colores de montos.

**Fase F — Cierre**
12. Ícono, splash y `app.json`; compilación de desarrollo para verlos.
13. Búsquedas de verificación (sin `colores.primario`, sin emojis ni ◀ ▶ ↑ ↓ ← ℹ ✓ ✕ en `app/` y
    `src/ui/`, sin hex fuera de `tema.ts`), `npx expo lint`, `npx tsc --noEmit`, `npm test` y
    [quickstart.md](./quickstart.md) completo.
14. Actualizar `specs/README.md`: estado de la 002 y, en "Reglas vigentes", los efectos sobre 001
    (FR-024 en el Dashboard, FR-001 del selector de año) y la regla de colores de fábrica.
15. **Mantenimiento**: Actualizar `CLAUDE.md` con las decisiones de diseño y convenciones nuevas de esta
    feature, una línea por decisión, con referencia a la spec (p. ej. "[002] ..."). No incluyas entradas
    por incluir, asegúrate siempre de que es información transversal y relevante para el proyecto que
    pueden aprovechar futuras features. Candidatas: (a) reemplazar la línea de "Guía visual única" por
    la nueva (tokens de la Tabla 1, `Texto` con 7 niveles y familia, `Icono` en lugar de emojis o
    caracteres); (b) "cambios de valores de fábrica que no son de esquema se aplican con una función pura
    idempotente al cargar y al combinar, sin subir `VERSION_ESQUEMA`, solo si el valor guardado es
    exactamente el de fábrica anterior y sin tocar `modificado`"; (c) fuentes e íconos como archivos en
    `assets/fonts/` cargados con `expo-font`, y fuentes del PDF regeneradas con `scripts/fuentes-pdf.mjs`.

## Complexity Tracking

| Desviación o precisión | Por qué hace falta | Alternativa más simple, y por qué se rechazó |
|------------------------|--------------------|----------------------------------------------|
| **Fraunces solo en peso 600** (confirmado en el análisis del 2026-12-02; FR-011 ya lo recoge) | Ningún nivel de la Tabla 3 ni del PDF usa Fraunces 400. Así quedan 4 archivos de texto + 1 de íconos = 5, dentro del máximo de 5 de FR-011. | Incluir Fraunces 400: un archivo que nada usa (Principio I) y que, con la fuente de íconos, pasaría de 5 archivos. Confirmado por el usuario. |
| Fuente de íconos copiada desde una dependencia transitiva | FR-015 exige un único juego de íconos de línea, igual en ambas plataformas, sin dependencias nuevas. | `SymbolView` de `expo-symbols`: en iOS dibuja SF Symbols y en Android Material Symbols (dos juegos distintos). `react-native-svg` + un set de íconos: 2 dependencias nuevas. |
| Fuentes del PDF en un módulo generado (`fuentesPdf.ts`) | FR-040 y D4: el PDF debe verse igual sin conexión, así que las fuentes van incrustadas. Leer los TTF en tiempo de ejecución exigiría `expo-asset` como dependencia directa. | Fuentes del sistema en el PDF: lo rechaza D4. Incrustar los TTF completos: ~1,5 MB más en el JS y PDF más lentos; el subconjunto latino cubre todo el español. |
| Regla de color en `combinar` (excepción a "gana el registro más reciente") | FR-010: al combinar, un color elegido por el usuario nunca se reemplaza por un color de fábrica, aunque el registro de fábrica sea más reciente. | Dejar que gane el más reciente completo: un teléfono instalado después impondría el color de fábrica sobre el elegido por el usuario. |
