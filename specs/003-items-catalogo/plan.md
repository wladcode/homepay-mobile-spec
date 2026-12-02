# Implementation Plan: Ítems por categoría del catálogo

**Branch**: `003-items-catalogo` | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/003-items-catalogo/spec.md`

## Summary

Cada tipo de gasto (categoría) pasa a tener **ítems**, por ejemplo "servicios básicos › luz". El usuario los administra desde el catálogo, y cada gasto nuevo o editado debe llevar categoría e ítem, elegidos con un buscador combinado. Los cinco tipos predeterminados traen ítems sugeridos. Los gastos anteriores quedan "sin ítem". Además, la eliminación de una categoría personalizada se vuelve más estricta: se bloquea si tiene gastos o montos proyectados, lo que **reemplaza FR-009 de la spec 001**.

**Enfoque técnico en una frase**: se agrega a `datos.json` una lista plana de ítems y un campo opcional `itemId` en cada gasto. El esquema sube a la **versión 2**, y una migración pura convierte en memoria los datos y respaldos de la versión 1. Todo lo demás (totales, presupuesto, dashboard, reportes, exportes) sigue trabajando por `tipoId` y no se modifica.

### Decisiones clave explicadas en lenguaje de negocio

| Decisión | Qué significa para el negocio |
|----------|-------------------------------|
| **Los ítems son una lista aparte que apunta a su categoría** | No se tocan los tipos ni los cálculos existentes. Mover un ítem a otra categoría es cambiar un solo dato y llevar sus gastos con él. |
| **El gasto guarda el ítem y también la categoría** | Presupuesto, dashboard, reportes y exportes siguen funcionando exactamente igual (FR-021). El sistema cuida que la categoría del gasto coincida siempre con la de su ítem. |
| **Ítem opcional en los datos y obligatorio en el formulario** | Los gastos antiguos siguen siendo válidos ("sin ítem") y no se pierde nada al actualizar. Los gastos nuevos o editados siempre llevan ítem (FR-017, FR-020). |
| **Ítems sugeridos con identificador fijo** | Si dos teléfonos o un respaldo traen "servicios básicos › luz", se reconocen como el mismo ítem y no se duplican al restaurar. |
| **Versión 2 del archivo, con migración automática** | Los datos y respaldos actuales se abren sin que el usuario haga nada. Una versión anterior de la app rechaza un respaldo nuevo con "Actualiza la aplicación" (comportamiento que ya existe). |
| **Eliminar una categoría vinculada se bloquea** | Se elimina la opción "reasignar o eliminar todo". Ninguna eliminación puede llevarse gastos por delante (Principio V). |
| **Sin dependencias nuevas** | El buscador y la comparación sin tildes se resuelven con funciones propias de pocas líneas. |

## Technical Context

**Language/Version**: TypeScript 6.0 (modo estricto)

**Primary Dependencies**: Expo SDK 58 + React Native 0.88 + Expo Router (los mismos de hoy). **Sin dependencias nuevas.**

**Storage**: el mismo `datos.json` privado, con escritura segura. El esquema sube de `version: 1` a `version: 2` (ver [data-model.md](./data-model.md)). El respaldo usa el mismo formato (ver [contracts/formato-respaldo-v2.md](./contracts/formato-respaldo-v2.md)).

**Testing**: `jest-expo`, con pruebas unitarias de la lógica pura en `tests/logica` (validación de ítems, búsqueda, orden, mover y eliminar, migración v1→v2, combinación de respaldos con ítems). Las pantallas se verifican a mano con [quickstart.md](./quickstart.md).

**Target Platform**: Android e iOS (Expo Go / APK), igual que la v0.

**Project Type**: mobile-app (una sola app, sin backend)

**Performance Goals**: el buscador filtra mientras se escribe sin demora perceptible (< 50 ms con ~200 ítems). Registrar un gasto con ítem toma menos de 30 s (SC-001).

**Constraints**: 100% sin conexión. Español de Ecuador. Ningún dato se pierde al migrar. Exportes y reportes sin cambios.

**Scale/Scope**: decenas de categorías y unos cientos de ítems por instalación. Cambia 2 pantallas (`catalogo`, `gasto`), se agrega 1 pantalla nueva (`items`) y se ajustan `confirmar-catalogo` y la restauración en `ajustes`.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Cumplimiento | Estado |
|-----------|--------------|--------|
| **I. Simplicidad** | Una lista plana de ítems y un campo opcional en el gasto. Sin dependencias, capas ni librería de estado nuevas. La lógica nueva va en los archivos de `src/logica/` que ya existen. Se agregan una pantalla y un componente de selector porque el formulario de gasto los necesita. | ✅ |
| **II. Español de Ecuador** | Todos los mensajes nuevos están en español (catálogo de mensajes en [contracts/pantallas.md](./contracts/pantallas.md)). | ✅ |
| **III. Cero alcance fantasma** | El ítem no aparece en presupuesto, lista del día, filtros, dashboard, reportes ni exportes (FR-021). No hay filtros por ítem, totales por ítem ni íconos de ítem. | ✅ |
| **IV. Verificable por persona no técnica** | Cada criterio SC-001..SC-007 tiene un paso manual en [quickstart.md](./quickstart.md). | ✅ |
| **V. Respeto por los datos** | La migración conserva todos los gastos. Eliminar ítems o categorías se bloquea si tienen vínculos y siempre pide confirmación. Los respaldos v1 siguen restaurándose. Los borrados quedan con marca de fecha para que no resuciten. | ✅ |

**Re-evaluación tras el diseño (Fase 1)**: sin cambios; todas las puertas siguen ✅ y no hay entradas en *Complexity Tracking*.

## Project Structure

### Documentation (this feature)

```text
specs/003-items-catalogo/
├── plan.md                         # Este archivo
├── research.md                     # Fase 0: decisiones técnicas
├── data-model.md                   # Fase 1: esquema v2, migración, invariantes
├── quickstart.md                   # Fase 1: guía de validación manual
├── contracts/
│   ├── formato-respaldo-v2.md      # Cambios al archivo de datos/respaldo
│   └── pantallas.md                # Comportamiento de pantallas y mensajes
├── checklists/requirements.md
└── tasks.md                        # Fase 2 (/speckit-tasks; no lo crea este comando)
```

### Source Code (repository root)

```text
mobile/
├── app/
│   ├── catalogo.tsx              # CAMBIA: botón "Ítems" por tipo; nueva regla de eliminación (sin reasignar)
│   ├── items.tsx                 # NUEVA: ítems de una categoría (agregar, renombrar, mover, eliminar)
│   ├── gasto.tsx                 # CAMBIA: chips de tipo → selector combinado categoría › ítem
│   ├── confirmar-catalogo.tsx    # CAMBIA: muestra los ítems de cada tipo
│   ├── _layout.tsx               # CAMBIA: registra la ruta "items"
│   └── (tabs)/ajustes.tsx        # CAMBIA: pasa los ítems locales a validarRespaldo
├── src/
│   ├── datos/
│   │   ├── modelo.ts             # CAMBIA: ItemCatalogo, Gasto.itemId?, entidad "item", VERSION_ESQUEMA = 2, ITEMS_SUGERIDOS
│   │   ├── almacen.ts            # CAMBIA: datosIniciales con ítems; cargarDatos migra v1 → v2
│   │   └── contexto.tsx          # CAMBIA: crearItem, editarItem (nombre/categoría), eliminarItem; eliminarTipo sin opciones
│   ├── logica/
│   │   ├── validaciones.ts       # CAMBIA: validarItem, validarEliminarItem, validarEliminarTipo con vínculos, validarGasto con ítem
│   │   ├── calculos.ts           # CAMBIA: ordenarItems, buscarItems, aplicarMoverItem, aplicarEliminarTipo (sin reasignar)
│   │   └── respaldo.ts           # CAMBIA: migrarDatos v1→v2, validación y combinación de ítems
│   └── ui/
│       └── SelectorItem.tsx      # NUEVO: buscador combinado (solo buscador, sin chips; FR-015 revisado)
└── tests/logica/
    ├── items.test.ts             # NUEVO: validar, ordenar, buscar, mover, eliminar ítems
    ├── validaciones.test.ts      # CAMBIA: gasto con ítem; eliminar tipo con vínculos
    ├── calculos.test.ts          # CAMBIA: quitar casos de reasignar; eliminar tipo + ítems
    ├── respaldo.test.ts          # CAMBIA: migración v1, combinación de ítems, ítems duplicados por nombre
    └── ayuda.ts                  # CAMBIA: fábricas item() y datos() con ítems sugeridos
```

**Structure Decision**: la misma app Expo de `mobile/`. Las funciones puras nuevas se agregan a los archivos de `src/logica/` que ya existen (Principio I) y las pantallas las llaman directamente, como manda `CLAUDE.md`. Solo se crean `app/items.tsx` (pantalla) y `src/ui/SelectorItem.tsx` (control reutilizable del formulario). `src/exportar/`, `src/logica/reportes.ts` y las pestañas de día, presupuesto, dashboard y reportes **no se modifican**.

## Cierre de la feature (fase final)

Estos pasos van en la última fase de `tasks.md` (*Polish & Cross-Cutting Concerns*), en este orden:

1. Lint + typecheck + tests en verde (`npx expo lint`, `npx tsc --noEmit`, `npm test`) y validación manual con [quickstart.md](./quickstart.md).
2. **Mantenimiento (último paso)**: actualizar `CLAUDE.md` con las decisiones de diseño y convenciones nuevas de esta feature, una línea por decisión, con referencia a la spec (p. ej. `[003] ...`). No incluir entradas por incluir: solo información transversal y relevante para el proyecto que puedan aprovechar futuras features.

## Complexity Tracking

Sin violaciones de la constitución; no aplica.
