# Feature Specification: Rediseño visual de HomePaymentControl — dirección "Cuaderno cálido"

**Feature Branch**: `002-rediseno-visual-profesional`

**Created**: 2026-11-27 · **Reescrita**: 2026-12-01

**Status**: Draft (reescritura completa; la versión anterior, en azul marino y grises, está implementada en `master`)

**Input**: User description (reescritura, literal): "Debes de reescribir la spec existente: @specs/002-rediseno-visual-profesional/spec.md , no crees una nueva, los criterios de modificacion se encuentran en el documento pre-spec @specs/pre_spec_direccion_a.md  . Ajusta la spec 002 por completo para que refleje todos los cambios de mi documento pre-spec"

**Fuente de la reescritura**: [pre_spec_direccion_a.md](../pre_spec_direccion_a.md) (dirección visual A, "Cuaderno cálido", diciembre de 2026).

**Input original (2026-11-27, literal; "HomepaymentPro" = HomePaymentControl)**: "Mejorar la presentación de HomepaymentPro (aplicación ya implementada en la spec 001) con un cambio, sin alterar ninguna funcionalidad ni dato existente. Segundo: rediseñar la apariencia visual de toda la aplicación para que resulte profesional y sobria: tipografía consistente, paleta de colores limitada definida en un único lugar, espaciado uniforme, jerarquía visual clara entre títulos, tablas, formularios y totales. El rediseño debe aplicarse también a los reportes de PDF y Excel para que transmitan la misma imagen profesional. Debe mantenerse el enfoque ya existente. La lógica de negocio, los cálculos, la API y el esquema de datos no deben cambiar en absoluto."

> Esta reescritura reemplaza por completo la versión del 2026-11-27 ("profesional y sobria": azul marino, grises y fuente del sistema). Todo lo que se conserva de aquella versión está escrito de nuevo aquí. Lo que no figura aquí deja de regir. La versión anterior queda en el historial de git.

## Objetivo

Que HomePaymentControl se vea y se sienta como una app de 2026 hecha con cuidado para una familia: cálida, tranquila y con el dinero como protagonista. Se reemplaza la apariencia actual por la **dirección A, "Cuaderno cálido"**, sin agregar ni quitar ninguna función. Resultados buscados:

1. **El dinero manda.** Cada pantalla principal tiene una cifra protagonista que se ve antes que cualquier control.
2. **Menos ruido de controles.** Filtros, selectores y acciones secundarias ceden espacio al contenido sin desaparecer.
3. **Un sistema visual propio y coherente.** Una paleta, una escala tipográfica con dos familias, un ritmo de espaciado y un juego de íconos de línea, aplicados por igual a pantallas, diálogos, PDF y Excel.
4. **Estados que acompañan.** Las pantallas vacías hablan del contexto, lo deshabilitado se ve apagado y lo seleccionado se distingue sin dudas.

**Diagnóstico de partida** (capturas de diciembre de 2026): títulos de pantalla y de sección casi iguales y ninguna cifra destacada; dos azules que compiten y categorías en colores de semáforo, con el rojo de "pago de deudas" confundible con el de "Eliminar"; emojis multicolor en la barra inferior y etiquetas cortadas ("Presupues"); selector de año desalineado; una cuadrícula de 12 meses repetida en 3 pantallas; flechas en caracteres de texto; 5 botones por fila en Catálogo y unos 25 chips antes del contenido en Reportes; "No hay datos disponibles para este periodo" repetido hasta 3 veces por pantalla; lo deshabilitado más llamativo que lo activo; pestaña activa casi imperceptible; dos botones principales en Ajustes.

**Usuarios**

| Usuario | Quién es | Qué necesita de esta dirección |
|---------|----------|--------------------------------|
| **Administrador del hogar** (principal) | Adulto de 30 a 55 años que registra gastos casi a diario en un Android de gama media (unos 360 pt de ancho), muchas veces con una mano y a plena luz. | Ver de un vistazo cuánto lleva gastado, registrar en pocos toques y no perderse entre filtros. |
| **Familia que recibe el presupuesto o el reporte** | Pareja, hijos adolescentes o padres mayores que ven la app en el teléfono del administrador o reciben el PDF. | Entender el estado del mes sin explicación, con un tono cercano, sin alarmas ni jerga bancaria. |
| **Persona mayor o con baja visión** | Usa el texto del sistema agrandado (hasta 130 %). | Contraste alto, cifras grandes y áreas táctiles generosas. |
| **Receptor externo ocasional** (secundario) | Contador o asesor que recibe un PDF o un Excel. | Un documento ordenado y legible que se vea serio aunque sea cálido. |

## Clarifications

### Session 2026-11-27 (versión original; se indica qué sigue vigente)

- Q: La descripción dice "con un cambio" y luego "Segundo:". ¿Faltaba un primer cambio? → A: No; esta spec trata solo del rediseño visual. *Vigente.*
- Q: ¿Qué color principal da identidad a la app y a los reportes? → A: ~~Azul marino con grises neutros.~~ **Reemplazada (2026-12-01)**: paleta "Cuaderno cálido" sin azul (FR-007).
- Q: ¿Tipografía del teléfono o fuente incluida en la app? → A: ~~Fuente del sistema.~~ **Reemplazada (2026-12-01)**: Fraunces e Inter incluidas en la app; Excel conserva su fuente estándar (FR-011).
- Q: ¿Qué nombre aparece en los reportes? → A: "HomePaymentControl"; la app no se renombra. *Vigente.*
- Q: En Excel, ¿cómo se distinguen encabezados y totales? → A: Con estilos reales de celda: encabezados en negrita con texto blanco sobre el color oscuro de la paleta (antes azul marino, ahora `tinta`) y totales en negrita con borde superior; se aceptó reemplazar la librería de Excel por una variante compatible que escribe estilos. *Vigente, con el color actualizado.*
- Q: ¿Número de página en el PDF? → A: Se quita en ambas plataformas; el pie lleva solo la fecha de generación. *Vigente.*
- Q: ¿Se permiten tonos derivados de los colores base? → A: ~~Mezclados con blanco; series en azul marino.~~ **Reemplazada (2026-12-01)**: tonos derivados mezclando con `fondo`; series en una rampa de `tinta` (FR-007, FR-008).
- Q: ¿Qué texto va sobre el color de una categoría (chip activo)? → A: Blanco o el color de texto principal (`tinta`), el que más contraste tenga. *Vigente.*
- Q: ¿En qué teléfonos debe verse bien? → A: Solo teléfonos en vertical de 360 pt a 430 pt de ancho. *Vigente.*
- Q: ¿Estados presionado, deshabilitado y seleccionado? → A: ~~Opacidad 75 %, gris claro, fondo de acento.~~ **Reemplazada (2026-12-01)**: estados de FR-024.
- Q: ¿Cómo se distinguen muchos periodos comparados? → A: Con más de 3 periodos, cada barra lleva además una etiqueta corta del periodo junto a su valor. *Vigente*; ~~gama de azul marino~~ → rampa de `tinta`.
- Q: ¿Mejoras para lector de pantalla? → A: Mínimo: encabezados anunciados y cada aviso y total leído como un solo elemento. *Vigente, ampliada en FR-045.*
- Q: ¿Qué se ve mientras se genera un PDF o un Excel? → A: Ambos botones de exportar deshabilitados y un indicador de carga junto al texto del botón pulsado, sin cambiar el texto. *Vigente (indicador en `acento`).*
- Q: ¿Se cambian los emojis de las pestañas? → A: ~~No.~~ **Reemplazada (2026-12-01)**: íconos de línea (FR-015).
- Q: ¿Entran diálogos, ícono, splash y barra de estado? → A: Sí: diálogos de confirmación propios con los mismos textos y botones; el ícono conserva su dibujo y solo cambia colores. *Vigente*; ~~splash azul marino~~ → splash crema con el símbolo en terracota (FR-039).
- Q: ¿Se permite acortar con "…"? → A: Solo nombres de categoría en gráficos y chips, con el nombre completo visible en la misma pantalla. *Vigente, ampliada* al resumen de filtros plegados (FR-019).
- Q: ¿Cómo se muestran montos en cero o negativos? → A: Negativos con su formato actual ("-$45,00") en color de error; el cero como un monto normal. *Vigente (FR-021).*
- Q: ¿Diferencias en la comparativa y saldo libre? → A: Aumento del gasto en error y disminución en éxito; saldo libre negativo en error y cero o positivo en éxito. *Vigente (FR-021).*
- Q: ¿Hasta qué tamaño de letra del sistema? → A: Hasta 130 %; por encima, el texto de la app deja de crecer. *Vigente.*
- Q: ¿Contraste de elementos no textuales? → A: ≥ 3:1 para bordes de campos, barras, íconos de aviso e indicador de carga; los separadores decorativos quedan exentos. *Vigente (FR-043).*
- Q: ¿Tamaño mínimo tocable? → A: ~~44 × 44 pt.~~ **Reemplazada (2026-12-01)**: 48 × 48 pt (FR-025).
- Q: ¿Cómo se hace la prueba con usuarios? → A: Al menos 10 personas comparando versión anterior y nueva con los mismos datos. *Actualizada (2026-12-01)*: SC-034.
- Q: ¿Entran barra de pestañas, selector de año y cabeceras? → A: Sí. *Vigente*; ~~emojis y pestaña activa en azul marino~~ → FR-016 y FR-029.
- Q: ¿Qué define el estilo destacado de los totales? → A: ~~Azul marino con línea azul marino.~~ **Reemplazada (2026-12-01)**: FR-020.
- Q: ¿Cuántos valores de espaciado? → A: ~~6.~~ **Reemplazada (2026-12-01)**: 8 valores (FR-013).

### Reescritura 2026-12-01 (decisiones del pre-spec)

- Q: ¿Se crea una spec nueva (la 004 que sugería el pre-spec) o se reescribe la 002? → A: Se reescribe la 002 en su lugar, en la rama `002-rediseno-visual-profesional`; no se crea otra spec.
- Q: ¿Qué dirección visual se adopta? → A: La dirección A, "Cuaderno cálido": el libro de cuentas de la casa bien llevado. Papel crema, tinta oscura cálida, un único acento terracota, salvia para "vas bien", ocre para "atención" y rojo ladrillo para "excedido". Las cifras importantes van en una serif con carácter y la interfaz operativa en una sans-serif neutra. Referencias: Things 3 (calma, espacio en blanco, acento escaso) y Bear (calidez tipográfica, superficie de papel). No es un banco, no es un juego y no es un tema oscuro.
- Q: ¿Sigue prohibido cambiar textos? → A: Sí, salvo la lista cerrada de FR-001.
- Q: ¿Sigue prohibido cambiar el orden de los elementos? → A: Se permiten solo las reorganizaciones de FR-004; se mantienen las pestañas, las pantallas y los gráficos.
- Q: ¿Se incluyen fuentes en la app? → A: Sí, Fraunces e Inter (licencia SIL OFL), incluidas y usables sin conexión; Excel conserva su fuente estándar.

### Session 2026-12-01

- Q: En los teléfonos que ya usan la app, ¿las 5 categorías predeterminadas que conservan su color de fábrica deben pasar a la paleta nueva? (D1) → A: Sí, solo si conservan exactamente su color de fábrica, y sin cambiar la versión del formato de datos: los respaldos siguen siendo intercambiables en ambos sentidos (un respaldo nuevo se restaura en la versión anterior de la app).
- Q: En Reportes, ¿cómo caben los 3 tipos de reporte en el control segmentado si sus nombres completos no entran en una línea en 360 pt? → A: Los segmentos dicen "Resumen", "Comparativa" y "Detalle"; el título completo se mantiene sin cambios en la vista previa, el PDF y el Excel.
- Q: En el Dashboard, ¿se usan los textos nuevos de estado vacío aunque cambien el texto exacto que exige FR-024 de la spec 001? → A: Sí. "Sin movimientos en este periodo." y "Sin movimientos en este año." reemplazan a "No hay datos disponibles para este periodo" solo en el Dashboard; la 002 modifica así el texto de FR-024 de 001, y queda registrado en el README.
- Q: ¿La tarjeta de la cifra principal de Día muestra también la barra de avance del presupuesto del mes? → A: No. Día muestra solo "Total del día" con su línea de detalle; la barra de avance aparece únicamente en Presupuesto.
- Q: ¿Se oculta el selector de año en Ajustes aunque FR-001 de la spec 001 pide mostrar el año "en todo momento"? (D2) → A: Sí. Se oculta en Ajustes, y FR-001 de 001 queda precisado como "visible en todas las pantallas donde el año filtra datos" (Día, Presupuesto, Dashboard y Reportes).

### Análisis 2026-12-02 (`/speckit-analyze`, correcciones aprobadas)

- Q: ¿Se incluye Fraunces 400? → A: No; ningún nivel lo usa. El máximo de 5 archivos de fuente cuenta también la fuente de íconos (FR-011).
- Q: ¿De qué color va el ícono de la pestaña activa sobre la píldora `acentoSuave`? → A: `acentoOscuro`, como manda FR-008b; la etiqueta sigue en `acento` (FR-015, FR-029).
- Q: ¿Cómo se cumplen las "dos diferencias visibles" entre niveles con la Tabla 3? → A: Cuenta también el color, y las cifras se distinguen de los títulos por ir en tarjeta bajo un rótulo (FR-012).
- Q: ¿En qué color van los marcadores de posición? → A: `tintaSecundaria`; `tintaTenue` queda solo para deshabilitado e ícono de estados vacíos, y el texto deshabilitado queda exento del 4,5:1 (FR-032, FR-043).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Identidad "Cuaderno cálido" en toda la app (Priority: P1)

El administrador del hogar recorre las 9 pantallas, la barra inferior, los diálogos y las hojas emergentes. Todo comparte el mismo papel crema, la misma tinta cálida, un único acento terracota escaso, dos familias tipográficas (serif para cifras, totales y títulos de pantalla, sans-serif para la interfaz) y un único juego de íconos de línea. No queda ningún azul corporativo, ningún emoji ni ningún color de estado usado fuera de su significado.

**Why this priority**: Es la base de todo lo demás. Sin la guía visual única no hay coherencia ni identidad, y es lo primero que perciben el usuario y su familia.

**Independent Test**: Recorrer con datos de ejemplo las 9 pantallas, la barra inferior, los diálogos de confirmación y el splash, y comparar cada uno con la tarjeta de referencia (ver Success Criteria).

**Acceptance Scenarios**:

1. **Given** cualquier pantalla, **When** el usuario la abre, **Then** el fondo es crema, el título de la pantalla está en serif con el mismo tamaño y posición que en las demás, y no aparece ningún azul salvo en colores de categoría.
2. **Given** la barra inferior, **When** el usuario cambia de pestaña, **Then** la pestaña activa muestra el ícono en terracota oscuro sobre una píldora suave y la etiqueta en terracota, las demás se ven en gris cálido, todas con íconos de línea del mismo grosor y sin ninguna etiqueta cortada.
3. **Given** dos formularios distintos (gasto y presupuesto), **When** el usuario los compara, **Then** etiquetas, campos, mensajes de error y botones tienen el mismo aspecto, altura y separación.
4. **Given** cualquier pantalla con acciones, **When** el usuario la observa, **Then** el terracota aparece solo en el botón principal, la pestaña activa, los enlaces de acción y el indicador de carga.
5. **Given** una categoría predeterminada cuyo color el usuario nunca cambió, **When** abre la app actualizada, **Then** la categoría se ve con su color de la paleta sugerida (p. ej., "pago de deudas" en ciruela y ya no en rojo).
6. **Given** una categoría a la que el usuario le eligió un color, **When** abre la app actualizada, **Then** el color sigue siendo exactamente el que eligió.

---

### User Story 2 - El dinero manda y los controles ceden espacio (Priority: P2)

Al abrir Día, Presupuesto o Dashboard, lo primero que se ve es una cifra grande en serif: el total del día, el gasto real del mes o el total del periodo. Los filtros se resumen en una línea y se abren solo cuando hacen falta. El mes se elige en una tira de una sola línea, los periodos con un control segmentado, y cada pantalla tiene un único botón relleno. En Catálogo, cada fila tiene un solo control: el menú "Más opciones".

**Why this priority**: Responde al centro del diagnóstico (ninguna cifra destacada, unos 25 chips antes del contenido en Reportes, 25 botones en Catálogo). El usuario ve de un vistazo cuánto lleva gastado y registra en pocos toques.

**Independent Test**: En un teléfono de 360 × 780 pt con datos de ejemplo, abrir Día, Presupuesto, Dashboard, Reportes y Catálogo, y comprobar la cifra protagonista, el botón relleno único, los filtros plegados, la tira de meses, el control segmentado y el menú ⋯. Luego repetir todas las acciones de las specs 001 y 003 y comprobar que no falta ninguna.

**Acceptance Scenarios**:

1. **Given** un día con gastos por $45,00, **When** el usuario abre Día, **Then** ve arriba la tarjeta "TOTAL DEL DÍA" con "$45,00" en serif grande, que es el texto más grande de la pantalla, y el botón "Agregar gasto" anclado sobre la barra inferior y visible sin desplazarse.
2. **Given** diciembre con $1.000,00 de gastos proyectados y $720,00 de gasto real, **When** el usuario abre Presupuesto, **Then** ve la cifra "$720,00", una barra de avance en salvia y la línea "72 % del presupuesto de diciembre".
3. **Given** Reportes en un teléfono de 360 × 780 pt con el texto al 100 %, **When** el usuario abre la pantalla, **Then** ve, sin desplazarse, el control segmentado del tipo de reporte, la fila "Filtros" con su resumen en una línea y el comienzo de la vista previa.
4. **Given** la fila "Filtros" plegada en Día, **When** el usuario la abre, elige la categoría "otros" y "Solo reposiciones" y la vuelve a plegar, **Then** la fila muestra "otros · Solo reposiciones", indica que hay un filtro activo, y la lista muestra solo esos registros, igual que hoy.
5. **Given** una fila del catálogo, **When** el usuario la toca, **Then** se abren sus ítems; **When** toca su botón "Más opciones" (⋯), **Then** ve Editar, Subir, Bajar y Eliminar, y Eliminar sigue pidiendo la confirmación actual y aplicando los bloqueos de la spec 003.
6. **Given** la sección "Comparar meses" del Dashboard, **When** el usuario elige octubre, noviembre y diciembre en la tira de meses, **Then** el gráfico muestra cada mes en un tono de tinta, del más claro (octubre) al más oscuro (diciembre).

---

### User Story 3 - Estados que acompañan (Priority: P3)

Las pantallas vacías dicen algo propio del contexto, una sola vez. Lo deshabilitado se ve apagado, lo seleccionado se distingue sin dudas, al tocar algo hay respuesta inmediata y los avisos se reconocen por ícono, texto y color.

**Why this priority**: Corrige la sensación de app sin terminar (mensajes genéricos repetidos, deshabilitado más llamativo que lo activo, pestaña activa invisible) y comunica los excesos como una nota que atender, no como una alarma.

**Independent Test**: Con datos de ejemplo, abrir un día sin registros, un periodo vacío en el Dashboard, Ajustes con el catálogo sin confirmar y un mes con una categoría al 80 % y otra superada; tocar botones, chips y flechas deshabilitadas, y observar cada estado.

**Acceptance Scenarios**:

1. **Given** un día sin registros, **When** el usuario lo abre, **Then** ve la cifra "$0,00", un único mensaje "Aún no registras gastos este día." con un ícono de línea, y no ve los filtros.
2. **Given** un periodo del Dashboard sin movimientos, **When** el usuario lo elige, **Then** ve una sola vez "Sin movimientos en este periodo." y ningún mensaje de "sin datos" repetido en la pantalla.
3. **Given** el catálogo sin confirmar, **When** el usuario abre Ajustes, **Then** ve un aviso de advertencia (ocre, con ícono) con el texto "El catálogo aún no está confirmado." y la acción "Revisar y confirmar catálogo" en contorno, y "Generar respaldo" es el único botón relleno.
4. **Given** el año en curso seleccionado, **When** el usuario mira la flecha "Año siguiente", **Then** se ve más apagada que la flecha "Año anterior" y no reacciona al tocarla.
5. **Given** una categoría con el 80 % alcanzado y otra con el presupuesto superado, **When** el usuario ve los avisos, **Then** se distinguen por su ícono y su texto además del color (ocre y rojo ladrillo).
6. **Given** cualquier botón, chip o fila tocable, **When** el usuario apoya el dedo, **Then** el elemento responde antes de que lo suelte (se reduce ligeramente y su fondo se oscurece un paso).

---

### User Story 4 - PDF con la misma identidad, serio aunque cálido (Priority: P4)

El usuario exporta cualquiera de los tres reportes (resumen por tipo y periodo, comparativa entre meses, detalle de registros) en PDF y lo comparte con su familia o su contador. El documento va sobre fondo blanco para imprimir y lleva el nombre de la app en serif con una línea fina terracota, más el título del reporte, el año, el periodo y los filtros. Las tablas van en sans-serif con cifras en columna, encabezado en tinta sobre fondo hundido, filas alternas suaves y totales en serif con una línea fina encima. Se ve igual sin conexión.

**Why this priority**: Los PDF son la cara externa del producto ante la familia y el contador.

**Independent Test**: Exportar los tres reportes en PDF para un mes con datos, revisarlos con la tarjeta de referencia, comparar sus cifras con la versión anterior y repetir la exportación en modo avión.

**Acceptance Scenarios**:

1. **Given** un reporte resumen exportado en PDF, **When** el usuario lo abre, **Then** ve arriba "HomePaymentControl" en serif con una línea fina terracota, y el título del reporte, el año, el periodo y los filtros separados visualmente del contenido.
2. **Given** un reporte de detalle en PDF, **When** el usuario lo lee, **Then** el encabezado de la tabla se distingue de los datos, los montos están alineados a la derecha con los dígitos en columna y el total va en serif con una línea fina encima.
3. **Given** un reporte que ocupa varias páginas, **When** el usuario lo imprime, **Then** el encabezado de la tabla se repite en cada página, ninguna fila queda cortada y el pie lleva la fecha de generación, sin número de página.
4. **Given** una comparativa en la que el gasto de "otros" subió y el de "necesarios" bajó, **When** el usuario la abre en PDF, **Then** el aumento se ve en rojo ladrillo y la disminución en salvia, igual que en la app.
5. **Given** el mismo filtro antes y después del rediseño, **When** se comparan los dos PDF, **Then** contienen exactamente los mismos registros, montos y totales.
6. **Given** el teléfono en modo avión, **When** el usuario exporta un PDF, **Then** el documento usa las mismas fuentes que con conexión.

---

### User Story 5 - Excel con formato cuidado y datos operables (Priority: P5)

El usuario exporta los reportes en Excel. Encuentra un bloque de encabezado (título, año, periodo y filtros), encabezados de columna resaltados en el color oscuro de la paleta, anchos de columna adecuados, montos con formato de moneda y en los colores de la paleta cuando corresponde, y totales destacados, sin perder la posibilidad de ordenar, filtrar y sumar.

**Why this priority**: Excel se usa para análisis posterior. El formato mejora la lectura, pero los datos ya son útiles hoy.

**Independent Test**: Exportar en Excel el detalle de un mes con 12 gastos, abrirlo en una hoja de cálculo y comprobar formato, colores y que las 12 filas y sus montos siguen siendo números operables.

**Acceptance Scenarios**:

1. **Given** un detalle exportado en Excel, **When** el usuario lo abre, **Then** los encabezados de columna van en negrita con texto blanco sobre `tinta` (no en azul) y ninguna columna aparece cortada (p. ej., "#####") con su contenido habitual.
2. **Given** la columna de montos, **When** el usuario selecciona varias celdas, **Then** la hoja las suma como números, con formato de dólares y dos decimales, y los negativos se ven en rojo ladrillo sin que cambie su valor.
3. **Given** una fila de total, **When** el usuario la mira, **Then** va en negrita con un borde superior.
4. **Given** el mismo filtro antes y después del rediseño, **When** se comparan los dos archivos, **Then** contienen las mismas filas, columnas de datos y valores.

---

### Edge Cases

- **Colores elegidos por el usuario**: los colores de categoría que el usuario eligió son datos suyos; se muestran tal cual y nunca se reemplazan. Solo cambian las categorías predeterminadas que conservan exactamente su color de fábrica (FR-010). Al editar una categoría cuyo color no está en la paleta sugerida, ese color se sigue mostrando como el elegido y se conserva al guardar, salvo que el usuario elija otro.
- **Restaurar o combinar respaldos con colores de fábrica antiguos**: se aplica la misma regla de FR-010. Un color elegido por el usuario nunca se pierde ni queda reemplazado por un color de fábrica.
- **Respaldo nuevo en un teléfono con la versión anterior**: se restaura sin errores, porque la versión del formato de datos no cambia. Las categorías predeterminadas llegan con sus colores nuevos, que son colores válidos para la versión anterior.
- **Ancho de pantalla**: en teléfonos en vertical de 360 pt a 430 pt, ninguna pantalla se desplaza horizontalmente ni tiene textos o montos superpuestos. Solo la tira de meses y un control segmentado que no cabe con sus textos completos se desplazan horizontalmente, y únicamente dentro de su propia fila. Tabletas y orientación horizontal quedan fuera de alcance.
- **Texto al 130 %**: en 360 pt de ancho, ninguna pantalla, diálogo ni hoja tiene textos cortados o superpuestos, desplazamiento horizontal ni botones inalcanzables. Las etiquetas de la barra inferior pueden pasar a dos líneas, pero nunca se recortan (D3). Por encima de 130 %, el texto de la app deja de crecer.
- **Montos grandes en la cifra protagonista** (p. ej., `$123.456,78` con texto al 130 %): la cifra se reduce lo necesario para caber en una línea, sin bajar del tamaño del nivel `total`, y nunca se corta. En filas y tablas los montos se ven siempre completos y pueden pasar a otra línea.
- **Textos largos**: descripciones, avisos, montos y totales se ven siempre completos. Solo pueden acortarse con "…" en una línea los nombres de categoría en gráficos y chips (si el nombre completo se ve en la leyenda o la lista de la misma pantalla) y el resumen de la fila "Filtros" (al abrirla se ven todos los valores completos).
- **Comparativas con muchos periodos**: con 4 o más meses o años comparados, cada barra identifica su periodo por texto y no solo por tono. Con 12 meses, el gráfico sigue sin desplazamiento horizontal.
- **Color de categoría claro**: si el color de una categoría es claro, el texto sobre él (chip activo) pasa a `tinta` para seguir siendo legible; el color de la categoría no cambia.
- **Filtros en un día sin registros**: los filtros se ocultan. Si había un filtro activo, se conserva como hoy y, al volver a un día con registros, la fila "Filtros" lo indica.
- **Filtros sin coincidencias**: si el día tiene registros pero ninguno coincide con los filtros, la fila "Filtros" sigue visible y se muestra una sola vez el mensaje vacío correspondiente (FR-028).
- **Barra de avance del presupuesto**: sin presupuesto en el mes, o con presupuesto y $0,00 de gastos proyectados en total, no hay barra (se muestra solo la cifra). El porcentaje es entero y truncado, y el color sigue los umbrales de los avisos de la spec 001: con 79,9 % se ve "79 %" en salvia; con 100,4 % se ve "100 %" con la barra en rojo ladrillo, igual que el aviso de superado (desde $100,01 sobre $100,00); con 135 % se ve "135 %" con la barra llena. La barra resume el mes completo; los avisos por categoría se siguen mostrando aparte aunque el total esté por debajo del 80 %.
- **Botón "Agregar gasto" anclado**: la lista se puede desplazar hasta que el último registro quede por encima del botón; el botón nunca tapa contenido de forma permanente.
- **Modo oscuro del teléfono**: la app (incluidos diálogos, hojas, splash y barra de estado) se sigue viendo en tema claro; no se agrega tema oscuro.
- **"Reducir movimiento" activado en el sistema**: no hay animaciones; la respuesta al toque es solo el cambio de fondo.
- **Fuente incluida no disponible** (caso excepcional): la app usa la serif o sans-serif del sistema y sigue funcionando; nunca queda en blanco ni bloqueada.
- **Mensajes de error y validación**: conservan su texto exacto y adoptan el nuevo estilo. Los dos mensajes de error al leer o guardar los datos del teléfono (spec 001) siguen en el diálogo nativo del sistema.
- **Reportes de una sola fila o sin descripción**: mantienen el mismo formato que los reportes completos.
- **Respaldos**: el archivo de respaldo no es un reporte; su contenido y formato no cambian, salvo lo que implique FR-010.

## Requirements *(mandatory)*

### Functional Requirements

**Alcance y no regresión**

- **FR-001**: Cambian solo la apariencia y la disposición. Ninguna funcionalidad, flujo, pantalla, campo, validación, cálculo, total, aviso ni regla de negocio de las specs 001 y 003 DEBE agregarse, quitarse o comportarse distinto. Ningún texto existente DEBE cambiar, salvo esta lista cerrada: (a) los mensajes de estado vacío de FR-028; (b) la nota gris "El catálogo aún no está confirmado." de Ajustes, que pasa a ser un aviso de advertencia con el mismo texto (FR-037); (c) los nombres de los segmentos del tipo de reporte, que pasan a "Resumen", "Comparativa" y "Detalle" (FR-036), mientras el título completo de cada reporte se mantiene en la vista previa y los exportados. Solo se agregan los textos que necesitan los elementos nuevos: la línea de avance del presupuesto (FR-017), la fila "Filtros" y su resumen (FR-019), el menú "Más opciones" (FR-031), el número de ítems de cada fila del catálogo (FR-031) y los nombres accesibles de los íconos (FR-015). Las únicas opciones que cambian son los colores que se ofrecen para las categorías (FR-009) y el color de fábrica de las predeterminadas (FR-010). El único dato derivado nuevo es el porcentaje de avance del presupuesto del mes (FR-017), calculado con los totales existentes y nunca guardado. Mostrar un texto en mayúsculas por el estilo `etiqueta` no cuenta como cambio de texto.
- **FR-002**: La estructura de los datos guardados y el formato del respaldo, incluida su versión (v2), NO DEBEN cambiar. Solo cambia el valor de color de las categorías predeterminadas de FR-010. Una instalación existente DEBE conservar todos sus gastos, categorías, ítems y presupuestos al actualizar. Los respaldos DEBEN seguir siendo intercambiables en ambos sentidos: uno generado antes se restaura en la versión nueva y uno generado con la versión nueva se restaura en la anterior. Ningún color elegido por el usuario DEBE cambiar.
- **FR-003**: Los reportes exportados DEBEN contener exactamente la misma información (registros, columnas de datos, montos, totales, año, periodo y filtros) que antes; solo cambia su presentación.
- **FR-004**: Se DEBE mantener la navegación: las mismas 5 pestañas (Día, Presupuesto, Dashboard, Reportes, Ajustes) con los mismos nombres y orden, las mismas pantallas y los mismos gráficos de barras propios. Las únicas reorganizaciones permitidas son: (a) la cifra protagonista arriba en Día, Presupuesto y Dashboard, con el total correspondiente mostrado una sola vez (FR-017); (b) los filtros plegados (FR-019); (c) "Agregar gasto" anclado al pie (FR-033); (d) la tira de meses y los controles segmentados (FR-018); (e) en Catálogo, tocar la fila abre sus ítems y las demás acciones pasan al menú "Más opciones" (FR-031); (f) el selector de año no se muestra en Ajustes (FR-016).
- **FR-005**: El rediseño se aplica a las 9 pantallas (confirmar catálogo, día, gasto, catálogo, ítems, presupuesto, dashboard, reportes y ajustes), al buscador "categoría › ítem" del formulario de gasto, a los diálogos de confirmación y hojas emergentes, a la barra inferior, a las cabeceras con el selector de año, al splash, al ícono de la app, a la barra de estado y a los reportes PDF y Excel.

**Guía visual única**

- **FR-006**: Una única guía visual DEBE definir la paleta, las familias tipográficas, la escala de texto, el espaciado, los radios, la elevación, los íconos, los estados y el movimiento. La usan las pantallas, los diálogos, el PDF y el Excel. Ninguna pantalla ni exportado DEBE definir colores, tamaños ni espacios propios.
- **FR-007**: La paleta base DEBE ser exactamente la de la Tabla 1. No hay azul en la interfaz: el azul marino y el azul de acento actuales desaparecen. El blanco puro solo se usa como fondo del PDF y como texto sobre `acento`, sobre `tinta` (encabezados del Excel) y sobre colores de categoría. Los tonos derivados (filas alternas, rampa de series) se obtienen mezclando un color base con `fondo` y se definen en la guía visual.

  **Tabla 1. Paleta base** (contrastes verificados con la fórmula de contraste de las pautas de accesibilidad web)

  | Token | Hex | Uso | Contraste |
  |-------|-----|-----|-----------|
  | `fondo` | `#FAF7F2` | Fondo de todas las pantallas ("papel"). | — |
  | `superficie` | `#FFFDF9` | Tarjetas, barra inferior, diálogos, hojas y campos. | — |
  | `superficieHundida` | `#F2ECE3` | Controles en reposo (segmentado, chips no seleccionados), insignias, fondo presionado y deshabilitado, encabezado de tabla del PDF. | — |
  | `tinta` | `#1F1B16` | Texto principal, cifras, chip o segmento seleccionado (relleno) y encabezados del Excel. | 16,0:1 sobre fondo |
  | `tintaSecundaria` | `#5E554B` | Texto secundario, etiquetas e íconos inactivos. | 6,8:1 sobre fondo |
  | `tintaTenue` | `#857A6E` | **Solo** texto e íconos deshabilitados e ícono de estados vacíos. | 3,6:1 sobre hundida |
  | `borde` | `#E8DFD3` | Bordes de tarjetas, separadores y línea de los totales (decorativos). | exento |
  | `bordeControl` | `#8F8273` | Borde de campos de formulario y de botones en contorno. | 3,5:1 sobre fondo |
  | `acento` | `#C2410C` | Terracota: relleno del botón principal, pestaña activa, enlaces de acción, indicador de carga. | Blanco encima 5,2:1; sobre fondo 4,9:1 |
  | `acentoOscuro` | `#9A3412` | Terracota como texto o ícono sobre `superficieHundida` o `acentoSuave`; botón principal presionado. | 6,2:1 sobre hundida; 5,9:1 sobre acentoSuave |
  | `acentoSuave` | `#F6E3D8` | Píldora detrás del ícono de la pestaña activa y fondo del aviso informativo. | — |
  | `exito` | `#4A6150` | Salvia oscuro: texto e íconos de "dentro del presupuesto", saldo libre ≥ 0 y disminución del gasto. | 6,3:1 sobre fondo |
  | `exitoRelleno` | `#5F7A61` | Salvia: **solo** barras y rellenos, nunca texto. | 4,4:1 sobre fondo; 4,0:1 sobre hundida |
  | `exitoSuave` | `#E3EAE1` | Fondo del aviso positivo (reservado: hoy ningún mensaje de la app lo usa). | Texto `exito` encima 5,5:1 |
  | `advertencia` | `#8A5A00` | Ocre: aviso del 80 % y aviso de catálogo sin confirmar. | 5,6:1 sobre fondo |
  | `advertenciaSuave` | `#F5E9CF` | Fondo del aviso de advertencia. | Texto `advertencia` encima 4,9:1 |
  | `error` | `#A8321E` | Rojo ladrillo: presupuesto superado, montos negativos, aumento del gasto y acciones destructivas. | 6,3:1 sobre fondo |
  | `errorSuave` | `#F6DEDA` | Fondo del aviso de error. | Texto `error` encima 5,2:1 |

- **FR-008**: El uso del color DEBE seguir estas reglas:
  - (a) El terracota (`acento`) aparece solo en el botón principal, la pestaña activa, los enlaces de acción, el indicador de carga, la línea del encabezado del PDF, el símbolo del splash y el ícono de la app. Nunca se usa como fondo de grandes áreas, como color de categoría ni como color de series.
  - (b) `acentoSuave` va solo detrás del ícono de la pestaña activa (nunca detrás de su etiqueta) y como fondo del aviso informativo. Sobre `acentoSuave` o `superficieHundida`, el terracota usado como texto o ícono se pinta en `acentoOscuro`, porque el terracota sobre `acentoSuave` no alcanza 4,5:1.
  - (c) Los colores de estado se usan solo con su significado: salvia para "dentro del presupuesto", saldo libre ≥ 0 y disminución del gasto; ocre para "atención" (80 % alcanzado, catálogo sin confirmar); rojo ladrillo para "excedido", montos negativos, aumento del gasto y acciones destructivas. Ningún otro elemento los usa.
  - (d) La única excepción a la paleta son los colores de categoría del usuario. Desaparece la excepción de los emojis de la barra inferior.
  - (e) Cuando un gráfico compara periodos (comparar meses, vista anual), cada periodo usa un tono de una rampa de `tinta`, del más claro (periodo más antiguo, con al menos 3:1 sobre el fondo) al más oscuro (más reciente). Con más de 3 periodos, cada barra muestra además una etiqueta corta del periodo (el nombre de la leyenda, abreviado) junto a su valor. Los gráficos por categoría siguen con los colores de categoría.
- **FR-009**: Al crear o editar una categoría, los colores que se ofrecen DEBEN ser los de la Tabla 2. Están armonizados con el papel y excluyen a propósito el terracota y el rojo ladrillo. El texto sobre un color de categoría DEBE ser blanco o `tinta`, el que más contraste tenga con ese color.

  **Tabla 2. Paleta sugerida para categorías**

  | Nombre | Hex | Categoría predeterminada | Color de fábrica anterior | Blanco encima |
  |--------|-----|--------------------------|---------------------------|---------------|
  | Salvia | `#4A6150` | necesarios | `#2E7D32` | 6,7:1 |
  | Ámbar | `#B45309` | no necesarios | `#EF6C00` | 5,0:1 |
  | Ciruela | `#7C5C8A` | pago de deudas | `#C62828` | 5,6:1 |
  | Pizarra | `#3D5A80` | servicios básicos | `#1565C0` | 7,1:1 |
  | Piedra | `#6B6259` | otros | `#546E7A` | 6,0:1 |
  | Petróleo | `#2F7470` | (libre) | — | 5,5:1 |

- **FR-010** *(D1)*: Las categorías predeterminadas DEBEN usar el color de la Tabla 2 en las instalaciones nuevas. En las instalaciones existentes y al restaurar o combinar respaldos, cada categoría predeterminada que conserve **exactamente** su color de fábrica anterior pasa a su color nuevo. Cualquier otro color se mantiene tal cual, y al combinar respaldos un color elegido por el usuario nunca se reemplaza por un color de fábrica. Este cambio no altera la versión del formato de datos ni del respaldo (FR-002).

**Tipografía**

- **FR-011**: La app DEBE usar dos familias incluidas en ella (como máximo 5 archivos de fuente, incluido el de íconos de FR-015) que funcionen sin conexión: **Fraunces** (serif; peso 600) para la cifra protagonista, los totales y los títulos de pantalla, e **Inter** (sans-serif; pesos 400, 500 y 600) para toda la interfaz operativa. El PDF usa las mismas familias (FR-040). El Excel conserva la fuente estándar de la hoja de cálculo.
- **FR-012**: El texto DEBE seguir la escala de la Tabla 3, en puntos a tamaño de texto del sistema 100 %. La escala crece con el ajuste del sistema hasta un tope del 130 %. Además:
  - El tamaño mínimo visible es 12 pt (solo en `etiqueta`) y ningún texto de contenido baja de 14 pt.
  - Los montos de filas, tablas y columnas usan cifras tabulares (dígitos del mismo ancho), van alineados a la derecha y siempre con formato `$1.234,56`.
  - Entre niveles consecutivos que se usan juntos hay dos diferencias visibles: tamaño y además familia, peso o color (p. ej., `cuerpo` en `tinta` frente a `secundario` en `tintaSecundaria`). Los niveles de cifras (`cifraProtagonista`, `total`) se distinguen de los títulos por ir dentro de una tarjeta bajo un rótulo `etiqueta`, de modo que ningún título se confunde con una cifra ni con el título siguiente.
  - Los títulos largos se reparten en líneas equilibradas, sin palabras huérfanas, cuando el sistema lo permite.
  - La cifra protagonista es una sola por pantalla. Si no cabe en una línea, se reduce sin bajar del tamaño de `total`; esa reducción no cuenta como un nivel nuevo.

  **Tabla 3. Escala tipográfica**

  | Nivel | Familia y peso | Tamaño / interlineado (pt) | Uso |
  |-------|----------------|----------------------------|-----|
  | `cifraProtagonista` | Fraunces 600 | 40 / 44 | La cifra principal de Día, Presupuesto y Dashboard. |
  | `tituloPantalla` | Fraunces 600 | 28 / 34 | Cabecera de cada pantalla. |
  | `total` | Fraunces 600 | 22 / 28 | Totales de tarjetas y tablas. |
  | `tituloSeccion` | Inter 600 | 17 / 24 | "Resumen del día", "Registros", etc. |
  | `cuerpo` | Inter 400 (500 para cifras en filas) | 16 / 24 | Filas, campos y botones. |
  | `secundario` | Inter 400 | 14 / 20 | Descripciones, ayudas y notas. |
  | `etiqueta` | Inter 500, MAYÚSCULAS, espaciado entre letras +0,6 | 12 / 16 | Rótulos de grupo ("TIPO", "PERIODO"), rótulo de la cifra protagonista e insignias. En la barra inferior, sin mayúsculas. |

**Espaciado, forma e íconos**

- **FR-013**: Todo espaciado DEBE salir de la escala `4 · 8 · 12 · 16 · 20 · 24 · 32 · 48` pt (y 0), con estas medidas fijas: margen lateral de pantalla 20; entre secciones 32; de título de sección a su contenido 12; de rótulo de grupo a sus controles 8; entre chips 8; relleno interno de tarjeta 16 (20 en la tarjeta de la cifra protagonista). Las filas de lista miden al menos 56 de alto, con un separador `borde` de 1 px que empieza alineado con el texto, no con el borde.
- **FR-014**: Los radios DEBEN ser 8 (insignias), 12 (botones, campos, segmentado y avisos), 16 (tarjetas, diálogos y hojas) y totalmente redondeados (chips e indicador de la pestaña activa). Un elemento dentro de otro usa un radio igual al exterior menos el relleno (radios concéntricos). Las tarjetas son `superficie` sobre `fondo`, con borde de 1 px `borde` y sin sombra. Solo los diálogos y las hojas emergentes llevan sombra, una sola, suave, cálida y difusa. No hay degradados, desenfoques ni efectos de vidrio.
- **FR-015**: La app DEBE usar un único juego de íconos de línea: trazo uniforme (≈ 1,75), tamaño 24 (20 dentro de botones), en `tintaSecundaria`, y en `acento` cuando están activos (en `acentoOscuro` cuando van sobre `acentoSuave` o `superficieHundida`, según FR-008b). Se eliminan los emojis de la barra inferior y todos los caracteres de texto usados como ícono (◀ ▶ ↑ ↓ ← ℹ ✓ ✕). Cada ícono interactivo DEBE tener un nombre accesible en español.

**Componentes**

- **FR-016**: **Cabecera de pantalla.** El título va a la izquierda en `tituloPantalla`. El selector de año va a la derecha como "‹ 2026 ›", con íconos de línea, la misma caja táctil a ambos lados y 20 pt de margen. La flecha sin destino se ve deshabilitada. El selector de año se muestra en Día, Presupuesto, Dashboard y Reportes, y no en Ajustes (D2). Las pantallas apiladas (Catálogo, Ítems, Gasto, Confirmar catálogo) siguen sin mostrarlo, como hoy.
- **FR-017**: **Cifra protagonista.** Día, Presupuesto y Dashboard DEBEN mostrar arriba una tarjeta con un rótulo en `etiqueta` y la cifra en `cifraProtagonista`, en `tinta`. Los rótulos reutilizan textos existentes: "Total del día" en Día, "Total real" (gasto real del mes) en Presupuesto y "Total del periodo" en Dashboard. Ese total se muestra una sola vez en la pantalla: en Día, la línea de detalle del total del día (número de gastos y reposiciones) acompaña a la cifra. En Presupuesto, si el mes tiene presupuesto con gastos proyectados mayores que $0,00, la tarjeta añade una barra fina de avance y la línea `secundario` "NN % del presupuesto de <mes>". El porcentaje es el gasto real del mes dividido entre el total de gastos proyectados del mes, expresado como entero truncado. La barra va en `exitoRelleno` por debajo del 80 %, en `advertencia` desde el 80 % y en `error` cuando supera el 100 %, los mismos umbrales que los avisos de la spec 001. Ninguna otra pantalla muestra barra de avance.
- **FR-018**: **Selectores.** La cuadrícula de 12 chips de mes DEBE reemplazarse por una sola tira horizontal desplazable (Ene … Dic) en Presupuesto, Dashboard ("Comparar meses") y Reportes. Al abrirse, la tira muestra centrado el mes elegido; en "Comparar meses", el más reciente de los elegidos. En "Comparar meses" la tira admite selección múltiple. Los periodos (Día / Semana / Mes en Dashboard; Día / Semana / Mes / Rango de meses / Año en Reportes) y el tipo de reporte (3 opciones) se eligen con un control segmentado único: fondo `superficieHundida` y segmento activo en `tinta`. Si las opciones no caben con su texto completo, el control se desplaza horizontalmente dentro de su fila; nunca corta ni abrevia textos.
- **FR-019**: **Filtros plegados.** En Día (categoría y reposición) y en Reportes (periodo, mes o fechas, categoría y reposición), los filtros DEBEN aparecer plegados al abrir la pantalla, en una fila "Filtros" que resume en una línea los valores activos separados por " · ". Ejemplos: "Todos los tipos · Gastos y reposiciones" en Día; "Mes · Diciembre · Todos los tipos · Gastos y reposiciones" en Reportes. En el resumen, la categoría se nombra como "Todos los tipos", el nombre de la categoría elegida o "N tipos" si hay varias. La reposición se nombra como "Gastos y reposiciones" (opción "Todos"), "Solo gastos" o "Solo reposiciones". Al tocar la fila se abren los chips y selectores actuales sin quitar ninguna opción. Cuando algún filtro no está en "Todos", la fila lo indica con un marcador visible además del texto. Si el resumen no cabe en una línea, se acorta con "…".
- **FR-020**: **Totales.** Los totales DEBEN ir en `total` (Fraunces 600), en `tinta` o en el color que corresponda según FR-021, con una línea superior de 1 px `borde`. En Excel, el total va en negrita con borde superior (FR-041).
- **FR-021**: **Colores de montos.** Los montos negativos (p. ej., la diferencia del presupuesto) DEBEN conservar su formato con signo menos (`-$45,00`) y mostrarse en `error`, en pantalla, PDF y Excel (en Excel con el estilo de la celda, sin cambiar su valor). El cero (`$0,00`) se ve como un monto normal. Excepciones que conservan su significado actual: (a) en la comparativa entre meses (dashboard, PDF y Excel), un aumento del gasto va en `error` y una disminución en `exito`; (b) el saldo libre va en `error` si es negativo y en `exito` si es cero o positivo.
- **FR-022**: **Listas y tablas.** Las listas y tablas (día, presupuesto, dashboard, catálogo, ítems y vista previa de reportes) DEBEN tener encabezados de columna diferenciados del contenido, filas que siguen FR-013 y montos alineados a la derecha según FR-012. Los rótulos de grupo ("TIPO", "REPOSICIÓN", "PERIODO") van en `etiqueta`. Las insignias ("Predeterminado", "Reposición") van en `etiqueta` sobre `superficieHundida` con texto `tintaSecundaria` y radio 8, nunca en terracota.
- **FR-023**: **Jerarquía de botones.** Cada pantalla DEBE tener como máximo un botón relleno visible a la vez: "Agregar gasto" (Día); "Crear presupuesto", o "Editar presupuesto" si el mes ya tiene uno, y "Guardar presupuesto" durante la edición (Presupuesto); "Exportar PDF" (Reportes); "Generar respaldo" (Ajustes); "Agregar tipo de gasto" o, con el formulario abierto, "Guardar" (Catálogo); "Agregar ítem" o, con el formulario abierto, "Guardar" (Ítems); "Guardar" (Gasto); "Confirmar catálogo" (Confirmar catálogo). El Dashboard no tiene botón relleno. Las demás acciones van en contorno, como texto o dentro de un menú. Las acciones destructivas van como texto en `error`, con contorno `error` solo dentro de los diálogos de confirmación.
- **FR-024**: **Estados.** Todos los botones, chips, segmentos, filas tocables y opciones de menú DEBEN seguir la Tabla 4.

  **Tabla 4. Estados**

  | Estado | Aspecto |
  |--------|---------|
  | Reposo (chip o segmento) | Fondo `superficieHundida`, texto `tinta`, sin borde. |
  | Seleccionado (chip o segmento) | Fondo `tinta`, texto `fondo`. En filtros por categoría, fondo del color de la categoría con texto según FR-009. |
  | Botón principal | Fondo `acento`, texto blanco, Inter 600. |
  | Botón secundario | Contorno de 1 px `bordeControl`, texto `tinta`. |
  | Botón destructivo | Texto `error` (contorno `error` solo dentro de diálogos de confirmación). |
  | Presionado | Escala al 97 % y fondo un paso más oscuro en 150 ms o menos: `acentoOscuro` en el botón principal y `superficieHundida` en botones secundarios, filas y opciones de menú. En chips y segmentos en reposo, que ya usan ese fondo, basta la escala. |
  | Deshabilitado | Fondo `superficieHundida`, texto e ícono `tintaTenue`, sin reacción al tocar. Nunca más contrastado que el estado activo. |
  | Cargando | Indicador en `acento` junto al texto, que no cambia. |

- **FR-025**: Todo botón, chip, segmento, fila tocable, flecha y opción de menú DEBE tener un área tocable de al menos 48 × 48 pt, que puede incluir margen invisible alrededor de su forma visible.
- **FR-026**: **Movimiento.** Solo hay transiciones en la respuesta al toque y al abrir o cerrar filtros, menús, diálogos y hojas. Duran de 150 a 250 ms y animan solo la opacidad y la posición, más la escala del estado presionado. Nada se anima al abrir la app. Si el sistema pide "reducir movimiento", no hay animaciones.
- **FR-027**: **Avisos.** Los avisos DEBEN mostrarse con el fondo suave de su estado, el ícono de línea del estado, radio 12 y un estilo común por tipo:
  - advertencia (80 % alcanzado, catálogo sin confirmar) y error (presupuesto superado, incluido "sin proyectado"): texto en el color del estado;
  - informativo (mes sin presupuesto): fondo `acentoSuave`, texto `tinta` e ícono `acentoOscuro`.
  
  Los mensajes de error junto a los campos van en `error` con ícono.
- **FR-028**: **Estados vacíos.** Cada estado vacío DEBE mostrar un ícono de línea grande (48) en `tintaTenue` y una frase propia del contexto. Si la acción natural no está ya visible en la pantalla, se ofrece como botón secundario; en las pantallas actuales siempre lo está, así que ningún estado vacío agrega botones. Un mismo mensaje vacío NO DEBE aparecer más de una vez en una pantalla. Los textos son los de la Tabla 5.

  **Tabla 5. Estados vacíos**

  | Dónde | Cuándo | Texto |
  |-------|--------|-------|
  | Día | El día no tiene registros. Se ocultan los filtros y el resumen por tipo; la cifra muestra $0,00. | "Aún no registras gastos este día." *(nuevo)* |
  | Día | Hay registros, pero ninguno coincide con los filtros. | "No hay datos disponibles para este periodo" *(actual)* |
  | Presupuesto | El mes no tiene filas que mostrar. | "No hay datos disponibles para este periodo" *(actual)* |
  | Dashboard | El periodo elegido no tiene movimientos. Se muestra una sola vez, en lugar de los mensajes de "Total por tipo" y "N.º de gastos y reposiciones por tipo"; la cifra muestra $0,00. | "Sin movimientos en este periodo." *(nuevo)* |
  | Dashboard, "Comparar meses" | Los meses elegidos no tienen datos. | "No hay datos disponibles para este periodo" *(actual)* |
  | Dashboard, "Vista anual" | Ningún año comparado tiene datos. | "Sin movimientos en este año." *(nuevo)* |
  | Reportes, vista previa | El periodo y los filtros no tienen datos. | "No hay datos disponibles para este periodo" *(actual; igual que al intentar exportar sin datos)* |
  | Ítems | La categoría no tiene ítems; el botón "Agregar ítem" ya está visible. | "No hay ítems disponibles" *(actual, spec 003)* |

  Los demás textos informativos ("Selecciona al menos dos meses para comparar.", "Sin avisos para este mes.", "No hay años anteriores con datos para comparar.", "No hay ítems disponibles para esta categoría") se conservan tal cual, con estilo `secundario`.
- **FR-029**: **Barra inferior.** Fondo `superficie`, borde superior `borde`, íconos de línea y etiquetas en el tamaño de `etiqueta` sin mayúsculas. La pestaña activa lleva el ícono en `acentoOscuro` sobre una píldora `acentoSuave` y la etiqueta en `acento`; las inactivas van en `tintaSecundaria`. Ninguna etiqueta se corta: con el texto agrandado puede ocupar dos líneas (D3).
- **FR-030**: **Diálogos y hojas.** Los diálogos de confirmación existentes (eliminar gasto, categoría, ítem o presupuesto, restaurar respaldo y los demás de las specs 001 y 003) DEBEN mostrarse sobre `superficie` con radio 16 y sombra suave, conservando exactamente sus textos, sus botones, su orden y su resultado. La acción destructiva va en `error`. Igual que hoy, el diálogo solo se cierra con uno de sus botones: el botón atrás de Android y tocar fuera no lo cierran ni ejecutan nada, y "Cancelar" no ejecuta la acción. Excepción: los dos mensajes de error al leer o guardar los datos del teléfono siguen en el diálogo nativo.
- **FR-031**: **Filas del catálogo.** Cada fila DEBE mostrar el punto de color, el nombre en `cuerpo` 500, la insignia "Predeterminado" siempre debajo del nombre junto a la descripción, el número de ítems a la derecha ("1 ítem", "N ítems") y un único control: el botón "Más opciones" (⋯). Tocar la fila abre sus ítems. El menú "Más opciones" contiene Editar, Subir, Bajar y Eliminar. Subir aparece deshabilitado en la primera fila y Bajar en la última. Eliminar sigue pidiendo la confirmación actual y aplicando los bloqueos de la spec 003. En la pantalla de Ítems, cada fila conserva sus acciones Editar (secundaria) y Eliminar (destructiva) con el nuevo estilo.
- **FR-032**: **Campos de formulario.** Los formularios (gasto, categoría, ítem y presupuesto) DEBEN compartir el mismo campo: fondo `superficie`, borde `bordeControl`, radio 12 y 48 pt de alto, con la etiqueta encima en `secundario` 500 y el error debajo en `error` con ícono. Los marcadores de posición van en `tintaSecundaria`.

**Reglas por pantalla** (se conservan todas las funciones, opciones y flujos de las specs 001 y 003; cambian la disposición y la jerarquía)

- **FR-033**: **Día.** De arriba abajo: la navegación de fecha ("‹ fecha ›", y "Hoy" en contorno cuando corresponde); la tarjeta de cifra protagonista "Total del día" con su línea de detalle; "Resumen del día" por categoría, sin repetir el total; y "Registros", con la fila "Filtros" plegada encima de la lista. "Agregar gasto" es el único botón relleno, anclado al pie sobre la barra inferior y siempre visible. Si el día no tiene registros, se aplica la Tabla 5. Cada registro conserva su acción "Eliminar" como texto destructivo.
- **FR-034**: **Presupuesto.** Tira de meses en una línea; tarjeta de cifra protagonista "Total real" con la barra de avance de FR-017; el aviso "Este mes está sin presupuesto: se muestran solo los gastos reales." con el estilo informativo; los avisos por categoría; la tabla "Proyectado frente a real" (o "Gasto real por tipo" sin presupuesto), sin repetir el total real; e "Ingresos, ahorros e inversiones". Botones según FR-023: "Eliminar presupuesto" va como texto destructivo y "Cancelar" en contorno.
- **FR-035**: **Dashboard.** Arriba, el control segmentado Día / Semana / Mes con la navegación del periodo ("‹ periodo ›") y luego la tarjeta de cifra protagonista "Total del periodo". Debajo siguen las secciones actuales en su orden: total por tipo (sin repetir el total), número de gastos y reposiciones, avisos de presupuesto (la nota "Mes sin presupuesto" pasa al estilo informativo), comparar meses (tira con selección múltiple) y vista anual. Los estados vacíos siguen la Tabla 5. Las barras siguen siendo propias, con los colores de categoría o la rampa de FR-008(e).
- **FR-036**: **Reportes.** El tipo de reporte se elige con un control segmentado de 3 opciones, "Resumen", "Comparativa" y "Detalle", que caben siempre en una línea. Los títulos completos ("Resumen por tipo y periodo", "Comparativa entre meses", "Detalle de registros") se mantienen sin cambios en la vista previa, el PDF y el Excel. Los filtros se pliegan en la fila "Filtros", cuyo resumen incluye el periodo y el mes. En un teléfono de 360 × 780 pt con el texto al 100 %, el comienzo de la vista previa se ve sin desplazarse. "Exportar PDF" es el botón relleno y "Exportar Excel" va en contorno. Mientras se genera un archivo, ambos botones se ven deshabilitados y el pulsado muestra el indicador de carga junto a su texto, sin cambiarlo. Al terminar o fallar, ambos vuelven a su estado normal.
- **FR-037**: **Ajustes.** Un solo botón relleno: "Generar respaldo". "Restaurar respaldo" y "Abrir catálogo" van en contorno. Si el catálogo no está confirmado, se muestra un aviso de advertencia con el texto "El catálogo aún no está confirmado." y la acción "Revisar y confirmar catálogo" en contorno, que reemplaza a la nota gris y al botón relleno actuales. Los textos explicativos del respaldo se conservan con estilo `secundario`. No se muestra el selector de año (FR-016).
- **FR-038**: **Catálogo, Ítems, Gasto y Confirmar catálogo.** Aplican la guía visual, los campos de FR-032 y los estados de FR-024. Catálogo sigue FR-031. El buscador "categoría › ítem" de Gasto conserva su comportamiento y sus mensajes (spec 003) con el nuevo estilo. Los botones rellenos son los de FR-023.
- **FR-039**: **Splash, ícono y barra de estado.** El splash tiene fondo `fondo` (crema) con el símbolo actual en `acento`. El ícono de la app conserva su dibujo y adopta los colores crema y terracota, sin logotipo nuevo. La barra de estado muestra texto oscuro sobre fondo claro en todas las pantallas. Igual que hoy, la app se ve en tema claro aunque el teléfono esté en modo oscuro.

**Reportes PDF y Excel**

- **FR-040**: **PDF.** Cada PDF DEBE tener:
  - fondo blanco (para imprimir);
  - un encabezado con el nombre de la app ("HomePaymentControl") en Fraunces y una línea fina `acento`, más el título del reporte, el año, el periodo y los filtros;
  - títulos en Fraunces y tablas en Inter con cifras tabulares;
  - encabezado de tabla en `tinta` sobre `superficieHundida`, que se repite en cada página;
  - filas alternas en un tono derivado del fondo, sin filas cortadas entre páginas;
  - totales en Fraunces con línea superior `borde`;
  - colores de montos según FR-021;
  - un pie con la fecha de generación, sin número de página, para que el PDF sea idéntico en Android e iOS;
  - las fuentes incluidas en el propio archivo, para que se vea igual sin conexión (D4).
- **FR-041**: **Excel.** Cada Excel DEBE conservar la fuente estándar de la hoja de cálculo y tener un bloque de encabezado (título en negrita, año, periodo y filtros). Los encabezados de columna van en negrita con texto blanco sobre `tinta`. Los anchos de columna se ajustan al contenido habitual. Los montos se guardan como números con formato de dólares y dos decimales, y en los colores de FR-021 mediante el estilo de la celda. Las filas de total van en negrita con borde superior. Los valores de las celdas no cambian.
- **FR-042**: PDF y Excel DEBEN mantener todos los textos en español de Ecuador y los montos en formato `$1.234,56`.

**Accesibilidad**

- **FR-043**: El texto DEBE cumplir el nivel AA de contraste (≥ 4,5:1, o ≥ 3:1 en texto de 18 pt o más, o de 14 pt o más en negrita). Los elementos no textuales que transmiten información DEBEN tener ≥ 3:1 con su fondo: bordes de campos y botones en contorno, barras de gráficos en tonos de la paleta (incluido el tono más claro de la rampa), barra de avance frente a su fondo, íconos de aviso e indicador de carga. Quedan exentos los separadores y bordes decorativos, y las barras pintadas con el color de una categoría. El texto sobre un color de categoría sigue FR-009. El texto deshabilitado queda exento del mínimo de contraste (como en las pautas de accesibilidad), pero mantiene ≥ 3:1 con su fondo. Hasta el 130 % de tamaño de texto, nada se corta ni se superpone.
- **FR-044**: El significado de los avisos NO DEBE depender solo del color: cada aviso incluye su texto y su ícono.
- **FR-045**: Con lector de pantalla (TalkBack o VoiceOver), sin cambiar ningún texto visible:
  - los títulos de pantalla y de sección se anuncian como encabezados;
  - la cifra protagonista, cada total y cada aviso se leen como un solo elemento que combina etiqueta y monto (p. ej., "Total del día: $45,00");
  - cada ícono interactivo tiene un nombre en español;
  - el menú "Más opciones" anuncia la categoría a la que pertenece (p. ej., "Más opciones de otros");
  - la fila "Filtros" anuncia su resumen y si está abierta o plegada;
  - el control segmentado anuncia la opción seleccionada.

### Key Entities

- **Guía visual de la aplicación**: único lugar donde se definen la paleta, las familias tipográficas, la escala de texto, el espaciado, los radios, la elevación, los íconos, los estados y el movimiento. La usan las pantallas, el PDF y el Excel. No es un dato del usuario ni se guarda en sus datos o respaldos.
- **Paleta sugerida de categorías**: los 6 colores que se ofrecen al crear o editar una categoría (Tabla 2). Forma parte de la guía visual.
- **Categoría** (specs 001 y 003): su estructura no cambia. Solo cambia el color de fábrica de las 5 categorías predeterminadas, y el color guardado solo se actualiza si sigue siendo el de fábrica anterior (FR-010).
- No se agregan entidades de datos.

## Success Criteria *(mandatory)*

Todos los criterios se comprueban usando la app y los archivos exportados, sin leer código, con ayuda de la **tarjeta de referencia**: una página, impresa o en pantalla, con los colores de la Tabla 1 y los tonos derivados que se usan, la paleta sugerida de categorías, una muestra de los 7 niveles de texto y el juego de íconos. SC-001 a SC-033 corresponden, en el mismo orden, a los criterios sí/no del pre-spec.

### Measurable Outcomes

**Identidad y color**

- **SC-001**: Las 9 pantallas, los diálogos y las hojas tienen fondo crema; ninguna tiene fondo blanco ni gris.
- **SC-002**: No aparece ningún azul en la interfaz, salvo en colores de categoría.
- **SC-003**: El terracota aparece solo en el botón principal, la pestaña activa, los enlaces de acción y el indicador de carga (y, fuera de las pantallas, en el splash, el ícono y la línea del encabezado del PDF).
- **SC-004**: Todo color visible en pantallas, diálogos, hojas, PDF y Excel figura en la tarjeta de referencia, salvo los colores de categoría y los dos diálogos nativos de error de datos.
- **SC-005**: Ningún color de la paleta sugerida de categorías es igual al terracota ni al rojo de error.

**Tipografía y jerarquía**

- **SC-006**: Día, Presupuesto y Dashboard muestran una cifra en serif grande que es el texto más grande de la pantalla.
- **SC-007**: Los títulos de pantalla están en serif y los títulos de sección en sans-serif, y se distinguen a simple vista.
- **SC-008**: En toda la app hay como máximo 7 tamaños de texto distintos, todos presentes en la tarjeta de referencia (la reducción de la cifra protagonista de FR-012 no cuenta como tamaño nuevo).
- **SC-009**: En listas y tablas, los montos están alineados a la derecha y sus dígitos quedan en columna.
- **SC-010**: Con el texto del sistema al 130 % en un teléfono de 360 pt de ancho, ningún texto se corta ni se superpone en las 9 pantallas, los diálogos y las hojas.
- **SC-011**: Ninguna etiqueta de la barra inferior se ve cortada, ni al 100 % ni al 130 % (puede ocupar dos líneas).

**Componentes**

- **SC-012**: Cada pantalla muestra como máximo un botón relleno visible.
- **SC-013**: El selector de mes ocupa una sola línea en Presupuesto, Dashboard y Reportes.
- **SC-014**: Día / Semana / Mes en el Dashboard, el periodo de Reportes y el tipo de reporte se eligen con un control segmentado único.
- **SC-015**: No queda ningún emoji ni carácter de texto usado como ícono (◀ ▶ ↑ ↓ ← ℹ ✓ ✕) en la interfaz.
- **SC-016**: Todos los íconos tienen el mismo grosor de línea.
- **SC-017**: Cada fila del catálogo muestra como máximo un control además de la propia fila (el menú ⋯).
- **SC-018**: La insignia "Predeterminado" está en la misma posición en todas las filas del catálogo.
- **SC-019**: Las flechas del selector de año están a la misma distancia del borde y tienen el mismo tamaño.

**Estados**

- **SC-020**: Todo control deshabilitado se ve más apagado que uno activo, nunca más resaltado.
- **SC-021**: La pestaña activa se reconoce sin leer su texto, por su color y su indicador.
- **SC-022**: Al apoyar el dedo en un botón, chip o fila tocable, la respuesta se nota antes de soltarlo.
- **SC-023**: En un día sin registros aparece un solo mensaje vacío y no se muestran los filtros.
- **SC-024**: Ninguna pantalla muestra el mismo mensaje de "sin datos" más de una vez.
- **SC-025**: En Ajustes, el catálogo sin confirmar se muestra como aviso de advertencia destacado y no como nota gris.
- **SC-026**: Los avisos de 80 % y de presupuesto superado se distinguen también por ícono y texto, no solo por color.

**Densidad**

- **SC-027**: En Reportes, en un teléfono de unos 360 × 780 pt con el texto al 100 %, la vista previa se ve sin desplazarse.
- **SC-028**: En Día, el botón "Agregar gasto" está siempre visible sin desplazarse.
- **SC-029**: Los filtros plegados muestran en una línea qué filtro está activo.

**Paridad funcional y datos**

- **SC-030**: Se pueden hacer exactamente las mismas acciones que antes (registrar, editar, eliminar, filtrar, presupuestar, comparar, exportar, respaldar, restaurar y gestionar el catálogo y los ítems), sin que falte ninguna opción, y el 100 % de los escenarios de validación de las specs 001 y 003 dan los mismos resultados y mensajes (salvo los textos de FR-001).
- **SC-031**: Un teléfono con datos de la versión anterior conserva el 100 % de sus gastos, categorías, ítems y presupuestos tras actualizar, y un respaldo generado antes se restaura sin errores.
- **SC-032**: Para una misma muestra de datos y filtros, los PDF y Excel generados antes y después del rediseño tienen el 100 % de los mismos registros, columnas, montos y totales, en español y con formato `$1.234,56`.
- **SC-033**: Con el teléfono en modo avión, la app (incluidas sus fuentes) y los PDF que genera se ven igual que con conexión.

**Percepción y rapidez**

- **SC-034**: En una prueba con al menos 10 personas, cada una ve con los mismos datos de ejemplo las pantallas Día, Presupuesto, Dashboard y Reportes y un PDF de resumen, primero en la versión actual (azul marino) y luego en la rediseñada. Responde dos preguntas sobre la rediseñada: "¿Qué tan cuidada y actual se ve?" (nada / poco / bastante / muy) y "¿Enviarías este PDF a tu contador o a tu familia?" (sí / no). Al menos el 80 % elige "bastante" o "muy" y al menos el 80 % responde "sí".
- **SC-035**: El tiempo para registrar un gasto sigue siendo menor a 30 segundos (SC-001 de la spec 001); el rediseño no lo empeora.
- **SC-036**: Al menos 9 de cada 10 usuarios de prueba identifican correctamente, en menos de 5 segundos, el total del día en Día, el gasto real del mes en Presupuesto y el total de un reporte PDF.

## Assumptions

- **D1, resuelta en Clarifications (2026-12-01)**: se migran solo las categorías predeterminadas con su color de fábrica intacto, sin subir la versión del formato (FR-002, FR-010). Esto reemplaza la estimación del pre-spec de pasar a v3.
- **D2, resuelta en Clarifications (2026-12-01)**: el selector de año se oculta en Ajustes (FR-016).
- **Decisiones abiertas del pre-spec, adoptadas provisionalmente** con la recomendación del pre-spec. Se pueden confirmar o cambiar en `/speckit-clarify`.
  - **D3**: con el texto al 130 %, una etiqueta de la barra inferior puede pasar a dos líneas antes que cambiar su texto.
  - **D4**: el PDF incluye las fuentes Fraunces e Inter, aunque pese más, porque es la cara de la app ante la familia y el contador.
- **Decisiones tomadas al redactar** (valores por defecto razonables; confirmables en `/speckit-clarify`):
  - Los rótulos de la cifra protagonista reutilizan los textos de total existentes ("Total del día", "Total real", "Total del periodo") en lugar de textos nuevos como "GASTADO HOY", que además sería incorrecto al navegar a otro día.
  - En Reportes, "Exportar PDF" es el botón relleno y "Exportar Excel" va en contorno.
  - El mensaje genérico "No hay datos disponibles para este periodo" se mantiene donde aparece una sola vez por pantalla. Solo hay textos nuevos donde el pre-spec los da (Día y periodo del Dashboard) o donde hacen falta para no repetir un mensaje (vista anual del Dashboard).
  - El aviso de catálogo sin confirmar conserva el texto actual de la nota.
  - "La vista previa se ve sin desplazarse" se mide con el texto al 100 %.
  - El porcentaje de avance se trunca para que el texto nunca contradiga el color de la barra en el umbral del 80 %.
  - Las filas de Ítems conservan sus dos acciones visibles; el pre-spec solo pide el menú ⋯ en Catálogo.
  - Las pantallas son 9, no 8 como dice el pre-spec, porque la spec 003 agregó Ítems.
  - La prueba con usuarios (SC-034) se adapta del criterio anterior a la nueva intención ("cuidada y actual", "serio aunque cálido").
- **Restricciones para el plan**: sin dependencias nuevas si es posible. Las fuentes se incluyen como archivos (licencia OFL) y se cargan con lo que el proyecto ya tiene, y los íconos se toman de un juego ya disponible en el proyecto. Cualquier otra dependencia se justifica en el plan (Principio I). La librería de Excel con estilos, incorporada en la versión anterior de esta spec, se mantiene.
- La app sigue sin conexión: las fuentes van dentro de la app y del PDF (Principios I y V).
- La aplicación no tiene servidor; "la API" se entiende como los formatos de archivo ya definidos (datos guardados, respaldo y contenido de los exportados), que no cambian salvo FR-010.
- El nombre de la aplicación sigue siendo "HomePaymentControl".
- **Fuera de alcance**:
  - cualquier función, cálculo, aviso, reporte, columna o regla de negocio nueva, o la retirada de alguna existente (salvo el porcentaje de avance de FR-017, que es solo de presentación);
  - tema oscuro, tabletas, orientación horizontal y versión web;
  - ilustraciones, mascotas, animaciones decorativas, sonidos y vibración;
  - un logotipo nuevo (solo cambian los colores del ícono actual);
  - personalizar la apariencia desde Ajustes (temas, tamaños, acento);
  - fuentes propias en Excel;
  - cambiar textos fuera de lo indicado en FR-001;
  - reescribir la navegación o la estructura de pestañas;
  - una revisión completa de accesibilidad con lector de pantalla más allá de FR-045.

## Relación con otras specs

**Con la versión anterior de esta spec (2026-11-27)**. Esta reescritura reemplaza:

| Antes | Ahora |
|-------|-------|
| Ningún texto cambia (FR-001) | Excepción acotada (FR-001) |
| Mismo orden de los elementos (FR-004) | Reorganización permitida (FR-004) |
| Emojis en la barra inferior (FR-004a/FR-006) | Íconos de línea (FR-015) |
| Azul marino y grises neutros (FR-005) | Paleta "Cuaderno cálido" (FR-007) |
| Series en tonos de azul marino (FR-006) | Rampa de `tinta` (FR-008) |
| Fuente del sistema y 5 niveles (FR-007) | Fraunces e Inter incluidas, 7 niveles (FR-011, FR-012) |
| 6 valores de espaciado (FR-008) | 8 valores (FR-013) |
| Total azul marino con línea azul marino (FR-011) | Total en Fraunces `tinta` con línea `borde` (FR-020) |
| Estados con opacidad del 75 % y acento azul (FR-012) | Estados de la Tabla 4 (FR-024) |
| Excel con encabezados azul marino (FR-015) | Encabezados en `tinta` (FR-041) |
| Área táctil de 44 pt (FR-017) | 48 pt (FR-025) |
| Splash azul marino (FR-022) | Splash crema con símbolo terracota (FR-039) |

Se conservan, reescritas aquí, las reglas de colores de montos, la información de los exportados, el tope del 130 %, el PDF sin número de página y con encabezados repetidos, los diálogos propios, los estilos del Excel, el estado de espera al exportar, el tema claro único y el mínimo de lector de pantalla.

**Con la spec 001.** No hay cambio funcional, pero sí dos efectos de presentación:

- **FR-024 de 001** (modificación confirmada en Clarifications, 2026-12-01): en el Dashboard, el periodo vacío muestra "Sin movimientos en este periodo." y la vista anual vacía "Sin movimientos en este año.", en lugar de "No hay datos disponibles para este periodo". El mensaje al intentar exportar sin datos y los demás usos conservan ese texto.
- **FR-001 de 001** ("mostrar en todo momento el año seleccionado"; precisión confirmada en Clarifications, 2026-12-01): queda precisado como "visible en todas las pantallas donde el año filtra datos" (Día, Presupuesto, Dashboard y Reportes). El selector deja de mostrarse en Ajustes (D2), igual que ya ocurre en las pantallas apiladas.

La barra de avance usa los mismos umbrales de FR-020 de 001.

**Con la spec 003.** No hay cambio funcional. El formato de datos y respaldo sigue en v2; solo cambia el color guardado de las categorías predeterminadas que conservan su color de fábrica (FR-010).

**`specs/README.md`**: refleja que la 002 fue reescrita y está pendiente de plan e implementación. Al implementarla, la sección "Reglas vigentes" debe recoger los efectos sobre 001.
