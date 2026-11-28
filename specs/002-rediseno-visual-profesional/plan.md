# Implementation Plan: Rediseño visual profesional de HomePaymentControl

**Branch**: `002-rediseno-visual-profesional` | **Date**: 2026-11-27 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-rediseno-visual-profesional/spec.md`

## Summary

Se cambia **solo la capa de presentación** de la app de la spec 001. Hay una única guía visual
en `mobile/src/ui/tema.ts` con lo siguiente:
- 9 colores base: azul marino y grises neutros.
- 5 niveles de texto con la fuente del sistema.
- Una escala de espaciado.

Las pantallas pasan a usar esa guía mediante unos pocos componentes comunes. El PDF recibe la
misma guía como **variables CSS** generadas desde `tema.ts`. El Excel aplica estilos reales de
celda (encabezados y totales) con `xlsx-js-style`, que reemplaza uno por uno a `xlsx`.

La tercera sesión de aclaraciones agrega:
- Diálogos propios con el estilo de la app, mediante `mostrarDialogo`, con la misma firma que
  `Alert.alert` y dibujados con `Modal` (D16).
- Ícono y splash recoloreados al azul marino (D17).
- Montos negativos en color de error. La comparativa conserva su color actual: rojo si sube,
  verde si baja (D18).
- Tope de 130% para el tamaño de letra del sistema, con un componente `Texto` (D19).
- Contraste ≥ 3:1 para elementos no textuales (D20).
- "…" solo en los nombres de tipo dentro de los gráficos (D21).

No se modifican la lógica, los cálculos, los datos, el respaldo ni el contenido de los reportes.

Stack, convenciones y estructura: los de [001/plan.md](../001-control-gastos-hogar/plan.md) y
[001/data-model.md](../001-control-gastos-hogar/data-model.md), sin cambios.

## Technical Context

**Language/Version**: igual que 001 (TypeScript estricto, Expo/React Native)

**Primary Dependencies**: las de 001, salvo un **reemplazo uno por uno** autorizado por el
usuario: `xlsx` pasa a `xlsx-js-style`, una variante con la misma API que escribe estilos de celda
(research D8, FR-015). No se añade ninguna otra dependencia.

**Storage**: sin cambios (ver [data-model.md](./data-model.md))

**Testing**: la suite `jest-expo` de 001 sin cambios, más dos archivos nuevos en
`tests/presentacion/`. Verificación visual manual con [quickstart.md](./quickstart.md).

**Target Platform**: igual que 001 (Android e iOS)

**Project Type**: mobile-app. Solo cambia la capa de presentación.

**Performance Goals**: sin cambios. Registrar un gasto debe seguir tomando menos de 30 s
(SC-007), y los estilos son estáticos (`StyleSheet.create`).

**Constraints**:
- Ningún cambio en `src/datos/`, `src/logica/`, en las pruebas existentes ni en los contratos de
  001.
- Ninguna dependencia nueva, salvo el reemplazo de `xlsx` por `xlsx-js-style`.
- `app.json` y `assets/expo.icon/icon.json` cambian solo en sus colores (D17). El ícono y el
  splash solo se ven en una compilación nueva (development build o EAS).
- Las 2 alertas nativas de `src/datos/contexto.tsx` se mantienen para no tocar `src/datos/` (D16).
- "Variables CSS": React Native no las soporta. Por eso la fuente única es `tema.ts`, y las
  variables CSS reales se generan desde ella en el PDF (research D1).

**Scale/Scope**:
- 8 pantallas.
- 6 componentes existentes de `src/ui/`.
- 2 exportadores.
- 15 diálogos en `app/` (D16).
- 5 recursos del ícono y el splash: `app.json`, `icon.json`, `icon.png`, `android-icon-foreground.png` y
  `android-icon-background.png` (D17).
- Alrededor de 2.000 líneas de presentación por revisar.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Cómo lo cumple el plan | Estado |
|-----------|------------------------|--------|
| **I. Simplicidad ante todo** | Se amplía el `tema.ts` que ya existe y no se añade ninguna capa nueva. La única dependencia externa sigue siendo una: `xlsx` se reemplaza por `xlsx-js-style`, con la misma API (justificado en Complexity Tracking). Solo hay 3 componentes nuevos pequeños (`Tarjeta`, `Tabla`, `Total`), cada uno con una función de jerarquía concreta (D6), más 2 que exige la tercera sesión de aclaraciones: `Texto`, que pone el tope de 130% en un solo lugar (D19), y `dialogo`, con la misma firma que `Alert.alert` y dibujado con `Modal` de React Native (D16). Ambos están justificados en Complexity Tracking. No se crea un componente de título. El indicador de carga y la accesibilidad usan piezas de React Native (`ActivityIndicator`, `accessibilityRole`) sin dependencias (D13, D14). Las variables CSS se generan, no se duplican. | ✅ Pasa |
| **II. Idioma y mercado: Ecuador** | Ningún texto cambia. El formato `$1.234,56` lo sigue dando `src/logica/dinero.ts`, que no se toca. | ✅ Pasa |
| **III. Cero alcance fantasma** | Sin pantallas, columnas, opciones ni tema oscuro nuevos. Lo único visible que se añade es lo que pide la spec: la línea "HomePaymentControl" y el pie del PDF (FR-014; el pie repite la línea "Generado: …" ya existente), la etiqueta corta de periodo en las barras con más de 3 series (FR-006; sale del nombre de la leyenda) y el indicador de carga al exportar (FR-020). Los diálogos propios conservan títulos, mensajes, botones y orden; el único texto que aparece es "OK", el mismo que pone hoy `Alert.alert` cuando no recibe botones (D16). El ícono conserva su dibujo (D17). | ✅ Pasa |
| **IV. Verificable por una persona no técnica** | [quickstart.md](./quickstart.md) incluye una lista visual por pantalla y una comparación de los reportes de antes y de después, en 360 pt y 430 pt, con lector de pantalla. Además, una huella SHA-256 demuestra que `src/logica/` no cambió. | ✅ Pasa |
| **V. Respeto por los datos del usuario** | No cambian el esquema, la migración ni el respaldo. No se descargan fuentes ni recursos de internet. Las confirmaciones de eliminar, reasignar y restaurar siguen siendo obligatorias, y cerrar el diálogo con atrás o tocando fuera **nunca** ejecuta la acción (D16). | ✅ Pasa |

**Re-evaluación post-diseño (Fase 1)**: ✅ Sin violaciones. Las dos desviaciones que estaban
pendientes ya las resolvió el usuario (Clarifications de la spec, 2026-11-27):

1. **FR-014 (PDF)**: sin número de página en ninguna plataforma. El pie lleva solo la fecha de
   generación (research D7).
2. **FR-015 (Excel)**: estilos reales con `xlsx-js-style` (research D8).

Además:
- El texto sobre colores de tipo se elige por contraste (research D10, FR-017).
- Los tonos derivados están permitidos (FR-006).

Segunda sesión de aclaraciones (2026-11-27), incorporada sin violaciones:
- Estados de interacción (D11, FR-012).
- Etiquetas de periodo en las barras (D12).
- Lector de pantalla mínimo (D13, FR-019).
- Indicador de carga al exportar (D14, FR-020).
- Anchos de 360 a 430 pt (D15).

Tercera sesión de aclaraciones (2026-11-27), incorporada sin violaciones:
- Diálogos propios (D16, FR-021).
- Ícono, splash y barra de estado (D17, FR-022).
- Montos negativos, con la excepción de la comparativa que aprobó el usuario (D18, FR-010).
- Tope de letra de 130% (D19).
- Contraste 3:1 para elementos no textuales; `bordeCampo` y la rampa desde 0,6 (D20).
- "…" solo en `Barras` (D21).

Hallazgos del análisis resueltos en el diseño:
- I1: el pie del PDF reutiliza literalmente la línea "Generado: …".
- U1: referencia de los exportados guardada antes de los cambios.
- U2: imitaciones de los módulos nativos en las pruebas.
- U3: sin componente de título.
- I2: el texto secundario mide 9 pt en PDF y en Excel.
- R2: huella SHA-256 en lugar de `git diff`.
- C1: recorrido de 001/quickstart.

## Project Structure

### Documentation (this feature)

```text
specs/002-rediseno-visual-profesional/
├── plan.md                         # Este archivo
├── research.md                     # Fase 0: decisiones D1–D21
├── data-model.md                   # Fase 1: datos sin cambios + estructura de la guía visual
├── quickstart.md                   # Fase 1: validación (no regresión + lista visual)
├── contracts/
│   ├── guia-visual.md              # Tokens de tema.ts, reglas de uso y jerarquía visual
│   └── presentacion-exportados.md  # Presentación de PDF y Excel (el contenido sigue en 001)
└── tasks.md                        # Fase 2 (/speckit-tasks)
```

### Source Code (solo lo que se toca, dentro de la estructura de 001)

```text
mobile/
├── app/                      # 8 pantallas + 2 layouts: cambian solo sus estilos, que pasan a
│                             #   tokens y componentes de src/ui. Mismo contenido y mismo orden.
│                             #   reportes.tsx: exportando pasa a "pdf" | "xlsx" | null (D14)
├── src/
│   ├── ui/
│   │   ├── tema.ts           # AMPLIADO: colores, tono(), rampaSeries(), textoSobre(), argb(),
│   │   │                     #   texto, espacio, radio, tactil, variablesCss()
│   │   ├── controles.tsx     # Boton (+ prop cargando), Chip, Campo, Seccion (encabezado
│   │   │                     #   accesible)… adaptados; estados comunes (D11)
│   │   ├── Aviso.tsx, Monto.tsx, SinDatos.tsx, SelectorAnio.tsx   # adaptados
│   │   ├── Barras.tsx        # rampaSeries() + etiqueta de periodo con más de 3 series (D12)
│   │   ├── Tarjeta.tsx       # NUEVO: contenedor de superficie
│   │   ├── Tabla.tsx         # NUEVO: EncabezadoTabla y FilaTabla con montos a la derecha
│   │   ├── Total.tsx         # NUEVO: total destacado, un solo elemento accesible (D13)
│   │   ├── Texto.tsx         # NUEVO: Text con nivel tipográfico y tope de 130% (D19)
│   │   └── dialogo.tsx       # NUEVO: mostrarDialogo() (misma firma que Alert.alert) + cola +
│   │                         #   DialogoHost con Modal; montado en app/_layout.tsx (D16)
│   ├── exportar/
│   │   ├── pdf.ts            # Solo la plantilla HTML/CSS (con variables CSS desde tema.ts)
│   │   └── excel.ts          # import desde xlsx-js-style; estilos de encabezado, título y
│   │                         #   total; anchos automáticos; título combinado; autofiltro
│   ├── datos/                # SIN CAMBIOS (sus 2 Alert.alert nativos se mantienen, D16)
│   └── logica/               # SIN CAMBIOS
└── tests/
    ├── logica/               # SIN CAMBIOS (debe seguir pasando)
    └── presentacion/         # NUEVO: tema.test.ts (contraste texto y 3:1 no textual, rampa,
                              #   colorDiferencia, hex de app.json/icon.json = primario),
                              #   dialogo.test.ts (cola, cerrar sin acción, "OK" por defecto),
                              #   exportar.test.ts y __referencia__/ (texto del PDF y celdas
                              #   del Excel previos, D9)
├── app.json                  # solo colores: splash → primario, adaptiveIcon.backgroundColor → tono(primario, 0.14) (D17)
└── assets/
    ├── expo.icon/icon.json   # solo el relleno → primario (D17)
    └── images/icon.png, android-icon-foreground.png, android-icon-background.png  # recoloreados, mismo dibujo (D17)
```

**Structure Decision**: se respeta la estructura de 001. Todo el trabajo está en `src/ui/`,
`src/exportar/` y los estilos de `app/`. Los tres componentes nuevos van en `src/ui/`, que es
la carpeta que 001 reservó para componentes compartidos.

**Orden sugerido** (cada paso deja la app funcionando):
1. Línea base: capturas (también de diálogos, splash e ícono), huella SHA-256 y referencia de
   los exportados.
2. `tema.ts` y sus pruebas.
3. Componentes de `src/ui/`, incluidos `Texto` y `dialogo`, con `DialogoHost` montado en
   `app/_layout.tsx`.
4. Pantallas, de una en una (P1): estilos, `Texto`, `mostrarDialogo` y colores de los montos.
5. PDF (P2).
6. Excel (P3).
7. Ícono, splash y `app.json` (compilación nueva).
8. Búsquedas de verificación y quickstart.

## Complexity Tracking

| Desviación | Por qué hace falta | Alternativa más simple, y por qué se rechazó |
|------------|--------------------|----------------------------------------------|
| Reemplazar `xlsx` por `xlsx-js-style` (contradice la instrucción "sin dependencias nuevas") | FR-015 exige negrita y fondo de color en encabezados y totales, y la edición comunitaria de `xlsx` no escribe estilos. El usuario lo aprobó (Clarifications 2026-11-27). | Mantener `xlsx` sin estilos: el usuario lo rechazó. El total de dependencias externas no aumenta, la API es la misma y volver atrás es cambiar una línea. |
| Componente de diálogo propio (`src/ui/dialogo.tsx`) en lugar de `Alert.alert` nativo | FR-021: el usuario eligió que los diálogos tengan el estilo de la app, y los nativos no admiten paleta ni tipografía. | Mantener los nativos: el usuario lo rechazó. Una librería de diálogos sería una dependencia nueva. La misma firma que `Alert.alert` deja los flujos intactos y el cambio en las pantallas es mecánico. |
| Componente `Texto` que envuelve `Text` | Tope de 130% del tamaño de letra (Clarificación). React 19 no aplica `defaultProps` a `Text`, así que no hay un ajuste global. | Poner la prop en unos 89 `<Text>`: se olvida y no se verifica bien. `allowFontScaling={false}`: el usuario lo rechazó. |
