---

description: "Lista de tareas para implementar HomePaymentControl v0"
---

# Tasks: HomePaymentControl v0 — Control de gastos del hogar

**Input**: Documentos de diseño en `/specs/001-control-gastos-hogar/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md),
[data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: El plan pide pruebas unitarias con `jest-expo` **solo para `mobile/src/logica/`**
(dinero, fechas, validaciones, cálculos, reportes, respaldo). Las pantallas se verifican a mano
con [quickstart.md](./quickstart.md) (Principio IV). No hay pruebas de pantallas ni E2E.

**Organization**: Tareas agrupadas por historia de usuario para implementar y probar cada una
por separado.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Puede hacerse en paralelo (archivos distintos, sin dependencias pendientes)
- **[Story]**: Historia a la que pertenece (US1…US6)
- Todas las rutas son relativas a la raíz del repositorio; el código vive en `mobile/`

## Reglas transversales (aplican a TODAS las tareas)

- Todo texto visible, mensaje de error y archivo exportado en **español de Ecuador** (FR-036).
- Montos guardados como **enteros en centavos**; mostrados siempre con `formatearMonto` → `$1.234,56`.
- Nada de red, analítica ni servicios remotos (FR-037, Principio V).
- No agregar dependencias fuera de las listadas en T002 (Principio I). No agregar funciones que
  no estén en la spec (Principio III).
- TypeScript estricto; sin `any`.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Crear el proyecto Expo vacío y listo para ejecutar pruebas.

- [X] T001 Crear el proyecto Expo con TypeScript y Expo Router en `mobile/` (`npx create-expo-app@latest mobile` con la plantilla por defecto), ejecutar `npm run reset-project` o borrar a mano las pantallas/componentes de ejemplo para dejar `mobile/app/` vacío, y crear las carpetas `mobile/src/datos/`, `mobile/src/logica/`, `mobile/src/exportar/`, `mobile/src/ui/`, `mobile/tests/logica/`
- [X] T002 Instalar dependencias en `mobile/package.json`: `npx expo install expo-file-system expo-print expo-sharing expo-document-picker expo-crypto`, `npm install xlsx`, y como desarrollo `npx expo install jest-expo jest @types/jest -- --save-dev`; agregar el script `"test": "jest"` y la clave `"jest": { "preset": "jest-expo", "testMatch": ["<rootDir>/tests/**/*.test.ts"] }`
- [X] T003 [P] Activar `"strict": true` y `"noUncheckedIndexedAccess": true` en `mobile/tsconfig.json`, conservando el alias `@/*` → `./*` de la plantilla
- [X] T004 [P] Configurar `mobile/app.json`: `name` "HomePaymentControl", `slug` "home-payment-control", orientación `portrait`, `android.package` y `ios.bundleIdentifier` `com.homepaymentcontrol.app`, `android.permissions: []` (no pedir permisos extra), y `userInterfaceStyle` "light"

**Checkpoint**: `cd mobile && npx expo start` abre una app en blanco y `npm test` corre (sin pruebas aún).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Modelo de datos, utilidades de dinero/fechas, almacenamiento seguro, contexto global
y navegación con año seleccionado. Todas las historias dependen de esto.

**⚠️ CRITICAL**: Ninguna historia puede empezar hasta completar esta fase.

### Pruebas de la base (escribir primero; deben fallar)

- [X] T005 [P] Pruebas de dinero en `mobile/tests/logica/dinero.test.ts`: `leerMonto("25")` → 2500, `"25,5"` → 2550, `"1.234,56"` → 123456, `"25.50"` → 2550, `"12,345"` → error "El monto debe tener como máximo dos decimales", `"abc"` y `""` → error "Ingresa un monto válido"; `formatearMonto(123456)` → `"$1.234,56"`, `formatearMonto(0)` → `"$0,00"`, `formatearMonto(5)` → `"$0,05"`, `formatearMonto(100000000)` → `"$1.000.000,00"`; suma de 10 + 20 centavos = 30 exactos
- [X] T006 [P] Pruebas de fechas en `mobile/tests/logica/fechas.test.ts`: `hoy()` devuelve `AAAA-MM-DD` local; `esFutura("mañana")` true; `semanaDe("2026-11-18")` → lunes `2026-11-16` a domingo `2026-11-22`; semana que cruza de año (`2026-12-31`) recortada a días del año seleccionado; `mesDe`, `diasDelMes`, `sumarDias`, `formatearFechaCorta("2026-03-05")` → `"05/03/2026"`; nombres de mes en español ("enero"…"diciembre")

### Implementación de la base

- [X] T007 [P] Definir los tipos en `mobile/src/datos/modelo.ts` exactamente como [data-model.md](./data-model.md): `Centavos = number`, `Fecha = string` (`AAAA-MM-DD`), `MarcaTiempo = string` (ISO 8601); `TipoGasto { id; nombre ("Obligatorio, 1–40 caracteres, único sin distinguir mayúsculas ni espacios extremos"); color (hex de paleta fija); descripcion?; orden: number; predeterminado: boolean; modificado }`; `Gasto { id (UUID); fecha; monto (> 0); tipoId; descripcion?; reposicion: boolean; modificado }`; `Partida { nombre (obligatorio); monto (≥ 0) }`; `PresupuestoMensual { id (AAAA-MM); ingresos: Partida[]; proyectados: Record<string, Centavos> (≥ 0); ahorros: Partida[]; inversiones: Partida[]; modificado }`; `RegistroEliminado { entidad: "gasto" | "tipo" | "presupuesto"; id; eliminado: MarcaTiempo }`; `Datos { version: 1; catalogoConfirmado: boolean; tipos; gastos; presupuestos; eliminados }`. Exportar además `PALETA_COLORES` (8–10 hex) y `TIPOS_PREDETERMINADOS` con ids fijos `necesarios`, `no-necesarios`, `pago-deudas`, `servicios-basicos`, `otros`, nombres "necesarios", "no necesarios", "pago de deudas", "servicios básicos", "otros", `orden` 0–4, `predeterminado: true` (FR-004)
- [X] T008 [P] Implementar `mobile/src/logica/dinero.ts` (funciones puras, sin React): `leerMonto(texto): { ok: true; centavos } | { ok: false; error }` aceptando coma o punto decimal y punto de miles, rechazando >2 decimales **sin redondear** (FR-011) usando solo enteros (nunca `parseFloat` × 100); `formatearMonto(centavos)` → `$1.234,56` con formateador propio (no `Intl`); `centavosATexto(centavos)` para precargar inputs (`"25,50"`). Hacer pasar T005
- [X] T009 [P] Implementar `mobile/src/logica/fechas.ts` (puras, sin librerías): `hoy()`, `esFutura(fecha)`, `anioDe`, `mesDe` (`AAAA-MM`), `sumarDias`, `semanaDe(fecha, anio)` lunes–domingo recortada al año, `diasDelMes`, `formatearFechaCorta` (`DD/MM/AAAA`), `formatearFechaLarga` ("miércoles 18 de noviembre de 2026"), `NOMBRES_MES`, `ahoraISO()`. Hacer pasar T006
- [X] T010 Implementar `mobile/src/datos/almacen.ts` con `expo-file-system`: `datosIniciales()` (version 1, `catalogoConfirmado: false`, los 5 `TIPOS_PREDETERMINADOS` con `modificado` = ahora, listas vacías); `cargarDatos()` lee `documentDirectory + "datos.json"` o devuelve `datosIniciales()` si no existe; `guardarDatos(datos)` escribe a `datos.tmp.json` y luego lo mueve sobre `datos.json` (escritura segura, research §2). Depende de T007
- [X] T011 Implementar `mobile/src/datos/contexto.tsx`: `DatosProvider` que llama `cargarDatos()` al montar, mantiene `datos` en estado, `anioSeleccionado` en memoria iniciando **siempre** en el año en curso (FR-002, no se persiste), `cambiarAnio(anio)` que solo acepta ≤ año en curso, y un helper interno `actualizar(fn: (d: Datos) => Datos)` que aplica el cambio, guarda con `guardarDatos` y muestra `Alert` en español si falla. Exponer hook `useDatos()`. Las acciones por historia se agregan en sus fases. Depende de T010
- [X] T012 [P] Crear componentes compartidos en `mobile/src/ui/`: `Monto.tsx` (texto con `formatearMonto`, números tabulares), `SinDatos.tsx` (muestra exactamente "No hay datos disponibles para este periodo", FR-024), `SelectorAnio.tsx` (◀ año ▶; ▶ deshabilitado en el año en curso; mínimo 2000)
- [X] T013 Crear `mobile/app/_layout.tsx`: envuelve la app en `DatosProvider`, muestra un indicador de carga mientras se lee `datos.json`, y declara el `Stack` con las pantallas `(tabs)`, `confirmar-catalogo`, `gasto` (modal) y `catalogo` con títulos en español. Depende de T011
- [X] T014 Crear `mobile/app/(tabs)/_layout.tsx` con pestañas "Día" (`index`), "Presupuesto", "Dashboard", "Reportes", "Ajustes" y el `SelectorAnio` visible en el encabezado de todas las pestañas (FR-001). Crear archivos vacíos con un texto de marcador para `mobile/app/(tabs)/index.tsx`, `presupuesto.tsx`, `dashboard.tsx`, `reportes.tsx`, `ajustes.tsx`. Depende de T012, T013

**Checkpoint**: la app abre con 5 pestañas, muestra el año en curso, permite cambiar a años anteriores y no a futuros; al cerrar y abrir vuelve al año en curso; `npm test` pasa dinero y fechas.

---

## Phase 3: User Story 1 - Registrar y consultar los gastos del día (Priority: P1) 🎯 MVP

**Goal**: Confirmar el catálogo precargado y registrar, editar, eliminar y consultar los gastos
de cualquier día del año seleccionado, con totales por tipo y reposiciones aparte.

**Independent Test**: [quickstart.md § US1](./quickstart.md#us1--gastos-del-día) — con la app
recién instalada, confirmar el catálogo, registrar tres gastos y una reposición hoy, y comprobar
totales y conteos.

### Tests for User Story 1 ⚠️

> Escribir primero; deben fallar antes de implementar.

- [X] T015 [P] [US1] Pruebas de `validarGasto` en `mobile/tests/logica/validaciones.test.ts`: monto `"0"` y `"-50"` → "El monto del gasto debe ser mayor a cero"; `"12,345"` → "El monto debe tener como máximo dos decimales"; fecha de mañana → "La fecha del gasto no puede ser futura"; fecha de otro año → "La fecha debe estar dentro del año seleccionado (AAAA)"; `tipoId` inexistente → "Selecciona un tipo de gasto"; caso válido devuelve `{ ok: true, monto: 2500 }`
- [X] T016 [P] [US1] Pruebas de `resumenDia` y `filtrarGastos` en `mobile/tests/logica/calculos.test.ts`: tres gastos ($25,00 servicios básicos, $12,50 necesarios, $7,25 necesarios) y una reposición ($10,00 otros) → total necesarios 1975, servicios básicos 2500, total del día 4475 (la reposición no suma, FR-013), 3 gastos, 1 reposición con monto 1000 en "otros"; cambiar `tipoId` de un gasto mueve el monto de tipo (US1-6); filtro `{ tipoId: "otros", reposicion: "solo-reposiciones" }` devuelve solo reposiciones de "otros" (US1-7)

### Implementation for User Story 1

- [X] T017 [P] [US1] Implementar en `mobile/src/logica/validaciones.ts` `validarGasto({ montoTexto, fecha, tipoId }, { anioSeleccionado, hoy, tipos })` → `{ ok: true; monto } | { ok: false; errores: { monto?; fecha?; tipo? } }` usando `leerMonto` y `esFutura`, con los mensajes exactos de T015 (FR-003, FR-011). Hacer pasar T015
- [X] T018 [P] [US1] Implementar en `mobile/src/logica/calculos.ts`: `type FiltroReposicion = "todos" | "solo-gastos" | "solo-reposiciones"`; `filtrarGastos(gastos, { desde, hasta, tipoIds?, reposicion })`; `resumenPorTipo(gastos, tipos) → Array<{ tipo; totalGastos; numGastos; numReposiciones; montoReposiciones }>` ordenado por `tipo.orden` (total excluye reposiciones, FR-013); `resumenDia(gastos, tipos, fecha)` que además devuelve totales generales. Hacer pasar T016
- [X] T019 [US1] Agregar acciones a `mobile/src/datos/contexto.tsx`: `confirmarCatalogo()` (pone `catalogoConfirmado: true`); `agregarGasto(g)` (id con `Crypto.randomUUID()` de `expo-crypto`, `modificado` = `ahoraISO()`); `editarGasto(id, cambios)` (actualiza `modificado`); `eliminarGasto(id)` (lo quita de `gastos` y agrega `RegistroEliminado { entidad: "gasto", id, eliminado: ahoraISO() }`, FR-032). Depende de T011
- [X] T020 [US1] Crear `mobile/app/confirmar-catalogo.tsx`: explica que antes de registrar gastos se debe revisar el catálogo, lista los tipos actuales con su color y descripción, y un botón "Confirmar catálogo" que llama `confirmarCatalogo()` y vuelve atrás (FR-005). Dejar un enlace "Personalizar catálogo" hacia `/catalogo` (se completa en US2)
- [X] T021 [US1] Crear `mobile/app/gasto.tsx` (modal crear/editar; parámetros `id?` y `fecha?`): campos Fecha (`AAAA-MM-DD`, por defecto la fecha del día que se estaba viendo; botones ◀/▶ de día y "Hoy"), Monto (teclado decimal, precargado con `centavosATexto` al editar), Tipo (lista de chips con color, ordenada por `orden`), Descripción opcional, interruptor "Es una reposición". Al guardar llama `validarGasto` y muestra cada error bajo su campo sin guardar; si es válido llama `agregarGasto` o `editarGasto` y cierra. Si `catalogoConfirmado` es `false`, redirige a `/confirmar-catalogo` (US1-1). Depende de T017, T019
- [X] T022 [US1] Implementar `mobile/app/(tabs)/index.tsx` (pantalla Día): fecha visible con `formatearFechaLarga`, navegación ◀/▶ de día y "Hoy" limitada al año seleccionado y a ≤ hoy (si el año seleccionado no es el actual, arranca en el 31/12 de ese año); filtros de tipo ("Todos" o un tipo) y de reposición ("Todos" / "Solo gastos" / "Solo reposiciones") (FR-015); bloque de resumen por tipo con `<Monto>` del total, n.º de gastos y n.º/monto de reposiciones (FR-014); lista de registros (monto, tipo con color, descripción, etiqueta "Reposición"); tocar un registro abre `/gasto?id=…`; botón "Eliminar" pide confirmación con `Alert` "¿Eliminar este gasto de $X?" antes de llamar `eliminarGasto` (FR-016); botón "Agregar gasto" que, si el catálogo no está confirmado, muestra "Antes de registrar gastos debes revisar y confirmar el catálogo de tipos de gasto" y lleva a `/confirmar-catalogo`. Depende de T018, T020, T021
- [ ] T023 [US1] Verificar a mano los 9 pasos de [quickstart.md § US1](./quickstart.md#us1--gastos-del-día) en Expo Go y corregir lo que falle

**Checkpoint**: MVP funcional — se registran y consultan gastos del día; `npm test` en verde.

---

## Phase 4: User Story 2 - Personalizar el catálogo de tipos de gasto (Priority: P2)

**Goal**: Crear, editar, reordenar y eliminar tipos personalizados; proteger los 5 predeterminados;
eliminar con reasignación o borrado confirmado.

**Independent Test**: [quickstart.md § US2](./quickstart.md#us2--catálogo) — crear "entretenimiento",
reordenarlo, intentar renombrar/eliminar "necesarios", y eliminar un tipo con datos.

### Tests for User Story 2 ⚠️

- [X] T024 [P] [US2] Pruebas de `validarTipo` en `mobile/tests/logica/validaciones.test.ts`: nombre vacío → "El nombre es obligatorio"; 41 caracteres → "El nombre debe tener como máximo 40 caracteres"; crear "hogar" con "Hogar" existente (y " HOGAR ") → "Ya existe un tipo de gasto con ese nombre"; renombrar un predeterminado → "Este tipo de gasto no puede ser renombrado"; cambiar color/descripción de un predeterminado → válido; `validarEliminarTipo` de un predeterminado → "Este tipo de gasto no puede ser eliminado"
- [X] T025 [P] [US2] Pruebas de `impactoEliminarTipo` y `aplicarEliminarTipo` en `mobile/tests/logica/calculos.test.ts`: tipo "entretenimiento" con 5 gastos y proyectado en 2 presupuestos → `{ numGastos: 5, numMeses: 2 }` y texto "5 gastos y 2 meses de presupuesto afectados"; reasignar a "otros" con proyectado previo $50 + $30 de entretenimiento → "otros" queda $80, total del mes igual; los 5 gastos pasan a `tipoId: "otros"` con `modificado` nuevo; modo eliminar → 5 gastos fuera, 5 `RegistroEliminado` de gasto, proyectados quitados; ambos modos agregan `RegistroEliminado` del tipo

### Implementation for User Story 2

- [X] T026 [P] [US2] Implementar en `mobile/src/logica/validaciones.ts` `validarTipo({ id?, nombre, color, descripcion }, tipos)` y `validarEliminarTipo(tipo)` con los mensajes exactos de T024; la comparación de nombres usa `trim().toLocaleLowerCase("es")` (FR-006, FR-007, FR-008). Hacer pasar T024
- [X] T027 [P] [US2] Implementar en `mobile/src/logica/calculos.ts` las funciones puras `impactoEliminarTipo(datos, tipoId) → { numGastos; numMeses; texto }` y `aplicarEliminarTipo(datos, tipoId, { modo: "reasignar"; destinoId } | { modo: "eliminar" }, ahora) → Datos` según [data-model.md § TipoGasto](./data-model.md#tipogasto) (FR-009). Hacer pasar T025
- [X] T028 [US2] Agregar acciones a `mobile/src/datos/contexto.tsx`: `crearTipo` (id `randomUUID`, `orden` = último + 1, `predeterminado: false`), `editarTipo(id, cambios)` (ignora cambio de nombre si es predeterminado), `moverTipo(id, "arriba" | "abajo")` (intercambia `orden`, actualiza `modificado` de ambos), `eliminarTipo(id, opcion)` que usa `aplicarEliminarTipo`. Depende de T019, T027
- [X] T029 [US2] Crear `mobile/app/catalogo.tsx`: lista de tipos por `orden` con color, nombre, descripción y etiqueta "Predeterminado"; botones ↑/↓ para reordenar; formulario (crear/editar) con nombre (bloqueado y con nota "El nombre de los tipos predeterminados no se puede cambiar" si es predeterminado), selector de color de `PALETA_COLORES` y descripción, mostrando errores de `validarTipo`; botón "Eliminar" que, para predeterminados, muestra el error de `validarEliminarTipo`; para personalizados sin datos pide confirmación simple; con datos muestra `impactoEliminarTipo().texto` y ofrece "Reasignar a…" (elige tipo destino), "Eliminar todo" y "Cancelar" — nada cambia sin confirmar (FR-009, Principio V). Depende de T026, T028
- [X] T030 [US2] Implementar la sección "Catálogo de tipos de gasto" en `mobile/app/(tabs)/ajustes.tsx` con un botón que abre `/catalogo`, y verificar que el enlace "Personalizar catálogo" de `mobile/app/confirmar-catalogo.tsx` abre la misma pantalla
- [ ] T031 [US2] Verificar a mano [quickstart.md § US2](./quickstart.md#us2--catálogo) y confirmar que el tipo nuevo aparece en `mobile/app/gasto.tsx` (y en presupuesto una vez exista US3)

**Checkpoint**: US1 y US2 funcionan de forma independiente.

---

## Phase 5: User Story 3 - Presupuesto mensual y alertas de exceso (Priority: P2)

**Goal**: Crear/editar/eliminar el presupuesto de cada mes, validar contra ingresos, ver proyectado
vs. real y avisos de 80% / superado / sin proyectado.

**Independent Test**: [quickstart.md § US3](./quickstart.md#us3--presupuesto-y-avisos) — presupuesto
de marzo, gastos que lleguen al 80% y superen el 100% de un tipo.

### Tests for User Story 3 ⚠️

- [X] T032 [P] [US3] Pruebas de `validarPresupuesto` en `mobile/tests/logica/validaciones.test.ts`: Sueldo $1.000,00 + proyectados $700,00 + ahorro $200,00 + inversión $100,00 → válido, saldo libre 0 (US3-1); $800 + $150 + $100 → "Los gastos proyectados más ahorros e inversiones no pueden superar los ingresos" (US3-2); sin ingresos > 0 → "Agrega al menos una fuente de ingreso"; partida sin nombre → "El nombre es obligatorio"; monto `"10,555"` en cualquier campo → "El monto debe tener como máximo dos decimales"; mes fuera del año seleccionado → rechazado
- [X] T033 [P] [US3] Pruebas de `proyectadoVsReal` y `avisoTipo` en `mobile/tests/logica/calculos.test.ts`, cubriendo la tabla de avisos de [data-model.md](./data-model.md#valores-derivados-no-se-guardan): proyectado 10000 y real 7999 → ninguno; 8000 → "80% alcanzado"; 10000 → "80% alcanzado"; 10001 → "Presupuesto superado"; proyectado ausente o 0 y real 500 → "Presupuesto superado — sin proyectado"; mes sin presupuesto → `sinPresupuesto: true` y sin avisos; reposiciones no cuentan en el real; diferencia = proyectado − real

### Implementation for User Story 3

- [X] T034 [P] [US3] Implementar en `mobile/src/logica/validaciones.ts` `validarPresupuesto(formulario, anioSeleccionado)` donde el formulario trae montos como texto (ingresos/ahorros/inversiones `{ nombre, montoTexto }[]`, proyectados `{ [tipoId]: montoTexto }`), devuelve `{ ok: true; presupuesto (en centavos); saldoLibre } | { ok: false; errores }` aplicando la regla `Σproyectados + Σahorros + Σinversiones ≤ Σingresos` (FR-017, FR-018, FR-011). Hacer pasar T032
- [X] T035 [P] [US3] Implementar en `mobile/src/logica/calculos.ts`: `type Aviso = "ochenta" | "superado" | "superado-sin-proyectado" | null`; `avisoTipo(proyectado | undefined, real)`; `proyectadoVsReal(datos, mes /* AAAA-MM */) → { sinPresupuesto; filas: Array<{ tipo; proyectado; real; diferencia; aviso }>; totales; saldoLibre }` incluyendo tipos con gasto real aunque no tengan proyectado (FR-019, FR-020, FR-021); `avisosDelMes(datos, mes)` solo con filas con aviso. Hacer pasar T033
- [X] T036 [US3] Agregar acciones a `mobile/src/datos/contexto.tsx`: `guardarPresupuesto(p)` (id `AAAA-MM`, `modificado` = ahora, quita cualquier `RegistroEliminado` de presupuesto con ese id) y `eliminarPresupuesto(id)` (agrega `RegistroEliminado { entidad: "presupuesto" }`). Depende de T019
- [X] T037 [P] [US3] Crear `mobile/src/ui/Aviso.tsx`: tarjeta con color e icono por estado — "ochenta" → "80% alcanzado en {tipo}" (amarillo), "superado" → "Presupuesto superado en {tipo}" (rojo), "superado-sin-proyectado" → "Presupuesto superado en {tipo} — sin proyectado" (rojo)
- [X] T038 [US3] Implementar `mobile/app/(tabs)/presupuesto.tsx`: selector de mes (enero…diciembre del año seleccionado, inicia en el mes actual si es el año en curso); si el mes no tiene presupuesto muestra el gasto real por tipo con la indicación "sin presupuesto" y botón "Crear presupuesto"; formulario con listas editables (agregar/quitar filas) de Fuentes de ingreso, Partidas de ahorro y Partidas de inversión (nombre + monto), y un campo de proyectado por cada tipo del catálogo; muestra en vivo el saldo libre y los errores de `validarPresupuesto` sin guardar si hay error; resumen del mes con tabla Tipo / Proyectado / Real / Diferencia y lista de `<Aviso>` (FR-019, FR-020); botón "Eliminar presupuesto" con confirmación. Depende de T034, T035, T036, T037
- [ ] T039 [US3] Verificar a mano [quickstart.md § US3](./quickstart.md#us3--presupuesto-y-avisos) (pasos 1–5; el aviso en dashboard se verifica en US4)

**Checkpoint**: US1, US2 y US3 funcionan de forma independiente.

---

## Phase 6: User Story 4 - Dashboard de análisis (Priority: P3)

**Goal**: Gráficos de barras y estadísticas del año seleccionado: día/semana/mes, comparativa
entre meses, vista anual con años anteriores, conteos y avisos.

**Independent Test**: [quickstart.md § US4](./quickstart.md#us4--dashboard) — con gastos en enero
y febrero, cada gráfico coincide con la suma manual.

### Tests for User Story 4 ⚠️

- [X] T040 [P] [US4] Pruebas en `mobile/tests/logica/calculos.test.ts`: `rangoPeriodo("dia" | "semana" | "mes", fecha, anio)` devuelve `{ desde, hasta }` correctos (semana lunes–domingo recortada al año); `comparativaMeses(datos, ["2026-01", "2026-02"])` da totales por tipo por mes, diferencia $ (último − primero) y % (`null` si el primero es 0); `comparativaAnual(datos, 2026)` incluye solo años anteriores con datos (p. ej., 2025) y totales por tipo por año; `hayDatos` es `false` para un mes vacío; eliminar un gasto de $50 reduce el total en 5000

### Implementation for User Story 4

- [X] T041 [P] [US4] Implementar en `mobile/src/logica/calculos.ts` `rangoPeriodo`, `comparativaMeses(datos, meses: string[])` (filas por tipo, columna por mes, fila Total, diferencia $ y % para exactamente dos meses), `comparativaAnual(datos, anio)` (año seleccionado vs. años anteriores con gastos, FR-023), y `hayDatos(gastos)`; reutilizar `filtrarGastos` y `resumenPorTipo`. Hacer pasar T040
- [X] T042 [P] [US4] Crear `mobile/src/ui/Barras.tsx`: barras horizontales hechas con `View` (ancho proporcional al mayor valor, color del tipo, etiqueta y `<Monto>`), con soporte para varias series lado a lado (una barra por mes/año, con leyenda) y una tabla de valores exactos debajo; sin librerías de gráficos (research §6)
- [X] T043 [US4] Implementar `mobile/app/(tabs)/dashboard.tsx` con secciones: (1) "Total por tipo" con selector Día / Semana / Mes y navegación del periodo; (2) "Comparar meses" con selección de 2 o más meses del año y diferencias $/%; (3) "Vista anual" por tipo del año seleccionado comparado con años anteriores con datos; (4) "N.º de gastos y reposiciones por tipo" del periodo elegido; (5) "Avisos de presupuesto" del mes actual (o del mes elegido) con `<Aviso>` usando `avisosDelMes`; cada sección muestra `<SinDatos>` cuando no hay registros (FR-022…FR-024). Los cálculos se hacen al renderizar desde `useDatos()` para reflejar cambios al volver (FR-025). Depende de T037, T041, T042
- [ ] T044 [US4] Verificar a mano [quickstart.md § US4](./quickstart.md#us4--dashboard) y el paso 3 de US3 (aviso visible también en el dashboard)

**Checkpoint**: US1–US4 funcionan de forma independiente.

---

## Phase 7: User Story 5 - Reportes filtrables y exportación (Priority: P3)

**Goal**: Filtrar por periodo, tipo y reposición; ver los 3 reportes; exportarlos a PDF y Excel.

**Independent Test**: [quickstart.md § US5](./quickstart.md#us5--reportes) — exportar un mes en
PDF y Excel y verificar que contienen exactamente los registros filtrados.

### Tests for User Story 5 ⚠️

- [X] T045 [P] [US5] Pruebas en `mobile/tests/logica/reportes.test.ts`: con 12 gastos en marzo, `reporteDetalle` da 12 filas ordenadas por fecha con fecha `DD/MM/AAAA`, monto, tipo, descripción y "Sí"/"No" (US5-1); `reporteResumen` da filas Tipo / N.º gastos / Total gastos / N.º reposiciones / Monto reposiciones y fila Total (reposiciones fuera del total); `reporteComparativa` con dos meses incluye "Diferencia $" y "Diferencia %"; periodo vacío → `vacio: true` (US5-2); `encabezado` incluye título, año, periodo ("Marzo 2026", "Semana del 16/11/2026 al 22/11/2026", "Enero a marzo 2026", "Año 2026", día), filtro de tipo ("Todos" o lista) y de reposición ("Todos", "Solo gastos", "Solo reposiciones"); `nombreArchivo("detalle", periodo, "xlsx")` → `HomePaymentControl-detalle-2026-03.xlsx`

### Implementation for User Story 5

- [X] T046 [P] [US5] Implementar `mobile/src/logica/reportes.ts` (puro): `type Periodo = { tipo: "dia"; fecha } | { tipo: "semana"; fecha } | { tipo: "mes"; mes } | { tipo: "rango"; desde: mes; hasta: mes } | { tipo: "anio" }` (FR-026); `type FiltroReporte = { periodo; tipoIds: string[] | "todos"; reposicion: FiltroReposicion }`; `reporteResumen`, `reporteComparativa`, `reporteDetalle` devolviendo `{ encabezado: string[]; columnas: string[]; filas: (string | number)[][]; vacio: boolean }` con montos en centavos en las celdas numéricas, según [contracts/archivos-exportados.md](./contracts/archivos-exportados.md) (FR-027); `nombreArchivo(reporte, periodo, extension)`. Reutilizar `calculos.ts`. Hacer pasar T045
- [X] T047 [P] [US5] Implementar `mobile/src/exportar/pdf.ts`: `exportarPdf(reporte)` arma HTML simple (encabezado, tabla con bordes, montos con `formatearMonto`, `lang="es-EC"`), lo convierte con `Print.printToFileAsync`, lo renombra a `nombreArchivo(...)` en `cacheDirectory` y abre `Sharing.shareAsync` con `mimeType: "application/pdf"`
- [X] T048 [P] [US5] Implementar `mobile/src/exportar/excel.ts`: `exportarExcel(reporte)` crea un libro con SheetJS (`XLSX.utils.aoa_to_sheet`): filas de encabezado, fila de columnas y datos; las celdas de monto como número en dólares (centavos / 100) con formato `"$#,##0.00"` (research §7); hoja "Reporte"; escribe en base64 con `XLSX.write(wb, { type: "base64", bookType: "xlsx" })`, guarda con `FileSystem.writeAsStringAsync(..., { encoding: "base64" })` en `cacheDirectory` y comparte con `mimeType` de xlsx
- [X] T049 [US5] Implementar `mobile/app/(tabs)/reportes.tsx`: selector de reporte (Resumen por tipo y periodo / Comparativa entre meses / Detalle de registros), filtros de periodo (Día, Semana, Mes, Rango de meses, Año — con los controles correspondientes dentro del año seleccionado), tipo (multiselección o "Todos") y reposición; vista previa en tabla con `<Monto>`; botones "Exportar PDF" y "Exportar Excel" que, si `reporte.vacio`, muestran "No hay datos disponibles para este periodo" y no generan archivo (FR-029); errores de exportación con `Alert` en español. Depende de T046, T047, T048
- [ ] T050 [US5] Verificar a mano [quickstart.md § US5](./quickstart.md#us5--reportes), abriendo el PDF y el Excel generados en el teléfono

**Checkpoint**: US1–US5 funcionan de forma independiente.

---

## Phase 8: User Story 6 - Respaldo y restauración de datos (Priority: P3)

**Goal**: Generar un archivo de respaldo y restaurarlo combinando con los datos existentes, sin
duplicados, respetando eliminaciones, con resumen previo y rechazo de archivos inválidos.

**Independent Test**: [quickstart.md § US6](./quickstart.md#us6--respaldo) — respaldar en un
teléfono, restaurar en otro con datos propios, verificar que están ambos sin duplicados.

### Tests for User Story 6 ⚠️

- [X] T051 [P] [US6] Pruebas de `validarRespaldo` en `mobile/tests/logica/respaldo.test.ts`, una por regla de [contracts/formato-respaldo.md](./contracts/formato-respaldo.md): texto no JSON; `app` ≠ "HomePaymentControl"; `tipoArchivo` ≠ "respaldo"; `version` 2 (mensaje adicional "Actualiza la aplicación para restaurar este respaldo"); falta una de las 4 listas; monto no entero o negativo; gasto con monto 0; fecha inválida; gasto con `tipoId` inexistente en archivo y teléfono; presupuesto que supera ingresos; id repetido. Todas devuelven "El archivo seleccionado no es un respaldo válido de HomePaymentControl"; un respaldo generado por `crearRespaldo` es válido
- [X] T052 [P] [US6] Pruebas de `combinar(local, respaldo)` en `mobile/tests/logica/respaldo.test.ts`: datos disjuntos → todos presentes, resumen con nuevos correctos (US6-2); mismo gasto con distinto `modificado` → gana el más reciente (US6-3); gasto eliminado localmente después del respaldo → sigue eliminado y no cuenta como nuevo (US6-4); respaldo con versión posterior a la eliminación → el gasto vuelve y se quita su `RegistroEliminado`; tipo personalizado "Hogar" local vs. "hogar" con otro id en respaldo → un solo tipo y los gastos/proyectados del respaldo re-apuntan al id local; presupuesto del mismo mes en ambos → se conserva completo el más reciente; `catalogoConfirmado` local no cambia; combinar dos veces el mismo respaldo → segunda vez todo "sin cambios" (idempotente, SC-007)

### Implementation for User Story 6

- [X] T053 [US6] Implementar `mobile/src/logica/respaldo.ts` (puro): `crearRespaldo(datos, ahora) → { app: "HomePaymentControl"; tipoArchivo: "respaldo"; version: 1; creado; datos: { tipos; gastos; presupuestos; eliminados } }` (sin `catalogoConfirmado`); `nombreRespaldo(fecha)` → `HomePaymentControl-respaldo-AAAA-MM-DD.json`; `validarRespaldo(texto, tiposLocales) → { ok: true; respaldo } | { ok: false; mensaje }` (FR-034); `combinar(local, respaldo) → { resultado: Datos; resumen: { nuevos; actualizados; sinCambios } }` siguiendo los pasos 1–6 de [data-model.md § Combinación de respaldos](./data-model.md#combinación-de-respaldos) (FR-031, FR-032). Hacer pasar T051 y T052
- [X] T054 [US6] Agregar a `mobile/src/datos/almacen.ts`: `compartirRespaldo(datos)` (escribe `crearRespaldo` en `cacheDirectory/nombreRespaldo(hoy())` y abre `Sharing.shareAsync` con `mimeType: "application/json"`, FR-030) y `elegirArchivoRespaldo()` (usa `DocumentPicker.getDocumentAsync({ type: "*/*", copyToCacheDirectory: true })` y devuelve el texto leído o `null` si se cancela). Depende de T053
- [X] T055 [US6] Agregar la acción `reemplazarDatos(resultado)` a `mobile/src/datos/contexto.tsx`, que conserva el `catalogoConfirmado` local y guarda con escritura segura. Depende de T019
- [X] T056 [US6] Implementar la sección "Respaldo" en `mobile/app/(tabs)/ajustes.tsx`: botón "Generar respaldo" (llama `compartirRespaldo`, explica que el usuario elige dónde guardarlo); botón "Restaurar respaldo" que elige el archivo, valida con `validarRespaldo` (si falla, `Alert` con el mensaje y no toca nada), calcula `combinar` y muestra "Se agregarán N registros nuevos, se actualizarán N y N quedan sin cambios. ¿Restaurar?" con "Cancelar" / "Restaurar"; solo al confirmar llama `reemplazarDatos(resultado)` (FR-033, Principio V); texto informativo de que el respaldo no tiene contraseña y los datos no salen del teléfono salvo que el usuario comparta el archivo. Depende de T030, T054, T055
- [ ] T057 [US6] Verificar a mano [quickstart.md § US6](./quickstart.md#us6--respaldo) con dos teléfonos (o desinstalando y reinstalando en uno)

**Checkpoint**: todas las historias funcionan de forma independiente.

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Comprobaciones que tocan varias historias.

- [X] T058 [P] Prueba de exactitud SC-003 en `mobile/tests/logica/exactitud.test.ts`: generar 50 gastos y 5 reposiciones con montos conocidos repartidos en varios días, semanas y meses, y verificar que `resumenDia`, `resumenPorTipo` por semana/mes, `comparativaMeses`, `reporteResumen` y `reporteDetalle` coinciden al centavo con la suma manual (sin reposiciones en totales)
- [X] T059 [P] Prueba de rendimiento en `mobile/tests/logica/rendimiento.test.ts`: con 5.000 gastos generados, `resumenPorTipo` del año, `comparativaMeses` de 12 meses y `combinar` de dos conjuntos de 5.000 terminan en < 100 ms cada uno (plan § Performance Goals)
- [X] T060 Revisar todas las pantallas en `mobile/app/` y componentes en `mobile/src/ui/`: textos en español de Ecuador, montos solo vía `formatearMonto`/`<Monto>`, sin textos en inglés de la plantilla, y que eliminar gasto, eliminar tipo, eliminar presupuesto y restaurar piden confirmación (Principio V)
- [X] T061 Confirmar que `mobile/package.json` solo tiene las dependencias de T002 más las de la plantilla Expo, y que no hay llamadas `fetch`, analítica ni secretos en `mobile/` (buscar `fetch(`, `http`, `analytics`) (Principio I y V, FR-037)
- [X] T062 Ejecutar `cd mobile && npx tsc --noEmit && npm test` y dejar ambos sin errores
- [ ] T063 Recorrer [quickstart.md](./quickstart.md) completo desde una instalación limpia y medir SC-001 (registrar gasto < 30 s) y SC-002 (primer gasto < 3 min); generar un APK de prueba con `npx eas build -p android --profile preview` (o `npx expo run:android`) e instalarlo

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sin dependencias.
- **Foundational (Phase 2)**: depende de Setup; BLOQUEA todas las historias.
- **US1 (Phase 3)**: depende de Foundational. Es el MVP.
- **US2, US3 (Phases 4–5)**: dependen de Foundational y de las acciones de contexto de US1 (T019,
  que agrega el patrón de acciones y `eliminarGasto` usado por la eliminación de tipos). Entre sí
  son independientes.
- **US4 (Phase 6)**: depende de Foundational y US1 (datos); usa `<Aviso>` y `avisosDelMes` de US3
  (T035, T037) para su sección de avisos.
- **US5 (Phase 7)**: depende de Foundational y US1 (`filtrarGastos`, `resumenPorTipo`); usa
  `comparativaMeses` de US4 (T041) para el reporte comparativo.
- **US6 (Phase 8)**: depende de Foundational y US1; la sección de Ajustes se monta sobre T030 (US2).
- **Polish (Phase 9)**: depende de todas las historias.

### User Story Dependencies

```text
Setup → Foundational → US1 ─┬─> US2 ──────────────┐
                            ├─> US3 ──> US4 ──> US5│
                            └─> US6 (Ajustes tras US2)
                                                   └─> Polish
```

### Within Each User Story

- Pruebas primero (deben fallar) → lógica pura en `src/logica/` → acciones del contexto →
  componentes `src/ui/` → pantallas en `app/` → verificación manual con quickstart.
- Varias tareas escriben en el mismo archivo (`validaciones.ts`, `calculos.ts`, `contexto.tsx`,
  `ajustes.tsx`, `calculos.test.ts`, `validaciones.test.ts`): solo son [P] respecto de tareas de
  **otros** archivos; dos tareas sobre el mismo archivo se hacen en orden.

### Parallel Opportunities

- Setup: T003 y T004.
- Foundational: T005, T006, T007, T008, T009, T012 (luego T010 → T011 → T013 → T014).
- US1: T015 ∥ T016, luego T017 ∥ T018.
- US2: T024 ∥ T025, luego T026 ∥ T027.
- US3: T032 ∥ T033, luego T034 ∥ T035 ∥ T037.
- US4: T040, luego T041 ∥ T042.
- US5: T045, luego T046 ∥ T047 ∥ T048.
- US6: T051 ∥ T052.
- Polish: T058 ∥ T059.
- Tras US1, US2 y US3 pueden avanzar en paralelo; US6 también (salvo T056).

---

## Parallel Example: User Story 1

```bash
# Pruebas de US1 en paralelo (archivos distintos):
Task: "Pruebas de validarGasto en mobile/tests/logica/validaciones.test.ts"
Task: "Pruebas de resumenDia y filtrarGastos en mobile/tests/logica/calculos.test.ts"

# Lógica de US1 en paralelo:
Task: "Implementar validarGasto en mobile/src/logica/validaciones.ts"
Task: "Implementar filtrarGastos/resumenPorTipo/resumenDia en mobile/src/logica/calculos.ts"
```

## Parallel Example: User Story 5

```bash
Task: "Implementar mobile/src/logica/reportes.ts"
Task: "Implementar exportarPdf en mobile/src/exportar/pdf.ts"
Task: "Implementar exportarExcel en mobile/src/exportar/excel.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1: Setup.
2. Phase 2: Foundational (CRÍTICO).
3. Phase 3: US1.
4. **PARAR Y VALIDAR**: quickstart § US1 en Expo Go + `npm test`.
5. Mostrar la app en un teléfono real escaneando el QR.

### Incremental Delivery

1. Setup + Foundational → base lista.
2. US1 → validar → demo (MVP: registrar gastos del día).
3. US2 (catálogo) y US3 (presupuesto y avisos) → validar → demo.
4. US4 (dashboard) → validar → demo.
5. US5 (reportes PDF/Excel) → validar → demo.
6. US6 (respaldo) → validar con dos teléfonos → demo.
7. Polish → APK de prueba.

### Parallel Team Strategy

1. Todo el equipo: Setup + Foundational + US1.
2. Luego: Persona A → US2 y después US6; Persona B → US3 → US4 → US5.

---

## Notes

- [P] = archivos distintos, sin dependencias pendientes.
- [Story] enlaza cada tarea con su historia para trazabilidad.
- Verificar que las pruebas fallan antes de implementar.
- Ideas que no estén en la spec se anotan como propuestas para una spec futura, no como tareas
  (Principio III).
