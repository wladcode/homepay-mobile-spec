# Feature Specification: Ítems por categoría del catálogo

**Feature Branch**: `003-items-catalogo`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Mejorar la funcionalidad de configuración y uso de catálogos: el usuario puede configurar ítems para cada categoría del catálogo (agregar, editar, eliminar) y seleccionar categoría e ítem al ingresar un nuevo gasto." (borrador en `tmp/iteacion_spec_servilleta/prompt_spec_catalogo.md`)

## Clarifications

### Session 2026-12-01

- Q: ¿Qué pasa al eliminar una categoría personalizada con gastos? → A: Se **bloquea** y se muestra un mensaje que lo explica. Esto **reemplaza FR-009 de la spec 001** (reasignar o eliminar los gastos).
- Q: ¿Y si la categoría no tiene gastos, pero sí montos proyectados en algún presupuesto? → A: También se bloquea; el usuario primero debe quitar esos montos del presupuesto.
- Q: Los gastos existentes no tienen ítem y las categorías arrancan vacías. ¿Cómo se evita que nadie pueda registrar gastos tras la actualización? → A: Las categorías predeterminadas traen ítems sugeridos y editables. Los gastos existentes quedan "sin ítem", y el ítem se exige al crear un gasto nuevo o al editar uno antiguo.
- Q: ¿Dónde más aparece el ítem? → A: En ningún otro lugar. Presupuesto, lista del día, dashboard, reportes y exportes siguen trabajando solo por categoría.
- Q: ¿Qué caracteres se permiten en el nombre de un ítem? → A: Letras (con tildes, ñ y ü), números, espacios y los signos `. , - /`.
- Q: ¿Cómo se eligen la categoría y el ítem en el gasto? → A: Con un buscador combinado: al escribir "luz" aparece "servicios básicos › luz" y al elegirlo se fijan ambos. ~~También se puede navegar categoría → ítems.~~ (Retirado en la revisión del selector: solo buscador.)
- Q: ¿Qué se puede editar de un ítem? → A: El nombre y la categoría. Los gastos del ítem se mueven con él.
- Q: ¿Qué ítems sugeridos se precargan? → A: La lista de FR-003.

### Session 2026-12-01 (revisión del selector)

- Q: En "Nuevo gasto" conviven el buscador y los botones de categorías e ítems, y la pantalla se llena de información innecesaria. ¿Cómo queda el selector? → A: **Solo buscador.** Se quitan los botones (chips) de categorías e ítems. Para ver todos los ítems de una categoría basta con escribir su nombre. Debajo del campo solo se muestra la selección actual. Esto **reemplaza FR-015** (navegar categoría → ítems) y ajusta FR-016 y FR-018.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Registrar un gasto con categoría e ítem (Priority: P1)

Al registrar o editar un gasto, el usuario elige la categoría y el ítem que mejor lo describen (por ejemplo, "servicios básicos › luz"). Escribe parte del nombre del ítem o de la categoría para encontrarlo rápido; al escribir el nombre de una categoría aparecen todos sus ítems en orden alfabético. No puede guardar el gasto sin una categoría y un ítem válidos.

**Why this priority**: Es la razón de ser de la funcionalidad: dar más detalle a cada gasto. Como las categorías predeterminadas ya traen ítems sugeridos, funciona desde el primer día sin configurar nada.

**Independent Test**: En una instalación nueva, confirmar el catálogo, registrar un gasto buscando "luz", verificar que quedó como "servicios básicos › luz" e intentar guardar otro gasto sin ítem.

**Acceptance Scenarios**:

1. **Given** el catálogo con los ítems sugeridos, **When** el usuario escribe "luz" en el selector del gasto, **Then** aparece la opción "servicios básicos › luz" y, al elegirla, quedan seleccionados la categoría "servicios básicos" y el ítem "luz".
2. **Given** el formulario de gasto, **When** el usuario escribe "servicios" en el selector, **Then** se listan solo los ítems de "servicios básicos" en orden alfabético: agua, internet, luz, teléfono; y no se muestran botones de categorías ni de ítems.
3. **Given** el formulario de gasto con categoría elegida y sin ítem, **When** el usuario intenta guardar, **Then** el sistema muestra un error que pide elegir un ítem y no guarda el gasto.
4. **Given** el formulario de gasto sin categoría, **When** el usuario intenta guardar, **Then** el sistema muestra un error que pide elegir categoría e ítem y no guarda el gasto.
5. **Given** una categoría personalizada "mascotas" sin ítems, **When** el usuario la busca en el formulario de gasto (o edita un gasto antiguo de esa categoría), **Then** se muestra el mensaje "No hay ítems disponibles para esta categoría" y no se puede guardar el gasto.
6. **Given** un gasto registrado antes de esta versión (sin ítem), **When** el usuario lo edita, **Then** debe elegir un ítem antes de poder guardarlo.
7. **Given** un gasto con "servicios básicos › luz", **When** el usuario busca y elige "necesarios › salud", **Then** quedan fijados la categoría "necesarios" y el ítem "salud" a la vez.
8. **Given** el usuario abrió el formulario y eligió "otros › varios", **When** antes de guardar ese ítem se elimina (por ejemplo, desde un respaldo restaurado), **Then** al intentar guardar el sistema indica que la categoría o el ítem ya no existen en el catálogo y no guarda el gasto.

---

### User Story 2 - Gestionar los ítems de una categoría (Priority: P2)

En la pantalla de configuración del catálogo, el usuario ve todas las categorías (las cinco predeterminadas y las personalizadas). Al abrir una categoría ve sus ítems en orden alfabético y puede agregar, renombrar, mover a otra categoría o eliminar ítems.

**Why this priority**: Permite adaptar el catálogo a cada hogar. Sin esta historia, el usuario solo tendría los ítems sugeridos.

**Independent Test**: Abrir "necesarios", agregar "farmacia", intentar agregar "Farmacia", renombrar "farmacia" a "medicinas", moverla a "otros" y eliminar un ítem sin gastos; verificar mensajes y listas tras cada paso.

**Acceptance Scenarios**:

1. **Given** la pantalla de configuración, **When** el usuario la abre, **Then** ve las categorías necesarios, no necesarios, pago de deudas, servicios básicos y otros, además de sus categorías personalizadas.
2. **Given** la categoría "necesarios", **When** el usuario la abre, **Then** ve sus ítems en orden alfabético: alimentación, educación, salud, transporte, vivienda.
3. **Given** una categoría personalizada recién creada, **When** el usuario la abre, **Then** ve el mensaje "No hay ítems disponibles" y el botón para agregar ítems.
4. **Given** la categoría "necesarios", **When** el usuario agrega el ítem "farmacia", **Then** "farmacia" aparece de inmediato en la lista en su posición alfabética.
5. **Given** "necesarios" con el ítem "farmacia", **When** el usuario intenta agregar "Farmacia" o "fármacia", **Then** el sistema indica que ya existe un ítem con ese nombre en la categoría y no lo agrega.
6. **Given** la categoría "otros", **When** el usuario intenta agregar un ítem vacío, solo con espacios o con caracteres no permitidos (p. ej., "luz*"), **Then** el sistema muestra un error que explica la regla y no lo agrega.
7. **Given** el ítem "farmacia", **When** el usuario lo renombra a "medicinas", **Then** la lista muestra "medicinas" en su posición alfabética y los gastos que tenían "farmacia" muestran "medicinas" en su formulario.
8. **Given** el ítem "comida fuera" de "no necesarios" con 3 gastos de $10,00, **When** el usuario lo mueve a la categoría "necesarios", **Then** el ítem aparece en "necesarios", los 3 gastos pasan a "necesarios" y los totales de ambas categorías se ajustan en $30,00 en todas las vistas.
9. **Given** "otros" ya tiene un ítem "varios", **When** el usuario intenta mover a "otros" un ítem "varios" de otra categoría, **Then** el sistema indica que ya existe un ítem con ese nombre en la categoría de destino y no lo mueve.
10. **Given** un ítem sin gastos, **When** el usuario pide eliminarlo, **Then** el sistema pide confirmación y, solo si el usuario confirma, el ítem desaparece de la lista.
11. **Given** el ítem "luz" con 4 gastos, **When** el usuario pide eliminarlo, **Then** el sistema indica que no se puede eliminar porque está asociado a 4 gastos, y nada cambia.

---

### User Story 3 - Crear y eliminar categorías con sus ítems (Priority: P3)

El usuario puede crear categorías propias (como ya lo permitía la spec 001), cargarles ítems y eliminarlas cuando ya no las usa. Al eliminar una categoría se eliminan también sus ítems, pero solo si la categoría no tiene gastos ni montos proyectados en ningún presupuesto.

**Why this priority**: Completa la personalización, pero la mayoría de hogares se arregla con las categorías predeterminadas y sus ítems.

**Independent Test**: Crear la categoría "mascotas" con los ítems "comida" y "veterinario", registrar un gasto en ella, intentar eliminarla, borrar el gasto y eliminarla.

**Acceptance Scenarios**:

1. **Given** la pantalla de configuración, **When** el usuario crea la categoría "mascotas" y le agrega los ítems "veterinario" y "comida", **Then** "mascotas" aparece en la lista de categorías y, al abrirla, muestra "comida" y "veterinario".
2. **Given** "mascotas" con 2 gastos, **When** el usuario intenta eliminarla, **Then** el sistema indica que no se puede eliminar porque tiene 2 gastos asociados, y nada cambia.
3. **Given** "mascotas" sin gastos, pero con un monto proyectado en el presupuesto de marzo, **When** el usuario intenta eliminarla, **Then** el sistema indica que no se puede eliminar porque tiene montos proyectados en 1 mes de presupuesto, y nada cambia.
4. **Given** "mascotas" sin gastos ni montos proyectados y con 2 ítems, **When** el usuario pide eliminarla, **Then** el sistema pide confirmar indicando que también se eliminarán sus 2 ítems; si confirma, la categoría y sus ítems desaparecen; si cancela, nada cambia.
5. **Given** la categoría predeterminada "necesarios", **When** el usuario intenta eliminarla, **Then** el sistema muestra que este tipo de gasto no puede ser eliminado (igual que en la spec 001).

---

### Edge Cases

- **Gastos antiguos sin ítem**: se conservan tal cual y siguen contando en totales, presupuesto, dashboard y reportes por categoría. El ítem solo se exige al editarlos.
- **Gastos eliminados**: un gasto ya eliminado no cuenta como asociado; no impide eliminar su ítem ni su categoría.
- **Categoría sin ítems**: no se puede usar para registrar gastos (se muestra "No hay ítems disponibles para esta categoría") hasta que tenga al menos un ítem.
- **Último ítem de una categoría**: se puede eliminar si no tiene gastos. La categoría queda vacía y aplica el caso anterior.
- **Duplicados**: dentro de una misma categoría se comparan sin distinguir mayúsculas ni tildes y sin espacios al inicio ni al final ("Luz", "luz " y "lúz" son el mismo nombre). En categorías distintas sí se puede repetir el nombre (p. ej., "otros › luz" y "servicios básicos › luz").
- **Búsqueda**: tampoco distingue mayúsculas ni tildes ("telefono" encuentra "teléfono"). Si nada coincide, se muestra "Sin resultados".
- **Mover un ítem con gastos en un mes con presupuesto**: los gastos pasan a la nueva categoría y los avisos de 80%/100% se recalculan para ambas categorías.
- **Ítems de categorías predeterminadas**: los ítems sugeridos se pueden renombrar, mover y eliminar como cualquier otro. Las categorías predeterminadas siguen sin poder eliminarse ni renombrarse.
- **Restaurar o combinar un respaldo**: los ítems con el mismo nombre dentro de la misma categoría se tratan como uno solo. Un ítem eliminado en el dispositivo no reaparece, salvo que el respaldo traiga una versión modificada después de esa eliminación (misma regla que FR-032 de la spec 001).
- **Respaldo de una versión anterior**: sus gastos entran como "sin ítem". Sus categorías predeterminadas reciben los ítems sugeridos si aún no los tienen.

## Requirements *(mandatory)*

### Functional Requirements

**Configuración de ítems**

- **FR-001**: La pantalla de configuración del catálogo DEBE listar todas las categorías: las predeterminadas (necesarios, no necesarios, pago de deudas, servicios básicos, otros) y las personalizadas.
- **FR-002**: Al abrir una categoría, el sistema DEBE mostrar sus ítems en orden alfabético (sin distinguir mayúsculas ni tildes). Si no tiene ítems, DEBE mostrar el mensaje "No hay ítems disponibles" y un botón para agregar ítems.
- **FR-003**: Las categorías predeterminadas DEBEN incluir precargados estos ítems sugeridos, que el usuario puede editar o eliminar:
  - necesarios: alimentación, educación, salud, transporte, vivienda
  - no necesarios: comida fuera, entretenimiento, ropa, suscripciones
  - pago de deudas: préstamo, tarjeta de crédito
  - servicios básicos: agua, internet, luz, teléfono
  - otros: varios
- **FR-004**: El usuario DEBE poder agregar un ítem a una categoría escribiendo su nombre. La lista DEBE actualizarse de inmediato al guardar.
- **FR-005**: El nombre de un ítem DEBE ser obligatorio (no vacío ni solo espacios), tener como máximo 40 caracteres y contener solo letras (incluidas tildes, ñ y ü), números, espacios y los signos `. , - /`. Si no cumple, el sistema DEBE explicar la regla incumplida y no guardar.
- **FR-006**: El sistema DEBE impedir dos ítems con el mismo nombre dentro de una categoría, comparando sin distinguir mayúsculas ni tildes y sin espacios al inicio ni al final, y DEBE indicarlo con un mensaje.
- **FR-007**: El usuario DEBE poder renombrar un ítem con las mismas validaciones de FR-005 y FR-006. Los gastos asociados DEBEN mostrar el nombre nuevo.
- **FR-008**: El usuario DEBE poder mover un ítem a otra categoría. Sus gastos asociados DEBEN pasar con él a la categoría de destino, y totales, presupuesto, avisos, dashboard y reportes DEBEN reflejarlo de inmediato. Si la categoría de destino ya tiene un ítem con ese nombre, el sistema DEBE impedirlo con un mensaje.
- **FR-009**: Al eliminar un ítem, el sistema DEBE pedir confirmación. Si algún gasto vigente usa el ítem, el sistema DEBE impedir la eliminación indicando cuántos gastos lo usan.

**Categorías**

- **FR-010**: El usuario DEBE poder crear categorías personalizadas (como en la spec 001, FR-006). Una categoría nueva empieza sin ítems.
- **FR-011**: Al eliminar una categoría personalizada, el sistema DEBE impedir la eliminación si tiene gastos vigentes o montos proyectados en algún presupuesto mensual, e indicar cuántos gastos y meses de presupuesto la usan. Este requisito **reemplaza FR-009 de la spec 001**: ya no se ofrece reasignar ni eliminar los gastos asociados.
- **FR-012**: Si la categoría personalizada no tiene vínculos, el sistema DEBE pedir confirmación, indicando cuántos ítems se eliminarán con ella. Si el usuario confirma, DEBE eliminar la categoría y todos sus ítems; si cancela, nada cambia.
- **FR-013**: Las categorías predeterminadas DEBEN seguir sin poder eliminarse ni renombrarse (spec 001, FR-008).

**Registro de gastos**

- **FR-014**: El formulario de gasto (alta y edición) DEBE pedir categoría e ítem en un único selector con búsqueda. Al escribir, DEBE mostrar las coincidencias de categorías e ítems como "categoría › ítem", sin distinguir mayúsculas ni tildes. Al elegir un ítem, DEBEN quedar fijados la categoría y el ítem.
- **FR-015** *(revisado)*: El selector DEBE ser solo el buscador: NO DEBE mostrar botones (chips) de categorías ni de ítems. Si el texto coincide con el nombre de una categoría, DEBEN listarse todos sus ítems, en orden alfabético. Debajo del campo, cuando no se está buscando, solo DEBE mostrarse la selección actual "categoría › ítem".
- **FR-016** *(revisado)*: Categoría e ítem DEBEN cambiar siempre juntos al elegir un resultado de la búsqueda; no DEBE haber forma de cambiar solo la categoría y conservar un ítem de otra.
- **FR-017**: El sistema NO DEBE guardar un gasto sin categoría y sin ítem, y DEBE mostrar un mensaje de error que indique qué falta.
- **FR-018** *(revisado)*: Si la búsqueda coincide solo con categorías sin ítems, o el gasto abierto tiene una categoría sin ítems, el sistema DEBE mostrar "No hay ítems disponibles para esta categoría" y no permitir guardar el gasto.
- **FR-019**: Al guardar, el sistema DEBE comprobar que la categoría y el ítem siguen existiendo en el catálogo y que el ítem pertenece a esa categoría. Si no, DEBE mostrar un error y no guardar.
- **FR-020**: Los gastos registrados antes de esta funcionalidad DEBEN conservarse "sin ítem" y seguir contando en todas las vistas. Al editarlos, el ítem DEBE ser obligatorio (FR-017).

**Alcance y datos**

- **FR-021**: El ítem DEBE usarse solo en la configuración del catálogo y en el formulario de gasto. Presupuesto, lista del día, filtros, dashboard, avisos, reportes y exportes PDF/Excel DEBEN seguir trabajando solo por categoría, sin cambios.
- **FR-022**: Los ítems DEBEN guardarse en el dispositivo y viajar en el respaldo junto con el resto de datos. Al restaurar o combinar respaldos se aplican las reglas de la spec 001 (FR-032): los ítems con el mismo nombre dentro de la misma categoría se tratan como uno solo, y los ítems eliminados no reaparecen salvo que el respaldo traiga una modificación posterior a la eliminación.

### Key Entities

- **Categoría (tipo de gasto)**: la misma entidad de la spec 001 (nombre, color/ícono, descripción, orden, si es predeterminada). Ahora agrupa ítems.
- **Ítem**: subdivisión de una categoría (p. ej., "luz" dentro de "servicios básicos"). Atributos: nombre (único dentro de su categoría), categoría a la que pertenece y fecha de última modificación. Se elimina con marca de fecha, igual que los demás registros.
- **Gasto**: el de la spec 001, que además guarda el ítem elegido. Los gastos anteriores a esta funcionalidad pueden no tener ítem. La categoría del gasto siempre coincide con la de su ítem.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: En una instalación nueva, el usuario registra un gasto con categoría e ítem (p. ej., "servicios básicos › luz") sin configurar nada antes, en menos de 30 segundos.
- **SC-002**: Escribir 3 letras de un ítem (p. ej., "tel") basta para que aparezca en el selector y se pueda elegir con un toque.
- **SC-003**: En el 100% de los intentos de guardar un gasto sin categoría, sin ítem o con una categoría sin ítems, el gasto no se guarda y el usuario ve un mensaje que dice qué falta.
- **SC-004**: Al agregar, renombrar, mover o eliminar un ítem, la lista de la categoría muestra el cambio de inmediato y siempre en orden alfabético.
- **SC-005**: En el 100% de los intentos, no se pueden crear dos ítems con el mismo nombre (sin distinguir mayúsculas ni tildes) en una categoría, ni eliminar un ítem o una categoría que tenga gastos o montos proyectados.
- **SC-006**: Tras actualizar la app, todos los gastos y presupuestos anteriores siguen apareciendo con los mismos totales por categoría en el día, el presupuesto, el dashboard y los reportes.
- **SC-007**: Ninguna eliminación de ítem o categoría ocurre sin que el usuario la confirme antes.

## Assumptions

- Los cinco tipos predeterminados y las reglas del catálogo de la spec 001 se mantienen, salvo FR-009, que queda reemplazado por FR-011 de esta spec.
- La creación, edición de color/descripción/orden y renombrado de categorías personalizadas ya existe (spec 001). Esta spec solo agrega los ítems y cambia la regla de eliminación.
- La confirmación inicial del catálogo de la spec 001 se mantiene. Los ítems sugeridos ya vienen cargados cuando el usuario lo revisa.
- Los ítems sugeridos de FR-003 también se agregan en instalaciones existentes. Si un usuario ya tiene datos, sus categorías predeterminadas los reciben al actualizar.
- El ítem no afecta montos ni cálculos: es una etiqueta descriptiva del gasto dentro de su categoría.
- No hay límite de ítems por categoría distinto del razonable para una lista en el teléfono.
- Mover un ítem cambia la categoría de sus gastos, pero no modifica montos proyectados de ningún presupuesto.
