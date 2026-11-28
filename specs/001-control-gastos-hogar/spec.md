# Feature Specification: HomePaymentControl v0 — Control de gastos del hogar

**Feature Branch**: `001-control-gastos-hogar`

**Created**: 2026-11-18

**Status**: Draft

**Input**: User description: "@tmp/spec_control_gastos.md — Especificación de HomePaymentControl v0: aplicación para que personas y familias en Ecuador registren, clasifiquen y analicen sus gastos domésticos, con presupuesto mensual, dashboard, reportes exportables y respaldo de datos."

## Clarifications

### Session 2026-11-18

- Q: ¿Cómo afectan las reposiciones (reembolsos) a los totales? → A: Son registros informativos: **no alteran** los totales de gastos. Se muestran con su propio conteo y monto.
- Q: ¿El catálogo viene con los 5 tipos predeterminados? → A: Sí, vienen precargados. Al primer uso el usuario debe revisar y confirmar el catálogo; hasta entonces no puede registrar gastos.
- Q: ¿Catálogo plano o jerárquico? ¿Qué significa "mover"? → A: Lista plana. "Mover" significa cambiar el tipo de un gasto ya registrado (p. ej., de "necesarios" a "no necesarios") editándolo.
- Q: ¿Qué se puede editar de un tipo predeterminado? → A: Color/ícono, descripción y orden. El nombre queda bloqueado.
- Q: ¿Qué incluye la validación del presupuesto? → A: Gastos proyectados + ahorros + inversiones ≤ ingresos.
- Q: ¿Alertas de exceso de gasto en v0? → A: Sí, como avisos dentro de la app al alcanzar el 80% y al superar el 100% del proyectado de un tipo. Sin notificaciones del sistema.
- Q: ¿Cómo funciona el año seleccionado? → A: El usuario elige el año y puede cambiarlo (incluye años anteriores, editables). Solo se registran gastos/presupuestos de ese año y nunca con fecha futura. Comparativas mensuales dentro del año; la vista anual compara con años anteriores.
- Q: ¿Restaurar un respaldo reemplaza o combina? → A: **Combina** con los datos existentes.
- Q: ¿Qué pasa al eliminar un tipo personalizado con gastos/presupuesto asociados? → A: Se ofrece **reasignar** gastos y partidas proyectadas a otro tipo, o eliminarlos tras confirmación.
- Q: ¿Plataforma? → A: Solo móvil en v0 (se descartó la versión web; ver aclaración posterior).
- Q: Si un registro se eliminó en el dispositivo y un respaldo antiguo aún lo contiene, ¿qué pasa al restaurar? → A: La eliminación cuenta como una modificación: si se eliminó después de la última modificación del registro en el respaldo, sigue eliminado; si el respaldo trae una versión más reciente, el registro vuelve.
- Q: En un mes con presupuesto, ¿qué se muestra si hay gastos en un tipo sin monto proyectado (o con $0,00)? → A: Aviso de "presupuesto superado" para ese tipo, con la indicación "sin proyectado", desde el primer gasto.
- Q: ¿Un monto con más de dos decimales se rechaza o se redondea? → A: Se rechaza con el mensaje "El monto debe tener como máximo dos decimales" y no se guarda (aplica a todos los montos).
- Q: ¿Cómo evitar que el usuario pierda datos guardados en el navegador (versión web)? → A: No aplica: v0 es solo aplicación móvil; se elimina todo lo referente a la versión web.
- Q: ¿Con qué año se abre la app si el último año elegido es anterior al año en curso? → A: Siempre se abre en el año en curso; el usuario cambia a un año anterior cuando lo necesita.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Registrar y consultar los gastos del día (Priority: P1)

El usuario abre la aplicación, confirma el catálogo de tipos de gasto que viene precargado y empieza a registrar sus gastos diarios (fecha, monto, tipo, descripción opcional y si es una reposición). En la pantalla del día ve el total por tipo y el número de gastos y de reposiciones, puede navegar a cualquier otro día del año seleccionado, filtrar por tipo y por reposición, y agregar, editar o eliminar registros.

**Why this priority**: Registrar gastos de forma rápida es el núcleo del producto; sin esto ninguna otra función tiene datos.

**Independent Test**: Con la app recién instalada, confirmar el catálogo, registrar tres gastos y una reposición en el día actual, y comprobar que la pantalla del día muestra totales y conteos correctos.

**Acceptance Scenarios**:

1. **Given** un primer uso con el catálogo aún sin confirmar, **When** el usuario intenta registrar un gasto, **Then** el sistema le indica que debe revisar y confirmar el catálogo de tipos de gasto antes de continuar.
2. **Given** el catálogo confirmado, **When** el usuario registra un gasto de $25,00 de tipo "servicios básicos" con la fecha de hoy, **Then** el gasto aparece en la lista del día y el total de "servicios básicos" del día aumenta en $25,00.
3. **Given** el formulario de gasto, **When** el usuario ingresa un monto de -50 o 0, **Then** el sistema muestra el error "El monto del gasto debe ser mayor a cero" y no guarda el registro.
4. **Given** el formulario de gasto, **When** el usuario elige una fecha posterior a hoy, **Then** el sistema muestra el error "La fecha del gasto no puede ser futura" y no guarda el registro.
5. **Given** un gasto de $10,00 marcado como reposición, **When** se guarda, **Then** el total de gastos del día no cambia, y el conteo y monto de reposiciones del tipo aumentan (1 reposición, $10,00).
6. **Given** un gasto registrado como "necesarios", **When** el usuario lo edita y cambia su tipo a "no necesarios", **Then** el monto se descuenta de "necesarios" y se suma a "no necesarios" en todas las vistas.
7. **Given** la pantalla del día, **When** el usuario navega a otra fecha del año seleccionado y aplica el filtro "solo reposiciones" de tipo "otros", **Then** solo se listan las reposiciones de tipo "otros" de esa fecha.

---

### User Story 2 - Personalizar el catálogo de tipos de gasto (Priority: P2)

El usuario adapta el catálogo a su realidad: agrega tipos propios (p. ej., "entretenimiento"), ajusta color/ícono, descripción y orden de cualquier tipo, renombra o elimina sus tipos personalizados, y no puede renombrar ni eliminar los cinco tipos predeterminados (necesarios, no necesarios, pago de deudas, servicios básicos, otros).

**Why this priority**: Una clasificación a la medida mejora el análisis, pero la app ya es útil con los tipos predeterminados.

**Independent Test**: Crear el tipo "entretenimiento", reordenarlo, intentar renombrar y eliminar "necesarios", y verificar mensajes y resultados.

**Acceptance Scenarios**:

1. **Given** la pantalla del catálogo, **When** el usuario agrega el tipo "entretenimiento", **Then** queda disponible al registrar gastos y en el presupuesto.
2. **Given** el tipo predeterminado "necesarios", **When** el usuario intenta eliminarlo, **Then** el sistema muestra un error indicando que este tipo de gasto no puede ser eliminado.
3. **Given** el tipo predeterminado "no necesarios", **When** el usuario intenta cambiar su nombre a "gastos opcionales", **Then** el sistema muestra un error indicando que este tipo de gasto no puede ser renombrado; sí puede cambiar su color/ícono, descripción y posición.
4. **Given** un tipo personalizado "entretenimiento" con 5 gastos y presupuesto proyectado en 2 meses, **When** el usuario lo elimina, **Then** el sistema le informa "5 gastos y 2 meses de presupuesto afectados" y le ofrece reasignarlos a otro tipo o eliminarlos; nada cambia hasta que confirme.
5. **Given** un tipo existente "Hogar", **When** el usuario intenta crear otro tipo llamado "hogar", **Then** el sistema indica que ya existe un tipo con ese nombre.

---

### User Story 3 - Presupuesto mensual y alertas de exceso (Priority: P2)

Para cada mes del año seleccionado, el usuario registra sus fuentes de ingreso, los gastos proyectados por tipo, y sus partidas de ahorro e inversión. Ve el presupuesto proyectado frente al gasto real del mes y recibe avisos dentro de la app cuando un tipo se acerca o supera lo proyectado.

**Why this priority**: Comparar proyectado vs. real es lo que permite decidir; depende de que existan gastos (US1).

**Independent Test**: Crear el presupuesto de un mes, registrar gastos que lleguen al 80% y luego superen el 100% de un tipo, y verificar el resumen y los avisos.

**Acceptance Scenarios**:

1. **Given** el mes de marzo del año seleccionado, **When** el usuario registra ingresos "Sueldo $1.000,00", gastos proyectados por $700,00, ahorro $200,00 e inversión $100,00, **Then** el presupuesto se guarda y muestra saldo libre de $0,00.
2. **Given** ingresos de $1.000,00, **When** el usuario ingresa gastos proyectados $800,00 + ahorros $150,00 + inversiones $100,00 ($1.050,00), **Then** el sistema muestra un error indicando que los gastos proyectados más ahorros e inversiones no pueden superar los ingresos, y no guarda.
3. **Given** un proyectado de $100,00 para "no necesarios", **When** el gasto real del mes en ese tipo llega a $80,00, **Then** se muestra un aviso de 80% alcanzado en el presupuesto y en el dashboard; **When** llega a $100,01 o más, **Then** se muestra un aviso de presupuesto superado.
4. **Given** un presupuesto existente, **When** el usuario aumenta los gastos proyectados de un tipo en $100,00, **Then** el resumen del mes, el dashboard y los reportes reflejan el aumento de inmediato.
5. **Given** un mes sin presupuesto, **When** el usuario registra gastos en ese mes, **Then** se permiten y el resumen del mes muestra solo los gastos reales con la indicación "sin presupuesto".
6. **Given** un mes con presupuesto sin monto proyectado para "otros", **When** el usuario registra un gasto de $5,00 de tipo "otros", **Then** se muestra el aviso de presupuesto superado para "otros" con la indicación "sin proyectado".

---

### User Story 4 - Dashboard de análisis (Priority: P3)

El usuario consulta un dashboard con gráficos y estadísticas del año seleccionado: total por tipo en el día, la semana o el mes; comparativa entre meses; gastos por tipo mensual y anual (con comparación contra años anteriores); número de gastos y de reposiciones por tipo; y estado de los avisos de presupuesto.

**Why this priority**: Aporta la visión de patrones de gasto, pero requiere datos previos.

**Independent Test**: Con gastos registrados en dos meses distintos, abrir el dashboard y comprobar que cada gráfico coincide con la suma manual de los registros.

**Acceptance Scenarios**:

1. **Given** gastos en enero y febrero, **When** el usuario elige comparar esos meses, **Then** ve el total por tipo de cada mes lado a lado y la diferencia en dólares y porcentaje.
2. **Given** un mes sin gastos registrados, **When** el usuario selecciona ese periodo, **Then** el sistema muestra "No hay datos disponibles para este periodo" en lugar de gráficos vacíos.
3. **Given** el dashboard abierto, **When** el usuario elimina un gasto de $50,00 de "no necesarios", **Then** al volver al dashboard el total del tipo y las comparativas reflejan $50,00 menos.
4. **Given** el año seleccionado 2026 con datos en 2025, **When** el usuario abre la vista anual, **Then** ve el total por tipo de 2026 comparado con 2025.

---

### User Story 5 - Reportes filtrables y exportación (Priority: P3)

El usuario filtra por periodo, tipo y reposición, visualiza el reporte (resumen por tipo y periodo, comparativa entre meses o detalle de gastos) y lo exporta en PDF o Excel.

**Why this priority**: Útil para compartir o archivar, pero no imprescindible para el control diario.

**Independent Test**: Filtrar un mes con datos, exportar en PDF y en Excel, y verificar que los archivos contienen exactamente los registros filtrados.

**Acceptance Scenarios**:

1. **Given** un mes con 12 gastos, **When** el usuario exporta el detalle de ese mes en Excel, **Then** el archivo tiene 12 filas con fecha, monto, tipo, descripción y si es reposición.
2. **Given** un periodo sin registros, **When** el usuario intenta exportar, **Then** el sistema muestra "No hay datos disponibles para este periodo" y no genera el archivo.
3. **Given** un reporte resumen en PDF, **When** el usuario lo abre, **Then** indica el año, el periodo y los filtros aplicados, con montos en formato `$1.234,56`.

---

### User Story 6 - Respaldo y restauración de datos (Priority: P3)

El usuario genera un archivo de respaldo con todos sus datos (catálogo, gastos, presupuestos) y lo guarda donde quiera. Puede restaurarlo en el mismo u otro dispositivo móvil; la restauración combina los datos del archivo con los existentes.

**Why this priority**: Protege la información y es el único medio para pasar datos entre dispositivos, ya que no hay sincronización.

**Independent Test**: Generar un respaldo en un dispositivo, restaurarlo en otro con algunos datos propios, y verificar que quedan los datos de ambos sin duplicados.

**Acceptance Scenarios**:

1. **Given** datos registrados, **When** el usuario genera un respaldo, **Then** obtiene un archivo con la fecha de creación en su nombre.
2. **Given** un dispositivo con gastos propios, **When** restaura un respaldo de otro dispositivo, **Then** el sistema muestra antes de aplicar un resumen (registros nuevos, actualizados y sin cambios) y, tras confirmar, ambos conjuntos de datos quedan presentes sin duplicados.
3. **Given** un gasto que existe en ambos lados con distinta modificación, **When** se restaura, **Then** se conserva la versión modificada más recientemente.
4. **Given** un gasto eliminado en el dispositivo después de generar un respaldo, **When** se restaura ese respaldo, **Then** el gasto sigue eliminado y el resumen previo no lo cuenta como nuevo.
5. **Given** un archivo dañado o que no es un respaldo de la aplicación, **When** el usuario intenta restaurarlo, **Then** el sistema lo rechaza con un mensaje claro y no modifica ningún dato.

---

### Edge Cases

- **Catálogo sin confirmar**: no se permite registrar gastos hasta confirmar el catálogo inicial (CL1).
- **Exportación sin datos**: se bloquea y se informa que no hay datos para el periodo (CL2).
- **Fecha futura**: se rechaza cualquier gasto con fecha posterior a la fecha actual del dispositivo (CL3).
- **Fecha fuera del año seleccionado**: se rechaza; el usuario debe cambiar el año seleccionado para registrar en otro año.
- **App abierta con un año anterior seleccionado**: al volver a abrirla, se muestra el año en curso, no el último año elegido.
- **Presupuesto excedido**: se rechaza si gastos proyectados + ahorros + inversiones superan los ingresos (CL4).
- **Tipos predeterminados**: no se pueden eliminar ni renombrar (CL5).
- **Cambios en gastos o presupuestos**: totales, estadísticas, avisos y reportes se actualizan de inmediato (CL6, CL7).
- **Eliminar tipo personalizado con datos asociados**: se advierte con el número de gastos y meses de presupuesto afectados, y se ofrece reasignar o eliminar con confirmación (CL8).
- **Reasignación que rompe el presupuesto**: al reasignar partidas proyectadas a otro tipo se suman a ese tipo; como el total del mes no cambia, la regla de ingresos se sigue cumpliendo.
- **Restauración con tipos personalizados de igual nombre**: se tratan como el mismo tipo (sin distinguir mayúsculas) y no se duplican.
- **Restauración con presupuestos del mismo mes en ambos lados**: se conserva el modificado más recientemente.
- **Restauración de registros eliminados localmente**: un gasto, tipo personalizado o presupuesto eliminado en el dispositivo no reaparece al restaurar un respaldo anterior a la eliminación; solo vuelve si el respaldo trae una modificación posterior a esa eliminación.
- **Restauración que dejaría un presupuesto inválido**: no puede ocurrir porque se conserva un presupuesto completo, no partidas sueltas.
- **Gasto en tipo sin proyectado (mes con presupuesto)**: desde el primer gasto se muestra el aviso de presupuesto superado con la indicación "sin proyectado".
- **Monto con más de 2 decimales**: se rechaza con el mensaje "El monto debe tener como máximo dos decimales" y no se guarda; aplica a gastos, ingresos, proyectados, ahorros e inversiones.
- **Año sin datos**: el dashboard y reportes muestran "No hay datos disponibles para este periodo".

## Requirements *(mandatory)*

### Functional Requirements

**Año de trabajo**

- **FR-001**: El sistema DEBE mostrar en todo momento el año seleccionado y usarlo como base de todos los registros, vistas y reportes.
- **FR-002**: El usuario DEBE poder cambiar el año seleccionado al año en curso o a cualquier año anterior; los años anteriores son editables. Al abrir la aplicación, el año seleccionado DEBE ser siempre el año en curso (según la fecha del dispositivo), sin importar el último año elegido.
- **FR-003**: El sistema DEBE rechazar registros de gasto y presupuesto con fechas fuera del año seleccionado.

**Catálogo de tipos de gasto**

- **FR-004**: El sistema DEBE incluir precargados los tipos predeterminados: necesarios, no necesarios, pago de deudas, servicios básicos y otros.
- **FR-005**: En el primer uso, el sistema DEBE pedir al usuario revisar y confirmar el catálogo, y DEBE impedir registrar gastos hasta que lo confirme.
- **FR-006**: El usuario DEBE poder crear tipos personalizados con nombre único (sin distinguir mayúsculas/minúsculas), color/ícono y descripción opcional.
- **FR-007**: El usuario DEBE poder cambiar color/ícono, descripción y orden de cualquier tipo, y el nombre solo de los tipos personalizados.
- **FR-008**: El sistema DEBE impedir eliminar o renombrar los tipos predeterminados, mostrando un mensaje que lo explique.
- **FR-009**: Al eliminar un tipo personalizado con gastos o partidas de presupuesto asociados, el sistema DEBE mostrar cuántos gastos y meses de presupuesto se verán afectados y ofrecer (a) reasignarlos a otro tipo o (b) eliminarlos; no DEBE aplicar cambios sin confirmación.

**Gastos diarios**

- **FR-010**: El usuario DEBE poder registrar, editar y eliminar gastos con: fecha, monto, tipo, descripción opcional e indicador de reposición (reembolso).
- **FR-011**: El sistema DEBE rechazar montos menores o iguales a cero y fechas futuras, con mensajes de error claros. En todo monto de la aplicación (gastos, ingresos, proyectados, ahorros e inversiones), el sistema DEBE rechazar valores con más de dos decimales con el mensaje "El monto debe tener como máximo dos decimales", sin redondear.
- **FR-012**: El usuario DEBE poder cambiar el tipo de un gasto ya registrado; todas las vistas DEBEN reflejar el cambio.
- **FR-013**: Las reposiciones NO DEBEN sumarse ni restarse de los totales de gastos; el sistema DEBE mostrar su número y monto por separado.
- **FR-014**: La pantalla del día DEBE mostrar el total de gastos por tipo, el número de gastos y el número de reposiciones, y permitir agregar, editar y eliminar registros.
- **FR-015**: El usuario DEBE poder navegar a cualquier día del año seleccionado y filtrar sus registros por tipo y por reposición (todos / solo gastos / solo reposiciones).
- **FR-016**: Al eliminar un gasto, el sistema DEBE pedir confirmación.

**Presupuesto mensual**

- **FR-017**: El usuario DEBE poder crear, editar y eliminar un presupuesto para cada mes del año seleccionado, con: fuentes de ingreso (nombre y monto), gastos proyectados por tipo, partidas de ahorro (nombre y monto) y partidas de inversión (nombre y monto).
- **FR-018**: El sistema DEBE impedir guardar un presupuesto en el que gastos proyectados + ahorros + inversiones superen el total de ingresos, y DEBE mostrar el saldo libre (ingresos − proyectados − ahorros − inversiones).
- **FR-019**: El sistema DEBE mostrar por mes y por tipo el proyectado frente al gasto real y su diferencia.
- **FR-020**: El sistema DEBE mostrar un aviso dentro de la app cuando el gasto real de un tipo alcance el 80% de lo proyectado, y otro cuando lo supere (más del 100%), en la pantalla de presupuesto y en el dashboard. Si el mes tiene presupuesto pero un tipo no tiene monto proyectado (o es $0,00), cualquier gasto real de ese tipo DEBE generar el aviso de presupuesto superado con la indicación "sin proyectado".
- **FR-021**: Se DEBEN poder registrar gastos en meses sin presupuesto; en ese caso las vistas lo indican como "sin presupuesto" y no generan avisos.

**Dashboard**

- **FR-022**: El dashboard DEBE mostrar gráficos y estadísticas de: total de gastos por tipo en el día, la semana (lunes a domingo) o el mes; comparativa entre dos o más meses del año seleccionado; gastos por tipo en vista mensual y anual; y número de gastos y de reposiciones por tipo.
- **FR-023**: La vista anual DEBE permitir comparar el año seleccionado con años anteriores que tengan datos.
- **FR-024**: Cuando un periodo no tenga registros, el sistema DEBE mostrar "No hay datos disponibles para este periodo" en lugar de gráficos.
- **FR-025**: Cualquier alta, edición o eliminación de gastos, presupuestos o tipos DEBE reflejarse de inmediato en dashboard, avisos y reportes.

**Reportes y exportación**

- **FR-026**: El usuario DEBE poder filtrar reportes por periodo (día, semana, mes, rango de meses o año), tipo y reposición.
- **FR-027**: El sistema DEBE ofrecer tres reportes: resumen de gastos por tipo y periodo; comparativa entre meses; y detalle de registros (fecha, monto, tipo, descripción, reposición).
- **FR-028**: El usuario DEBE poder exportar cada reporte en PDF y en Excel; el archivo DEBE indicar año, periodo y filtros aplicados.
- **FR-029**: El sistema DEBE bloquear la exportación cuando el filtro no devuelva registros, informando que no hay datos para el periodo.

**Respaldo y restauración**

- **FR-030**: El usuario DEBE poder generar un archivo de respaldo con todo el catálogo, gastos, presupuestos y registros eliminados de todos los años, y guardarlo donde elija.
- **FR-031**: El usuario DEBE poder restaurar un respaldo en cualquier dispositivo móvil con la aplicación; la restauración DEBE combinar los datos del archivo con los existentes.
- **FR-032**: Al combinar, un mismo registro presente en ambos lados DEBE resolverse conservando la versión modificada más recientemente; los tipos personalizados con el mismo nombre se tratan como uno solo; un presupuesto mensual se conserva completo (el más reciente). Una eliminación cuenta como modificación: el sistema DEBE recordar la fecha en que se eliminó cada gasto, tipo personalizado o presupuesto, y un registro eliminado no DEBE reaparecer salvo que el respaldo traiga una versión modificada después de esa eliminación.
- **FR-033**: Antes de aplicar la restauración, el sistema DEBE mostrar un resumen (nuevos, actualizados, sin cambios) y pedir confirmación.
- **FR-034**: El sistema DEBE rechazar archivos dañados o que no sean respaldos de la aplicación sin modificar ningún dato.

**Generales**

- **FR-035**: La aplicación DEBE estar disponible solo como aplicación móvil en v0.
- **FR-036**: Todos los textos, mensajes y archivos exportados DEBEN estar en español de Ecuador; los montos se muestran en dólares (USD) con dos decimales.
- **FR-037**: Los datos DEBEN guardarse solo en el dispositivo del usuario y funcionar sin conexión a internet; no se comparten con terceros.

### Key Entities

- **Año de trabajo**: año seleccionado que filtra registros, vistas y reportes; al abrir la app es el año en curso.
- **Tipo de gasto**: categoría del catálogo. Atributos: nombre, color/ícono, descripción, orden, si es predeterminado. Lista plana.
- **Gasto**: registro diario. Atributos: fecha, monto (> 0), tipo, descripción opcional, indicador de reposición, fecha de última modificación.
- **Presupuesto mensual**: uno por mes y año. Contiene fuentes de ingreso, gastos proyectados por tipo, partidas de ahorro y partidas de inversión; saldo libre derivado.
- **Fuente de ingreso / Partida de ahorro / Partida de inversión**: nombre y monto, pertenecen a un presupuesto mensual.
- **Gasto proyectado**: monto previsto para un tipo en un presupuesto mensual.
- **Aviso de presupuesto**: estado derivado por tipo y mes (80% alcanzado / superado).
- **Registro eliminado**: constancia de que se eliminó un gasto, tipo personalizado o presupuesto, con su fecha de eliminación; no se muestra al usuario y se usa al combinar respaldos.
- **Respaldo**: archivo con todo el catálogo, gastos, presupuestos y registros eliminados, con fecha de creación.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un usuario puede registrar un gasto nuevo en menos de 30 segundos desde que abre la pantalla del día.
- **SC-002**: Un usuario nuevo, sin ayuda, confirma el catálogo y registra su primer gasto en menos de 3 minutos.
- **SC-003**: En una muestra de 50 gastos y 5 reposiciones, el 100% de los totales y conteos del día, la semana, el mes, el dashboard y los reportes coinciden con la suma manual de los registros (sin incluir reposiciones en los totales).
- **SC-004**: El 100% de los intentos de registrar montos ≤ 0 o con más de dos decimales, fechas futuras, presupuestos que superan ingresos o de eliminar/renombrar tipos predeterminados son rechazados con un mensaje comprensible.
- **SC-005**: Tras editar o eliminar un gasto, el cambio se ve en el dashboard y reportes en cuanto el usuario vuelve a ellos, sin pasos adicionales.
- **SC-006**: Un usuario puede exportar un reporte en PDF o Excel en menos de 1 minuto desde que entra a reportes, y el archivo contiene exactamente los registros filtrados.
- **SC-007**: Un respaldo generado en un dispositivo móvil y restaurado en otro dispositivo móvil conserva el 100% de los registros, sin duplicados.
- **SC-008**: Los avisos de 80% y de presupuesto superado aparecen en el 100% de los casos en que se cumple la condición.
- **SC-009**: Al menos 8 de cada 10 usuarios de prueba sin conocimientos financieros completan sin ayuda las tareas de registrar un gasto, crear un presupuesto y consultar el dashboard.

## Assumptions

- Un solo usuario por instalación, sin inicio de sesión ni cuentas.
- No hay sincronización en la nube: el respaldo es el único medio para pasar datos de un dispositivo móvil a otro.
- El archivo de respaldo no se protege con contraseña en v0.
- "Fecha futura" se compara contra la fecha actual del dispositivo.
- La semana va de lunes a domingo.
- Montos en USD con 2 decimales y formato `$1.234,56`.
- Los avisos de presupuesto son solo dentro de la app; no hay notificaciones del sistema ni recordatorios de pagos.
- "Información incompleta" al exportar significa que el filtro no devuelve registros.
- La comparativa de meses es dentro del año seleccionado; la comparación entre años se hace en la vista anual.
- Fuera de alcance: versión web, sincronización en la nube, integración con bancos, asesoría financiera, recordatorios de pagos, múltiples usuarios por dispositivo y gamificación.
