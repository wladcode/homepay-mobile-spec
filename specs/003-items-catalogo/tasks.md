---

description: "Lista de tareas para implementar ítems por categoría del catálogo"
---

# Tasks: Ítems por categoría del catálogo

**Input**: Documentos de diseño en `/specs/003-items-catalogo/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/formato-respaldo-v2.md, contracts/pantallas.md, quickstart.md

**Tests**: SÍ. El plan (Technical Context → Testing) pide pruebas unitarias de la lógica pura en `mobile/tests/logica` (validación de ítems, búsqueda, orden, mover y eliminar, migración v1→v2, combinación de respaldos). Las pantallas se validan a mano con `quickstart.md`. En cada historia, las pruebas se escriben primero y deben fallar antes de implementar.

**Organization**: Tareas agrupadas por historia de usuario para implementarlas y probarlas por separado.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Se puede hacer en paralelo (otro archivo, sin dependencias pendientes)
- **[Story]**: Historia a la que pertenece (US1, US2, US3)
- Todas las rutas son relativas a la raíz del repositorio; el código vive en `mobile/`

## Reglas transversales (aplican a todas las tareas)

- Textos de UI con `Texto` (no `Text`) y diálogos con `mostrarDialogo` (no `Alert.alert`); estilos solo desde `mobile/src/ui/tema.ts`.
- Sin dependencias nuevas. `src/logica/` = funciones puras; las pantallas las llaman directamente.
- **No modificar**: `mobile/src/exportar/`, `mobile/src/logica/reportes.ts`, `mobile/app/(tabs)/index.tsx`, `presupuesto.tsx`, `dashboard.tsx`, `reportes.tsx` (FR-021).
- Mensajes exactos: copiarlos literalmente de `specs/003-items-catalogo/contracts/pantallas.md`.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirmar la línea base antes de cambiar el esquema.

- [X] T001 Desde `mobile/`, ejecutar `npx expo lint`, `npx tsc --noEmit` y `npm test` y anotar que la línea base está en verde (si algo falla antes de empezar, reportarlo y no continuar)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Esquema v2, ítems sugeridos, normalización de texto, migración v1→v2 y respaldo con ítems. Todas las historias dependen de esto.

**⚠️ CRITICAL**: Ninguna historia puede empezar hasta terminar esta fase.

### Modelo y utilidades

- [X] T002 En `mobile/src/datos/modelo.ts`: (a) agregar `export type ItemCatalogo = { id: string; tipoId: string; nombre: string; modificado: MarcaTiempo }`; (b) agregar a `Gasto` el campo opcional `itemId?: string`; (c) ampliar `EntidadEliminada` a `"gasto" | "tipo" | "presupuesto" | "item"`; (d) cambiar `VERSION_ESQUEMA` a `2`; (e) agregar `items: ItemCatalogo[]` a `Datos`; (f) agregar la constante `ITEMS_SUGERIDOS: readonly ItemCatalogo[]` con id `"<tipoId>--<slug>"` (slug sin tildes, espacios → `-`) y `modificado = "2000-01-01T00:00:00.000Z"` (research R4) para: `necesarios`: alimentación, educación, salud, transporte, vivienda · `no-necesarios`: comida fuera, entretenimiento, ropa, suscripciones · `pago-deudas`: préstamo, tarjeta de crédito · `servicios-basicos`: agua, internet, luz, teléfono · `otros`: varios (p. ej. `servicios-basicos--luz`, `pago-deudas--tarjeta-de-credito`). Verificar que los `tipoId` coinciden con los ids de `TIPOS_PREDETERMINADOS`
- [X] T003 [P] En `mobile/src/logica/validaciones.ts`, agregar `export const normalizarTexto = (s: string): string` = `s.trim().toLocaleLowerCase("es")` y luego reemplazar á→a, é→e, í→i, ó→o, ú→u, ü→u con una tabla propia, **sin** `String.prototype.normalize` (research R5). No modificar `normalizarNombre`
- [X] T004 [P] En `mobile/tests/logica/ayuda.ts`: agregar la fábrica `item(parcial: Partial<ItemCatalogo> & Pick<ItemCatalogo, "id" | "tipoId" | "nombre">)` con `modificado: T0` por defecto, y hacer que `datos()` incluya `items: [...ITEMS_SUGERIDOS]` por defecto (sobrescribible con `parcial.items`)
- [X] T005 En `mobile/src/logica/calculos.ts`, agregar `ordenarItems(items)` (alfabético comparando `normalizarTexto(nombre)` con `localeCompare(…, "es")`, desempate por nombre original) e `itemsDeTipo(items, tipoId)` (filtra por `tipoId` y ordena) (data-model "Consultas puras")

### Migración v1 → v2

- [X] T006 [P] En `mobile/tests/logica/respaldo.test.ts`, agregar pruebas de `migrarDatos`: un contenido `version: 1` sale con `version: 2`, `items` = `ITEMS_SUGERIDOS` solo de los tipos predeterminados presentes en `tipos`, y `gastos`, `tipos`, `presupuestos`, `eliminados` y `catalogoConfirmado` **idénticos** (ningún gasto recibe `itemId`); un contenido v2 no se toca. Agregar pruebas de `ordenarItems`/`normalizarTexto` en `mobile/tests/logica/items.test.ts` (nuevo): "Luz", "luz " y "lúz" normalizan igual; "teléfono" ordena como "telefono"; necesarios ordena alimentación, educación, salud, transporte, vivienda
- [X] T007 En `mobile/src/logica/respaldo.ts`, agregar la función pura `migrarDatos(contenido)` según data-model "Migración v1 → v2": `version = 2`; `items = ITEMS_SUGERIDOS` filtrados a los tipos predeterminados presentes en `tipos`; el resto idéntico. El contenido v2 se devuelve sin cambios
- [X] T008 En `mobile/src/datos/almacen.ts`: `datosIniciales` incluye `items: [...ITEMS_SUGERIDOS]`; `cargarDatos` aplica `migrarDatos` cuando `datos.json` tiene `version: 1` (el archivo se reescribe en v2 con el siguiente guardado normal, sin escritura especial — research R3)

### Respaldo con ítems (FR-022)

- [X] T009 [P] En `mobile/tests/logica/respaldo.test.ts`, agregar pruebas: (a) `crearRespaldo` incluye `items` y `version: 2`; (b) `validarRespaldo` acepta `version: 1` (migrándolo) y `version: 2`, y rechaza `version > 2` con `MENSAJE_RESPALDO_INVALIDO` + `MENSAJE_ACTUALIZAR_APP`; (c) es inválido si un ítem no tiene `id` no vacío, `tipoId` de texto, `nombre` válido (1–40 caracteres, `^[A-Za-zÁÉÍÓÚáéíóúÑñÜü0-9 .,\-/]+$`) o `modificado` como fecha válida; si hay ids de ítem repetidos; si el `tipoId` de un ítem no está ni en los tipos del respaldo ni en los del teléfono; o si hay dos ítems con el mismo nombre normalizado en el mismo tipo; (d) un `gastos[].itemId` inexistente **no** invalida; (e) `combinar`: ítems con el mismo `(tipoId, normalizarTexto(nombre))` y distinto id se unifican (gana el id local y se reapuntan sus gastos y `eliminados` de entidad "item"); gana la versión más reciente y una eliminación cuenta como versión; un sugerido eliminado localmente **no** reaparece al restaurar un respaldo v1; se descartan ítems de tipos inexistentes; gastos con `itemId` inexistente quedan sin `itemId`; el `tipoId` de cada gasto con ítem se alinea al de su ítem; los ítems cuentan en `nuevos`/`actualizados`/`sinCambios`. Actualizar las pruebas existentes que asumían `version: 1`
- [X] T010 En `mobile/src/logica/respaldo.ts`: (a) `ContenidoRespaldo` incluye `"items"` y `crearRespaldo` los copia; (b) `validarRespaldo` acepta v1 (aplica `migrarDatos`) y v2, rechaza `> 2` con el mensaje existente, y aplica las reglas de validación de ítems de `contracts/formato-respaldo-v2.md` (validar el nombre con la misma regla que `validarItem`: recortado, 1–40 caracteres, `^[A-Za-zÁÉÍÓÚáéíóúÑñÜü0-9 .,\-/]+$`); (c) para comprobar el `tipoId` de los ítems, `validarRespaldo` recibe los tipos del teléfono (firma actual) — no hace falta recibir los ítems locales salvo que la implementación lo requiera; (d) `combinar` sigue los 6 pasos de research R10 usando `combinarEntidad("item", …)` y los patrones existentes `mapearTipos`/`reapuntar`
- [X] T011 En `mobile/app/(tabs)/ajustes.tsx`, ajustar la llamada a `validarRespaldo` si su firma cambió en T010 (la interfaz de la pantalla no cambia)
- [X] T012 Ejecutar `npx tsc --noEmit` y `npm test` desde `mobile/`; corregir cualquier uso de `Datos` sin `items` (p. ej. en `mobile/src/datos/contexto.tsx` o pruebas existentes) hasta quedar en verde

**Checkpoint**: Los datos v1 se abren como v2 con los ítems sugeridos, los respaldos v1/v2 se restauran, y todos los totales existentes siguen iguales (SC-006).

---

## Phase 3: User Story 1 - Registrar un gasto con categoría e ítem (Priority: P1) 🎯 MVP

**Goal**: Al crear o editar un gasto, el usuario elige categoría e ítem con un buscador combinado o navegando categoría → ítems; no se guarda sin un par válido.

**Independent Test**: Instalación nueva → confirmar catálogo (se ven los ítems sugeridos) → nuevo gasto → escribir "luz" → elegir "servicios básicos › luz" → guardar; luego intentar guardar otro gasto sin ítem (quickstart #1–8, #23).

### Tests for User Story 1 ⚠️

> Escribir primero y verificar que fallan.

- [X] T013 [P] [US1] En `mobile/tests/logica/items.test.ts`, pruebas de `buscarItems(tipos, items, texto)`: "luz" devuelve `{servicios básicos, luz}`; "tel" y "telefono" encuentran "teléfono"; "servicios" devuelve todos los ítems de servicios básicos; texto vacío o solo espacios → lista vacía; sin coincidencias → lista vacía; orden por categoría (orden del catálogo) y luego ítem alfabético (research R7)
- [X] T014 [P] [US1] En `mobile/tests/logica/rendimiento.test.ts`, agregar una prueba de que `buscarItems` con ~200 ítems responde en < 50 ms (plan, Performance Goals)
- [X] T015 [P] [US1] En `mobile/tests/logica/validaciones.test.ts`, pruebas de `validarGasto` con ítem: sin categoría → "Selecciona una categoría y un ítem"; categoría sin ítems → "No hay ítems disponibles para esta categoría"; categoría con ítems y sin ítem → "Selecciona un ítem"; categoría o ítem inexistente, o ítem de otra categoría → "La categoría o el ítem seleccionados ya no existen en el catálogo"; par válido → ok. Actualizar los casos existentes que usaban `ERROR_TIPO`

### Implementation for User Story 1

- [X] T016 [US1] En `mobile/src/logica/calculos.ts`, implementar `buscarItems(tipos, items, texto): { tipo: TipoGasto; item: ItemCatalogo }[]` según research R7, usando `normalizarTexto`, `ordenarTipos` e `itemsDeTipo`
- [X] T017 [US1] En `mobile/src/logica/validaciones.ts`: agregar `itemId: string` a `FormularioGasto` e `items: readonly ItemCatalogo[]` a `ContextoGasto`; agregar las constantes `ERROR_CATEGORIA_ITEM = "Selecciona una categoría y un ítem"`, `ERROR_SIN_ITEMS = "No hay ítems disponibles para esta categoría"`, `ERROR_ITEM = "Selecciona un ítem"`, `ERROR_ITEM_INEXISTENTE = "La categoría o el ítem seleccionados ya no existen en el catálogo"` (reemplazan a `ERROR_TIPO`); `validarGasto` comprueba en ese orden: el tipo existe, el tipo tiene ítems, hay ítem, el ítem existe y su `tipoId` coincide (FR-017..FR-019). El error sigue en `errores.tipo`
- [X] T018 [US1] Crear `mobile/src/ui/SelectorItem.tsx` (props: `tipos`, `items`, `tipoId`, `itemId`, `onCambiar(tipoId, itemId)`, `error?`), con `Campo`, `Chip`, `FilaChips`/`FilaTabla` de `controles.tsx`/`Tabla.tsx`, según `contracts/pantallas.md` → "Formulario de gasto": etiqueta "Categoría e ítem"; campo con ayuda "Busca por categoría o ítem"; con texto: filas "categoría › ítem" con punto de color de la categoría, al tocar fija ambos y limpia la búsqueda, "Sin resultados" si no hay coincidencias; sin texto: chips de categorías (orden del catálogo) y, al elegir una, chips de sus ítems en orden alfabético (`itemsDeTipo`), o "No hay ítems disponibles para esta categoría" si no tiene; muestra la selección actual "categoría › ítem"; cambiar de categoría llama `onCambiar(nuevoTipoId, "")` (FR-016)
- [X] T019 [US1] En `mobile/app/gasto.tsx`, reemplazar los chips de "Tipo" por `SelectorItem`; guardar `itemId` en el formulario y en el gasto creado/editado; pasar `items: datos.items` a `validarGasto`; un gasto antiguo sin `itemId` abre con su categoría elegida y el ítem vacío (FR-020); verificar que `crearGasto`/`editarGasto` en `mobile/src/datos/contexto.tsx` conservan `itemId`
- [X] T020 [P] [US1] En `mobile/app/confirmar-catalogo.tsx`, mostrar debajo de cada tipo sus ítems en una línea secundaria con `Texto`, separados por coma y en orden alfabético (`itemsDeTipo`), p. ej. "agua, internet, luz, teléfono"

**Checkpoint**: US1 funciona sola con los ítems sugeridos (quickstart #1–8, #22–23).

---

## Phase 4: User Story 2 - Gestionar los ítems de una categoría (Priority: P2)

**Goal**: Desde el catálogo, abrir una categoría y agregar, renombrar, mover o eliminar sus ítems.

**Independent Test**: Abrir "necesarios" → agregar "farmacia" → intentar "Farmacia" → renombrar a "medicinas" → moverla a "otros" → eliminar un ítem sin gastos (quickstart #9–17).

### Tests for User Story 2 ⚠️

- [X] T021 [P] [US2] En `mobile/tests/logica/items.test.ts`, pruebas de `validarItem`: vacío o solo espacios → "El nombre es obligatorio"; 41 caracteres → "El nombre debe tener como máximo 40 caracteres"; "luz*" → "Usa solo letras, números, espacios y los signos . , - /"; "Cta. Cte./2-a, b" y "Ñandú ü" aceptados; "Farmacia" o "fármacia " con "farmacia" en la misma categoría → "Ya existe un ítem con ese nombre en esta categoría"; mismo nombre en otra categoría → ok; renombrar excluye el propio id; mover a una categoría que ya tiene ese nombre → "Ya existe un ítem con ese nombre en la categoría de destino"
- [X] T022 [P] [US2] En `mobile/tests/logica/items.test.ts`, pruebas de `usoItem`, `validarEliminarItem` y `aplicarMoverItem`: `usoItem` cuenta solo gastos de `datos.gastos` con ese `itemId` (los eliminados no cuentan); eliminar con 4 gastos → error `"luz" está asociado a 4 gastos.` (singular "1 gasto"); `aplicarMoverItem` cambia el `tipoId` del ítem y de **todos** sus gastos, actualiza `modificado`, no toca presupuestos ni otros gastos, y con 3 gastos de $10,00 `resumenPorTipo` baja 3000 centavos en el origen y sube 3000 en el destino

### Implementation for User Story 2

- [X] T023 [US2] En `mobile/src/logica/validaciones.ts`, agregar las constantes de mensajes de ítem de `contracts/pantallas.md` y `validarItem(form: { id?: string; tipoId: string; nombre: string }, items, modo: "crear" | "editar" | "mover"?)` (o firma equivalente) con la regla: nombre recortado obligatorio, máximo 40 caracteres, `^[A-Za-zÁÉÍÓÚáéíóúÑñÜü0-9 .,\-/]+$`, espacios internos repetidos se conservan, único en el `tipoId` según `normalizarTexto` excluyendo el propio id; el mensaje de repetido distingue "esta categoría" (crear/renombrar) de "la categoría de destino" (cambio de categoría). Agregar `validarEliminarItem(item, datos)` que falla si `usoItem > 0`
- [X] T024 [US2] En `mobile/src/logica/calculos.ts`, agregar `usoItem(datos, itemId): number` y `aplicarMoverItem(datos, itemId, destinoTipoId, ahora): Datos` (data-model "Mover ítem"); y `aplicarEliminarItem(datos, itemId, ahora)` que quita el ítem y registra `{ entidad: "item", id, eliminado: ahora }` en `eliminados`
- [X] T025 [US2] En `mobile/src/datos/contexto.tsx`, agregar a `ValorContexto` y al provider: `crearItem(tipoId, nombre)` (id con `Crypto.randomUUID()`, `modificado` = ahora, nombre recortado), `editarItem(id, { nombre, tipoId })` (renombra y, si cambia `tipoId`, aplica `aplicarMoverItem`) y `eliminarItem(id)` (usa `aplicarEliminarItem`)
- [X] T026 [US2] Crear `mobile/app/items.tsx` (ruta `/items?tipoId=<id>`) según `contracts/pantallas.md` → "Ítems de una categoría": título = nombre de la categoría; lista alfabética (`itemsDeTipo`) con botones **Editar** y **Eliminar**; `SinDatos` con "No hay ítems disponibles" si está vacía; botón **Agregar ítem** con formulario Nombre (máx. 40) y [Guardar] [Cancelar]; **Editar** con Nombre y chips de **Categoría**, mostrando `Sus {N gastos} pasarán a la nueva categoría.` si el ítem tiene gastos y se elige otra categoría; **Eliminar** con `mostrarDialogo`: en uso → "No se puede eliminar" / `"<nombre>" está asociado a {N gastos}.`; si no → "Eliminar ítem" / `¿Eliminar el ítem "<nombre>"?` [Cancelar] [Eliminar]; errores de `validarItem` bajo el campo; si el `tipoId` no existe, `router.back()`
- [X] T027 [US2] En `mobile/app/_layout.tsx`, registrar la ruta `items` con el mismo estilo de encabezado que `catalogo`
- [X] T028 [US2] En `mobile/app/catalogo.tsx`, agregar a cada tipo el botón **"Ítems (N)"** (N = cantidad de ítems del tipo) que navega a `/items?tipoId=<id>`

**Checkpoint**: US1 y US2 funcionan; los cambios de ítems se reflejan en el selector del gasto y en los totales por categoría.

---

## Phase 5: User Story 3 - Crear y eliminar categorías con sus ítems (Priority: P3)

**Goal**: Crear categorías propias con ítems y eliminarlas solo si no tienen gastos ni montos proyectados; reemplaza FR-009 de la spec 001 (sin reasignar ni "eliminar todo").

**Independent Test**: Crear "mascotas" con "comida" y "veterinario" → registrar un gasto → intentar eliminarla (bloqueado) → borrar el gasto → eliminarla (quickstart #18–21).

### Tests for User Story 3 ⚠️

- [X] T029 [P] [US3] En `mobile/tests/logica/validaciones.test.ts`, pruebas de `validarEliminarTipo(tipo, datos)`: predeterminado → "Este tipo de gasto no puede ser eliminado"; con 2 gastos → `"mascotas" tiene 2 gastos y 0 meses de presupuesto asociados. Para eliminarlo, primero cambia o elimina esos gastos y quita sus montos proyectados.` (usar singular con 1: "1 gasto", "1 mes de presupuesto"); sin gastos y con proyectado en marzo → bloqueado por "1 mes de presupuesto"; sin vínculos → ok; gastos eliminados no cuentan
- [X] T030 [P] [US3] En `mobile/tests/logica/calculos.test.ts`, reescribir las pruebas de `aplicarEliminarTipo`: quitar los casos "reasignar" y "eliminar todo"; nuevo caso: elimina el tipo y **todos** sus ítems y registra en `eliminados` el tipo (`entidad: "tipo"`) y cada ítem (`entidad: "item"`); no toca otros tipos, ítems, gastos ni presupuestos

### Implementation for User Story 3

- [X] T031 [US3] En `mobile/src/logica/validaciones.ts`, cambiar `validarEliminarTipo(tipo)` a `validarEliminarTipo(tipo, datos)`: error `ERROR_NO_ELIMINAR` si es predeterminado; error con el texto de `contracts/pantallas.md` (con singular/plural) si `impactoEliminarTipo(datos, tipo.id)` informa gastos > 0 o meses con proyectado > 0 (research R8)
- [X] T032 [US3] En `mobile/src/logica/calculos.ts`, eliminar `OpcionEliminarTipo` y el modo "reasignar"; `aplicarEliminarTipo(datos, tipoId, ahora)` quita el tipo y sus ítems y registra ambos en `eliminados`
- [X] T033 [US3] En `mobile/src/datos/contexto.tsx`, cambiar `eliminarTipo` a `eliminarTipo(id: string)` sin opción y quitar el import de `OpcionEliminarTipo`
- [X] T034 [US3] En `mobile/app/catalogo.tsx`, reescribir el flujo de eliminar según `contracts/pantallas.md` → "Catálogo": predeterminado o con vínculos → "No se puede eliminar" con el error de `validarEliminarTipo`; sin vínculos → "Eliminar tipo" / `¿Eliminar el tipo "<nombre>" y sus {N ítems}?` [Cancelar] [Eliminar] (singular "1 ítem"); borrar los diálogos "Reasignar a…" y "Eliminar todo" y cualquier código que quede sin uso. Confirmar que crear una categoría personalizada sigue funcionando y empieza sin ítems (FR-010)

**Checkpoint**: Las tres historias funcionan de forma independiente.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T035 [P] Revisar con `git diff --stat` que no se modificaron `mobile/src/exportar/`, `mobile/src/logica/reportes.ts` ni las pestañas día/presupuesto/dashboard/reportes (FR-021) y que no hay referencias a `ERROR_TIPO`, `OpcionEliminarTipo` ni "reasignar" en `mobile/`
- [X] T036 [P] Actualizar `specs/README.md` con el estado del producto: feature 003 (ítems por categoría) implementada y la nota de que FR-011 de 003 reemplaza FR-009 de 001
- [ ] T037 Desde `mobile/`, ejecutar `npx expo lint`, `npx tsc --noEmit` y `npm test` y dejarlos en verde; luego recorrer los 26 escenarios de `specs/003-items-catalogo/quickstart.md` y anotar cualquiera que falle
- [X] T038 **Mantenimiento (último paso)**: actualizar `CLAUDE.md` con las decisiones de diseño y convenciones nuevas de esta feature, una línea por decisión, con referencia a la spec (p. ej. `[003] ...`). No incluir entradas por incluir: solo información transversal y relevante para el proyecto que puedan aprovechar futuras features (candidatas: esquema v2 con migración pura `migrarDatos` en carga y restauración; `normalizarTexto` como comparación sin mayúsculas/tildes; ids fijos `tipoId--slug` con marca 2000-01-01 para registros sembrados; invariante `gasto.tipoId === item.tipoId`; eliminar categorías se bloquea si tienen vínculos)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sin dependencias.
- **Foundational (Phase 2)**: depende de Setup; **bloquea** todas las historias.
- **US1 (Phase 3)**: depende solo de Foundational.
- **US2 (Phase 4)**: depende de Foundational. Es independiente de US1 en lógica; para ver los cambios en el formulario de gasto conviene tener US1.
- **US3 (Phase 5)**: depende de Foundational. Toca `catalogo.tsx` y `contexto.tsx`, igual que US2: si se hacen a la vez, coordinar esos dos archivos.
- **Polish (Phase 6)**: depende de las historias que se vayan a entregar.

### Within Phase 2

- T002 → T004, T005, T007 (usan `ItemCatalogo`/`ITEMS_SUGERIDOS`).
- T003 → T005, T010.
- T006 → T007 → T008. T009 → T010 → T011 → T012.

### Within Each User Story

- Pruebas primero (deben fallar) → lógica en `src/logica/` → contexto → UI.
- US1: T016 y T017 → T018 → T019. T020 en paralelo tras Foundational.
- US2: T023, T024 → T025 → T026 → T027, T028.
- US3: T031, T032 → T033 → T034.

### Parallel Opportunities

- Fase 2: T003, T004 en paralelo tras T002; T006 y T009 (pruebas) en paralelo.
- US1: T013, T014, T015 en paralelo; T020 en paralelo con T016–T019.
- US2: T021 y T022 en paralelo (mismo archivo: coordinar si son agentes distintos).
- US3: T029 y T030 en paralelo.
- Polish: T035 y T036 en paralelo.

---

## Parallel Example: User Story 1

```bash
# Pruebas de US1 a la vez:
Task: "Pruebas de buscarItems en mobile/tests/logica/items.test.ts"
Task: "Prueba de rendimiento de buscarItems en mobile/tests/logica/rendimiento.test.ts"
Task: "Pruebas de validarGasto con ítem en mobile/tests/logica/validaciones.test.ts"

# Mientras se hace el selector, otra persona puede tomar:
Task: "Ítems por tipo en mobile/app/confirmar-catalogo.tsx"
```

## Parallel Example: User Story 2

```bash
Task: "Pruebas de validarItem en mobile/tests/logica/items.test.ts"
Task: "Lógica validarItem/validarEliminarItem en mobile/src/logica/validaciones.ts"
Task: "Lógica usoItem/aplicarMoverItem/aplicarEliminarItem en mobile/src/logica/calculos.ts"
```

## Parallel Example: User Story 3

```bash
Task: "Pruebas de validarEliminarTipo en mobile/tests/logica/validaciones.test.ts"
Task: "Pruebas de aplicarEliminarTipo en mobile/tests/logica/calculos.test.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 (línea base) y Phase 2 (esquema v2, migración, respaldo con ítems).
2. Phase 3 (US1): registrar gastos con categoría e ítem usando los ítems sugeridos.
3. **Parar y validar**: quickstart #1–8 y #22–24. Ya entrega valor sin configurar nada.

### Incremental Delivery

1. Setup + Foundational → datos v2 listos y retrocompatibles.
2. + US1 → MVP (gasto con ítem).
3. + US2 → cada hogar adapta sus ítems.
4. + US3 → regla nueva de eliminación de categorías.
5. Polish → verificación completa y `CLAUDE.md`.

### Notes

- [P] = otro archivo y sin dependencias pendientes.
- Hacer commit al terminar cada tarea o grupo lógico.
- No agregar nada que no esté en la spec (filtros por ítem, totales por ítem, íconos de ítem): eso sería una propuesta nueva.

---

## Phase 7: Convergence

- [X] T039 [P] En `mobile/tests/logica/items.test.ts`, pruebas de `tiposSinItemsBuscados(tipos, items, texto)`: "masc" con la categoría "mascotas" sin ítems → `["mascotas"]`; "servicios" (con ítems) → `[]`; texto vacío → `[]`; sin distinguir mayúsculas ni tildes per FR-018 (missing)
- [X] T040 En `mobile/src/logica/calculos.ts`, agregar la función pura `tiposSinItemsBuscados(tipos, items, texto)`, que devuelve las categorías cuyo nombre normalizado contiene el texto y no tienen ítems (usa `normalizarTexto`, `itemsDeTipo`) per FR-018 (missing)
- [X] T041 En `mobile/src/ui/SelectorItem.tsx`, quitar los chips de categorías y de ítems (`FilaChips`, `Chip`, `elegirTipo`, `ordenarTipos`): sin texto, mostrar solo la selección actual "categoría › ítem" y, si la categoría elegida no tiene ítems, `ERROR_SIN_ITEMS`; con texto y sin resultados, mostrar `ERROR_SIN_ITEMS` si `tiposSinItemsBuscados` no está vacío y si no, "Sin resultados"; categoría e ítem cambian siempre juntos; actualizar el comentario del componente per FR-015, FR-016, FR-018, US1/AC2, US1/AC5, US1/AC7 (contradicts)
- [ ] T042 Desde `mobile/`, ejecutar `npx expo lint`, `npx tsc --noEmit` y `npm test` en verde y recorrer los escenarios 2–8 revisados de `quickstart.md` per FR-015 (partial)
