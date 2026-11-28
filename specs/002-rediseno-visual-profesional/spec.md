# Feature Specification: Rediseño visual profesional de HomePaymentControl

**Feature Branch**: `002-rediseno-visual-profesional`

**Created**: 2026-11-27

**Status**: Draft

**Input**: User description (se conserva literal; "HomepaymentPro" = HomePaymentControl): "Mejorar la presentación de HomepaymentPro (aplicación ya implementada en la spec 001) con un cambio, sin alterar ninguna funcionalidad ni dato existente. Segundo: rediseñar la apariencia visual de toda la aplicación para que resulte profesional y sobria: tipografía consistente, paleta de colores limitada definida en un único lugar, espaciado uniforme, jerarquía visual clara entre títulos, tablas, formularios y totales. El rediseño debe aplicarse también a los reportes de PDF y Excel para que transmitan la misma imagen profesional. Debe mantenerse el enfoque ya existente. La lógica de negocio, los cálculos, la API y el esquema de datos no deben cambiar en absoluto."

## Clarifications

### Session 2026-11-27

- Q: La descripción dice "con un cambio" y luego "Segundo:". ¿Faltaba un primer cambio? → A: No; esta spec trata solo del rediseño visual ("Segundo" fue un error de redacción).
- Q: ¿Qué color principal da identidad a la app y a los reportes? → A: Azul marino (continuación más oscura y sobria del azul actual) con grises neutros.
- Q: ¿Tipografía del teléfono o fuente fija incluida en la app? → A: Fuente del sistema del teléfono en pantallas y una fuente estándar equivalente en PDF/Excel, con la misma escala de tamaños y pesos.
- Q: ¿Qué nombre de la aplicación aparece en los reportes: "HomePaymentControl" o "HomepaymentPro"? → A: "HomePaymentControl" (nombre actual); "HomepaymentPro" fue un error de redacción. La app no se renombra.
- Q: En Excel, ¿cómo se distinguen los encabezados de columna y la fila de total si la librería actual no aplica estilos de celda? → A: Con estilos reales: encabezados en negrita sobre fondo azul marino con texto blanco y totales en negrita; se acepta, como única excepción justificada, reemplazar la librería de Excel por una variante compatible que escriba estilos.
- Q: En iOS el PDF no puede numerar páginas sin otra dependencia. ¿Qué se hace con el número de página? → A: Se quita en ambas plataformas para que los PDF sean idénticos; el pie lleva solo la fecha de generación.
- Q: ¿Se permiten tonos más claros de los colores base (fondos de avisos, bordes, filas alternas, series de gráficos)? → A: Sí, solo tonos derivados de los colores base mezclados con blanco y generados en el mismo lugar; las series de gráficos usan una gama del azul marino de claro (más antiguo) a oscuro (más reciente).
- Q: ¿Qué hacer cuando el texto blanco no se lee sobre el color de un tipo (chip activo)? → A: El texto se elige automáticamente entre blanco y el color de texto principal, el que más contraste tenga con el color del tipo.
- Q: ¿En qué tamaños de teléfono debe verse bien el rediseño? → A: Solo teléfonos en vertical (como hoy), de 360 pt a 430 pt de ancho; tabletas y orientación horizontal quedan fuera de alcance.
- Q: ¿Cómo se ven botones, chips y filas tocables al presionarlos, deshabilitados y seleccionados? → A: Presionado: opacidad 75% (como hoy). Deshabilitado: fondo gris claro derivado y texto gris con contraste ≥ 3:1, sin reacción al tocar. Seleccionado: fondo del color de acento (o del color del tipo) con texto de contraste.
- Q: Con muchos periodos comparados (6, 12 meses o varios años), ¿cómo se distinguen las barras en tonos de azul marino? → A: Siempre la gama de azul marino; con más de 3 periodos, cada barra lleva además una etiqueta corta del periodo (el mismo nombre que ya figura en la leyenda) junto a su valor.
- Q: ¿El rediseño debe mejorar el uso con lector de pantalla (TalkBack/VoiceOver)? → A: Mínimo: títulos de pantalla y sección se anuncian como encabezados, y cada aviso y cada total se lee como un solo elemento (p. ej., "Total: $450,00"), sin cambiar textos visibles. Una revisión completa queda fuera de alcance.
- Q: ¿Qué ve el usuario mientras se genera un PDF o un Excel? → A: Los dos botones de exportar se ven deshabilitados (como hoy) y el botón pulsado muestra además un indicador de carga junto a su texto, sin cambiar el texto.
- Q: Los íconos de las pestañas son emoji con colores propios, ¿se cambian? → A: No; se mantienen como excepción a FR-006 para no añadir dependencias ni cambiar la navegación.
- Q: ¿Los diálogos de confirmación, el ícono de la app, la pantalla de inicio (splash) y la barra de estado entran en el rediseño? → A: Sí, todos: los diálogos de confirmación pasan a ser propios con el estilo de la app (mismos textos y botones); el ícono conserva su dibujo actual y solo ajusta sus colores a la paleta (sin logotipo nuevo); el splash y la barra de estado usan los colores de la paleta.
- Q: ¿Se permite acortar con puntos suspensivos ("…") un texto que no cabe? → A: Solo los nombres de tipo en gráficos y chips; el nombre completo sigue visible en la leyenda o la lista. Montos, totales, avisos y descripciones se ven siempre completos (en varias líneas si hace falta).
- Q: ¿Cómo se muestran los montos en cero o negativos? → A: Los negativos conservan su formato actual con signo menos ("-$45,00") y se muestran en el color de error de la paleta; el cero ($0,00) se ve como un monto normal. Igual en pantalla, PDF y Excel.
- Q: En la comparativa entre meses, una diferencia negativa significa que se gastó menos; ¿también va en color de error? → A: No; en la comparativa (dashboard, PDF y Excel) se mantiene el significado actual: aumento del gasto en color de error y disminución en color de éxito. La regla "negativo = color de error" aplica al resto (diferencia del presupuesto). El saldo libre también conserva su significado actual: negativo en color de error, cero o positivo en color de éxito.
- Q: ¿Hasta qué tamaño de letra del sistema debe verse bien la app? → A: Hasta 130% del tamaño normal; por encima de eso el texto de la app deja de crecer.
- Q: ¿Los elementos que no son texto también deben tener contraste mínimo? → A: Sí, ≥ 3:1 con su fondo para bordes de campos, barras de gráficos, íconos de aviso e indicador de carga; los separadores decorativos entre filas quedan exentos.
- Q: ¿Qué tamaño mínimo deben tener botones, chips y filas tocables para ser "cómodos para el dedo"? → A: Al menos 44 × 44 pt de área tocable, que puede incluir el margen invisible alrededor del elemento aunque su forma visible sea menor.
- Q: ¿Cómo se hace la prueba con usuarios de SC-006 para que sea repetible? → A: Al menos 10 personas; cada una ve las mismas 4 pantallas (día, presupuesto, dashboard, reportes) y un PDF de resumen, primero en la versión anterior y luego en la nueva, con los mismos datos de ejemplo, y califica la nueva en una escala de 4 niveles (nada profesional / poco profesional / profesional / muy profesional).
- Q: Además de las 8 pantallas y los diálogos, ¿la barra de pestañas, el selector de año y las cabeceras de cada pantalla entran en el rediseño? → A: Sí, los tres siguen la paleta, la escala tipográfica y el espaciado; la barra de pestañas conserva sus íconos emoji, con la pestaña activa en azul marino y las inactivas en gris.
- Q: ¿Qué define el "estilo destacado" de los totales? → A: Nivel "total destacado" de la escala tipográfica, negrita, color principal (azul marino, o el color que corresponda según FR-010), con una línea fina azul marino encima; en Excel, negrita con borde superior.
- Q: ¿Cuántos valores distintos puede tener como máximo la escala de espaciado? → A: Como máximo 6 (4, 8, 12, 16, 24 y 32 pt), además de 0.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Pantallas con apariencia profesional y coherente (Priority: P1)

El usuario abre la aplicación y recorre todas sus pantallas (confirmar catálogo, día, gasto, catálogo, presupuesto, dashboard, reportes y ajustes). Todas comparten la misma tipografía, los mismos colores sobrios, el mismo espaciado y la misma forma de mostrar títulos, listas/tablas, formularios y totales, de modo que la aplicación se percibe como un producto profesional y no como pantallas armadas por separado.

**Why this priority**: Es el corazón del cambio: el usuario usa las pantallas a diario; si se ven profesionales y coherentes, la percepción del producto mejora de inmediato.

**Independent Test**: Recorrer las 8 pantallas con datos de ejemplo y comprobar, con la lista de verificación visual del rediseño, que en cada una los títulos, tablas, formularios y totales siguen el mismo estilo.

**Acceptance Scenarios**:

1. **Given** cualquier pantalla de la aplicación, **When** el usuario la abre, **Then** el título de la pantalla se ve con el mismo tamaño, peso y posición que en el resto de pantallas.
2. **Given** dos pantallas que muestran montos totales (p. ej., día y presupuesto), **When** el usuario las compara, **Then** los totales se destacan de la misma manera (mismo tamaño, peso y color) y se distinguen claramente de los montos de cada registro.
3. **Given** dos formularios distintos (gasto y presupuesto), **When** el usuario los compara, **Then** etiquetas, campos, mensajes de error y botones tienen el mismo aspecto y separación.
4. **Given** cualquier pantalla, **When** el usuario la observa, **Then** solo aparecen los colores de la paleta definida para la aplicación y sus tonos derivados, más los colores que el propio usuario asignó a sus tipos de gasto.

---

### User Story 2 - Reportes PDF con la misma imagen profesional (Priority: P2)

El usuario exporta cualquiera de los tres reportes (resumen por tipo y periodo, comparativa entre meses, detalle de registros) en PDF. El documento tiene un encabezado claro con el nombre de la aplicación, el título del reporte, el año, el periodo y los filtros aplicados; las tablas tienen encabezados diferenciados, filas fáciles de leer, montos alineados y totales destacados, con la misma tipografía y paleta que la aplicación.

**Why this priority**: Los PDF se comparten con terceros (familia, contador); son la cara externa del producto.

**Independent Test**: Exportar los tres reportes en PDF para un mes con datos y comprobar encabezado, tablas, alineación de montos y totales con la lista de verificación visual; comparar sus cifras con la versión anterior del reporte.

**Acceptance Scenarios**:

1. **Given** un reporte resumen exportado en PDF, **When** el usuario lo abre, **Then** ve en la parte superior el título del reporte, el año, el periodo y los filtros, separados visualmente del contenido.
2. **Given** un reporte de detalle en PDF, **When** el usuario lo lee, **Then** la fila de encabezado de la tabla se distingue de las filas de datos, los montos están alineados a la derecha y la fila de total se destaca.
3. **Given** un reporte con muchos registros que ocupa varias páginas, **When** el usuario lo imprime o revisa, **Then** el encabezado de la tabla se repite en cada página y ninguna fila queda cortada entre páginas.
4. **Given** el mismo filtro antes y después del rediseño, **When** se comparan los dos PDF, **Then** contienen exactamente los mismos registros, montos y totales.

---

### User Story 3 - Reportes Excel con formato profesional (Priority: P3)

El usuario exporta los reportes en Excel. Al abrir el archivo encuentra un bloque de encabezado (título, año, periodo, filtros), encabezados de columna resaltados, anchos de columna adecuados al contenido, montos con formato de moneda y totales destacados, sin perder la posibilidad de trabajar con los datos (ordenar, filtrar, sumar).

**Why this priority**: Excel se usa para análisis posterior; el formato mejora la lectura pero los datos ya son útiles hoy.

**Independent Test**: Exportar el detalle de un mes con 12 gastos en Excel, abrirlo en una hoja de cálculo y comprobar formato, legibilidad y que las 12 filas y sus montos siguen siendo números operables.

**Acceptance Scenarios**:

1. **Given** un detalle exportado en Excel, **When** el usuario lo abre, **Then** los encabezados de columna se distinguen de los datos y ninguna columna aparece cortada (p. ej., "#####") con su contenido habitual.
2. **Given** la columna de montos, **When** el usuario selecciona varias celdas, **Then** la hoja de cálculo las suma como números y las muestra con formato de dólares y dos decimales.
3. **Given** el mismo filtro antes y después del rediseño, **When** se comparan los dos archivos, **Then** contienen las mismas filas, columnas de datos y valores.

---

### Edge Cases

- **Colores de los tipos de gasto**: los colores/íconos elegidos por el usuario para cada tipo son datos suyos; se siguen mostrando tal cual y no se reemplazan por la paleta. La paleta se aplica a todo lo demás.
- **Ancho de pantalla**: en teléfonos en vertical de 360 pt a 430 pt de ancho, ninguna pantalla tiene desplazamiento horizontal ni textos o montos superpuestos. Tabletas y orientación horizontal quedan fuera de alcance (la app sigue fija en vertical).
- **Comparativa con muchos periodos**: con 4 o más meses o años comparados, cada barra identifica su periodo por texto, no solo por tono; con 12 meses el gráfico sigue sin desplazamiento horizontal.
- **Color de tipo claro**: si el usuario eligió un color claro para un tipo, el texto sobre ese color (chip activo) pasa a ser oscuro para seguir siendo legible; el color del tipo no cambia.
- **Colores de los avisos**: los avisos de 80% alcanzado y presupuesto superado conservan su significado y siguen diferenciándose entre sí y del texto normal, usando colores de la paleta.
- **Textos y montos largos**: descripciones, avisos, montos grandes (p. ej., `$123.456,78`) y totales se ven siempre completos (pasan a varias líneas si hace falta) y no se superponen, ni en pantalla ni en PDF/Excel. Única excepción: los nombres de tipo largos en gráficos y chips pueden acortarse con "…" en una línea, siempre que el nombre completo se vea en la leyenda o en la lista de la misma pantalla.
- **Tamaño de letra aumentado en el teléfono**: la app respeta el tamaño de texto del sistema hasta 130% del normal; hasta ese tamaño, en 360 pt de ancho, ninguna pantalla ni diálogo tiene textos superpuestos, desplazamiento horizontal ni botones inalcanzables. Por encima de 130%, el texto de la app deja de crecer.
- **Modo oscuro del teléfono**: como hoy, la aplicación (incluidos diálogos, splash y barra de estado) se sigue viendo en tema claro aunque el teléfono esté en modo oscuro; el rediseño no agrega un tema oscuro nuevo.
- **"No hay datos disponibles para este periodo"** y demás mensajes vacíos o de error: conservan su texto exacto y adoptan el nuevo estilo.
- **Reportes de una sola fila o sin descripción**: mantienen el mismo formato que los reportes completos.
- **Respaldos**: el archivo de respaldo no es un reporte; su contenido y formato no cambian.

## Requirements *(mandatory)*

### Functional Requirements

**Alcance y no regresión**

- **FR-001**: El rediseño DEBE cambiar solo la apariencia; ninguna funcionalidad, flujo, pantalla, campo, opción, validación, mensaje de texto, cálculo, total, aviso ni regla de negocio de la spec 001 DEBE agregarse, quitarse o comportarse distinto.
- **FR-002**: Los datos guardados del usuario, su formato y el formato del archivo de respaldo NO DEBEN cambiar; una instalación existente DEBE conservar todos sus datos al actualizar a la versión rediseñada, y los respaldos generados antes y después DEBEN seguir siendo intercambiables.
- **FR-003**: Los reportes exportados DEBEN contener exactamente la misma información (registros, columnas de datos, montos, totales, año, periodo y filtros) que antes del rediseño; solo cambia su presentación.
- **FR-004**: Se DEBE mantener el enfoque visual y de navegación existente: misma estructura de pestañas y pantallas, mismo orden de los elementos y mismos gráficos de barras.
- **FR-004a**: El rediseño se aplica a las 8 pantallas (confirmar catálogo, día, gasto, catálogo, presupuesto, dashboard, reportes y ajustes), a los diálogos de confirmación (FR-021) y a los elementos de navegación compartidos: la barra de pestañas, el selector de año y la cabecera de cada pantalla, que DEBEN usar la paleta, la escala tipográfica y el espaciado. La barra de pestañas conserva sus íconos emoji (FR-006); la pestaña activa se muestra en el color principal (azul marino) y las inactivas en el color de texto secundario.

**Sistema visual único**

- **FR-005**: La aplicación DEBE tener una paleta de colores limitada —como máximo: un color principal, un color de acento, un color de texto principal, un color de texto secundario, un color de fondo, un color de superficie/borde y tres colores de estado (éxito, advertencia, error)— definida en un único lugar y usada por todas las pantallas, el PDF y el Excel. El color principal DEBE ser un azul marino y los colores de texto, fondo y superficie/borde DEBEN ser grises neutros.
- **FR-006**: Ninguna pantalla ni reporte DEBE usar colores fuera de esa paleta, salvo (a) los colores que el usuario asigna a sus tipos de gasto, (b) tonos más claros derivados de un color base mezclándolo con blanco, definidos en el mismo lugar que la paleta (fondos de avisos, bordes, filas alternas), y (c) los íconos emoji actuales de la barra de pestañas (📅 💰 📊 📄 ⚙️), que se mantienen sin cambios. Cuando un gráfico compara varios periodos, cada serie DEBE usar un tono del color principal, del más claro (periodo más antiguo) al más oscuro (más reciente); si se comparan más de 3 periodos, cada barra DEBE mostrar además una etiqueta corta del periodo (el mismo nombre de la leyenda, abreviado) junto a su valor.
- **FR-007**: La aplicación DEBE usar la fuente del sistema del teléfono (sin incluir fuentes propias) y, en PDF y Excel, una fuente estándar equivalente; todo con una escala fija de tamaños (como máximo 5 niveles: título de pantalla, título de sección, texto normal, texto secundario y total destacado), definida en el mismo lugar que la paleta y aplicada también a PDF y Excel en la medida en que cada formato lo permita. En pantalla, la escala DEBE crecer con el tamaño de texto del sistema hasta un máximo de 130% y no más.
- **FR-008**: El espaciado (márgenes, separación entre elementos y relleno interno) DEBE salir de una escala fija de como máximo 6 valores (4, 8, 12, 16, 24 y 32 pt), además de 0, definida en el mismo lugar, de modo que elementos equivalentes tengan la misma separación en todas las pantallas.

**Jerarquía visual**

- **FR-009**: En cada pantalla y reporte DEBE distinguirse a simple vista, por tamaño, peso o color, este orden de jerarquía: título de pantalla/reporte → títulos de sección → totales → contenido (filas, campos) → texto secundario (ayudas, notas).
- **FR-010**: Las listas y tablas (pantalla del día, presupuesto, catálogo, reportes) DEBEN tener encabezados diferenciados del contenido, filas con separación uniforme y montos alineados a la derecha con formato `$1.234,56`. Los montos negativos (p. ej., la diferencia del presupuesto o un total negativo) DEBEN conservar su formato actual con signo menos (`-$45,00`) y mostrarse en el color de error de la paleta, en pantalla, PDF y Excel (en Excel, mediante el estilo de la celda, sin cambiar su valor); el cero (`$0,00`) se muestra como un monto normal. Excepciones que conservan su significado actual: (a) en la comparativa entre meses (dashboard, PDF y Excel), un aumento del gasto (diferencia positiva) va en color de error y una disminución (diferencia negativa) en color de éxito; (b) el saldo libre del presupuesto va en color de error si es negativo y en color de éxito si es cero o positivo.
- **FR-011**: Los totales DEBEN presentarse con un mismo estilo destacado en toda la aplicación y en los reportes, claramente diferenciado de los montos individuales: nivel "total destacado" de la escala tipográfica (FR-007), en negrita, en el color principal (azul marino) salvo las excepciones de color de FR-010, y con una línea fina del color principal encima. En Excel, el total va en negrita con un borde superior (FR-015).
- **FR-012**: Los formularios (gasto, tipo de gasto, presupuesto) DEBEN compartir el mismo estilo para etiquetas, campos, mensajes de error junto al campo, botón principal y botones secundarios; el botón principal de cada pantalla DEBE ser identificable a simple vista. Todos los botones, chips y filas tocables DEBEN compartir los mismos estados: presionado con opacidad del 75%; deshabilitado con fondo gris claro derivado de la paleta, texto gris con contraste ≥ 3:1 y sin reacción al tocar; seleccionado con fondo del color de acento (o del color del tipo, en filtros por tipo) y texto de contraste según FR-017.
- **FR-013**: Los avisos (80% alcanzado, presupuesto superado, sin presupuesto, sin proyectado) y los mensajes de error y de "sin datos" DEBEN usar un estilo común por tipo de mensaje, con los colores de estado de la paleta.

**Reportes PDF y Excel**

- **FR-014**: Cada PDF DEBE incluir un encabezado con el nombre de la aplicación ("HomePaymentControl"), el título del reporte, el año, el periodo y los filtros, y un pie con la fecha de generación (sin número de página, para que el PDF sea idéntico en Android e iOS); las tablas DEBEN repetir su encabezado en cada página y no cortar filas entre páginas.
- **FR-015**: Cada Excel DEBE incluir un bloque de encabezado (título en negrita, año, periodo, filtros), encabezados de columna en negrita con texto blanco sobre fondo del color principal (azul marino), anchos de columna adecuados al contenido habitual, montos almacenados como números con formato de dólares y dos decimales, y filas de total en negrita con un borde superior. Los valores de las celdas no cambian.
- **FR-016**: PDF y Excel DEBEN mantener todos los textos en español de Ecuador y los montos en formato `$1.234,56`.

**Accesibilidad básica**

- **FR-017**: El texto DEBE tener suficiente contraste con su fondo para leerse con comodidad (al menos el nivel AA de las pautas de accesibilidad web), y los botones, chips y filas tocables DEBEN tener un área tocable de al menos 44 × 44 pt (puede incluir el margen invisible alrededor del elemento aunque su forma visible sea menor). Cuando haya texto sobre un color de tipo de gasto (p. ej., chip activo), el texto DEBE ser blanco o el color de texto principal, el que más contraste tenga con ese color. Los elementos no textuales que transmiten información —bordes de campos de formulario, barras de gráficos en tonos de la paleta (incluido el tono más claro de la gama de series de FR-006), íconos de aviso e indicador de carga— DEBEN tener un contraste de al menos 3:1 con su fondo; quedan exentos los separadores decorativos entre filas y las barras pintadas con el color que el usuario eligió para un tipo.
- **FR-018**: El significado de los avisos NO DEBE depender solo del color: cada aviso DEBE incluir también su texto o ícono.
- **FR-019**: Con lector de pantalla (TalkBack o VoiceOver), los títulos de pantalla y de sección DEBEN anunciarse como encabezados, y cada aviso y cada total DEBE leerse como un solo elemento que combine su etiqueta y su monto (p. ej., "Total: $450,00"), sin cambiar ningún texto visible.

**Estado de espera al exportar**

- **FR-020**: Mientras se genera un PDF o un Excel, los dos botones de exportar DEBEN mostrarse en estado deshabilitado (FR-012) y el botón pulsado DEBE mostrar un indicador de carga en el color de la paleta junto a su texto, sin cambiar el texto; al terminar o fallar, ambos vuelven a su estado normal.

**Diálogos y elementos del sistema**

- **FR-021**: Los diálogos de confirmación existentes (eliminar gasto, eliminar tipo, restaurar respaldo y los demás de la spec 001) DEBEN mostrarse con el estilo de la app (paleta, escala tipográfica, espaciado y estados de botón de FR-012), conservando exactamente sus textos, sus botones, su orden y su resultado; la acción destructiva DEBE usar el color de error. Igual que hoy, el diálogo solo se cierra con uno de sus botones: el botón atrás de Android y tocar fuera del diálogo no lo cierran ni ejecutan nada, y "Cancelar" NO DEBE ejecutar la acción. Excepción: los dos mensajes de error al leer o guardar los datos del teléfono (spec 001) siguen mostrándose con el diálogo nativo del sistema.
- **FR-022**: El ícono de la app DEBE conservar su dibujo actual y solo ajustar sus colores a la paleta (sin logotipo nuevo); la pantalla de inicio (splash) DEBE tener fondo del color principal (azul marino) con su símbolo actual en blanco, y la barra de estado DEBE verse legible (texto oscuro sobre fondo claro) en todas las pantallas.

### Key Entities

- **Guía visual de la aplicación**: único lugar donde se definen la paleta de colores, la familia tipográfica, la escala de tamaños de texto y la escala de espaciado. La usan las pantallas, el PDF y el Excel. No es un dato del usuario ni se guarda en sus datos o respaldos.
- No se agregan ni modifican entidades de datos de la spec 001.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: En la revisión de las 8 pantallas, la barra de pestañas, el selector de año, las cabeceras, los diálogos de confirmación, el splash y de los 3 reportes en PDF y Excel con la lista de verificación visual, el 100% de los títulos, tablas, formularios y totales siguen el estilo definido.
- **SC-002**: Comparando cada pantalla, diálogo y reporte con la **tarjeta de referencia de la paleta** (una página, impresa o en pantalla, con los 9 colores base, los tonos derivados que se usan y una muestra de los 5 tamaños de texto), una persona no técnica no encuentra ningún color que no figure en la tarjeta, ni más de 5 tamaños de texto distintos. Se exceptúan los colores de los tipos de gasto, los íconos de las pestañas y los dos diálogos nativos de error de datos (FR-021).
- **SC-003**: El 100% de los escenarios de validación de la spec 001 se siguen cumpliendo igual tras el rediseño (mismos resultados, mismos mensajes).
- **SC-004**: Para una misma muestra de datos y filtros, los PDF y Excel generados antes y después del rediseño tienen el 100% de los mismos registros, montos y totales.
- **SC-005**: Un teléfono con datos de la versión anterior conserva el 100% de sus gastos, tipos y presupuestos tras actualizar, y un respaldo generado antes del rediseño se restaura sin errores.
- **SC-006**: En una prueba con al menos 10 personas, al menos el 80% califica la versión rediseñada como "profesional" o "muy profesional" en una escala de 4 niveles (nada profesional / poco profesional / profesional / muy profesional). Procedimiento: con los mismos datos de ejemplo, cada persona ve las pantallas de día, presupuesto, dashboard y reportes y un PDF de resumen, primero en la versión anterior (spec 001) y luego en la rediseñada, y califica la rediseñada.
- **SC-007**: El tiempo para registrar un gasto sigue siendo menor a 30 segundos (SC-001 de la spec 001); el rediseño no lo empeora.
- **SC-008**: Al menos 9 de cada 10 usuarios de prueba identifican correctamente, en menos de 5 segundos, el total del día en la pantalla del día y el total de un reporte PDF.

## Assumptions

- Esta spec contiene un único cambio: el rediseño visual (confirmado en Clarifications).
- El nombre de la aplicación sigue siendo "HomePaymentControl" (la mención "HomepaymentPro" de la descripción fue un error de redacción).
- La aplicación no tiene servidor; "la API" se entiende como los formatos de archivo y contratos ya definidos (datos guardados, respaldo y contenido de los archivos exportados), que no cambian.
- "Mantener el enfoque existente" significa conservar la estructura de navegación, las pantallas, el orden de los elementos, los gráficos de barras simples y el principio de simplicidad (sin agregar componentes o dependencias que no sean imprescindibles).
- La tipografía es la del sistema del teléfono, disponible sin conexión; no se incluyen ni descargan fuentes (Principios I y V). La consistencia se logra con la escala de tamaños, pesos y espaciado.
- El estilo será claro y sobrio (fondo claro, pocos colores, sin decoraciones). No se agrega un tema oscuro, animaciones nuevas, logotipo nuevo ni cambio de nombre de la aplicación.
- Los colores de los tipos de gasto y su selección no cambian; son datos del usuario.
- Única excepción a "sin dependencias nuevas": la librería de Excel se reemplaza por una variante compatible que escribe estilos de celda (Clarifications, FR-015).
- Los diálogos de confirmación propios (FR-021) se construyen con los componentes ya disponibles en la app, sin dependencias nuevas; es el único elemento nativo del sistema que se reemplaza, y se justifica porque los diálogos nativos no admiten la paleta.
- Fuera de alcance: revisión completa de accesibilidad con lector de pantalla (más allá de FR-019), tabletas, orientación horizontal, nuevas pantallas, nuevos reportes o columnas, cambios de textos o mensajes, versión web, tema oscuro, personalización de colores de la aplicación por el usuario.
