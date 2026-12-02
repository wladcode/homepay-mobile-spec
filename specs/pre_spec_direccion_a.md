# Pre-especificación — Dirección visual "Cuaderno cálido"

> Documento de entrada para `/speckit.specify`. Nombre de feature sugerido: **`004-direccion-visual-cuaderno-calido`**.
> Tipo: rediseño visual sobre la app existente. **Modifica la spec 002** (ver sección 11). No cambia funciones, cálculos ni formato de datos.

---

## 1. Objetivo

Lograr que HomePaymentControl se vea y se sienta como una app de 2026 hecha con cuidado para una familia: cálida, tranquila y con el dinero como protagonista. Se reemplaza la apariencia genérica actual por la **dirección A, "Cuaderno cálido"**, sin agregar ni quitar ninguna función.

Resultados que se buscan:

1. **El dinero manda.** Cada pantalla principal tiene una cifra protagonista (total del día, gasto del mes, etc.) que se ve antes que cualquier control.
2. **Menos ruido de controles.** Los filtros, selectores y acciones secundarias ceden espacio al contenido sin desaparecer.
3. **Un sistema visual propio y coherente.** Una sola paleta, una escala tipográfica con dos familias, un ritmo de espaciado y un juego de íconos de línea, aplicados por igual a pantallas, diálogos, PDF y Excel.
4. **Estados que acompañan.** Las pantallas vacías invitan a actuar, lo deshabilitado se ve apagado y lo seleccionado se distingue sin dudas.

## 2. Problema actual (diagnóstico de partida)

Revisión de dirección de arte sobre las capturas de Día, Presupuesto, Dashboard, Reportes, Ajustes y Catálogo (diciembre de 2026):

| # | Dimensión | Hallazgo concreto |
|---|-----------|-------------------|
| 1 | Tipografía | Título de pantalla (22) y de sección (17) casi iguales, todo en el mismo bold de sistema. Ninguna cifra destacada en una app de dinero. Las etiquetas de la barra inferior se cortan ("Presupues"). |
| 2 | Color | Dos azules compiten (marino en botones, acento en chips). Las categorías usan colores de semáforo, y el rojo de "pago de deudas" se confunde con el de "Eliminar". La barra inferior usa emojis multicolor. |
| 3 | Espaciado | El ▶ del selector de año queda pegado al borde y no coincide con el ◀. Hay huecos grandes entre secciones y etiquetas pegadas a los chips. En Catálogo, la insignia "Predeterminado" salta de línea según la fila. Los radios de esquina no coinciden. |
| 4 | Jerarquía | Todas las secciones pesan igual. En Reportes la vista previa queda bajo los filtros. Ajustes tiene dos botones primarios. |
| 5 | Componentes | Chips con aspecto de botón HTML, una cuadrícula de 12 meses repetida en 3 pantallas, flechas en caracteres Unicode (◀ ▶ ↑ ↓ ←) y 5 botones por fila en Catálogo. |
| 6 | Estados | Hay un único "No hay datos disponibles para este periodo", repetido hasta 3 veces por pantalla y sin acción. Lo deshabilitado (cuadro gris con flecha negra) resalta más que lo activo. La pestaña activa casi no se nota. |
| 7 | Densidad | Hay 14 elementos tocables en un Día vacío, unos 25 chips antes del contenido en Reportes y 25 botones en Catálogo, frente a cero cifras resumen. |

## 3. Usuarios

| Usuario | Quién es | Qué necesita de esta dirección |
|---------|----------|--------------------------------|
| **Administrador del hogar** (principal) | Adulto de 30 a 55 años que registra los gastos casi a diario en un Android de gama media (pantalla de unos 360 dp de ancho). Muchas veces lo usa con una mano y a plena luz. | Ver de un vistazo cuánto lleva gastado, registrar en pocos toques y no perderse entre filtros. |
| **Familia que recibe el presupuesto o el reporte** | Pareja, hijos adolescentes o padres mayores que ven la app en el teléfono del administrador o reciben el PDF. | Entender el estado del mes sin explicación. Un tono cercano, sin alarmas ni jerga bancaria. |
| **Persona mayor o con baja visión** | Usa el texto del sistema agrandado (hasta 130 %). | Contraste alto, cifras grandes y áreas táctiles generosas. |
| **Receptor externo ocasional** (secundario) | Contador o asesor que recibe un PDF o Excel. | Un documento ordenado y legible, que se vea serio aunque sea cálido. |

## 4. Dirección visual elegida (decisión de producto: dirección A)

**Nombre:** Cuaderno cálido.

**Idea central:** el libro de cuentas de la casa, bien llevado. Papel crema, tinta oscura, un único acento terracota y un verde salvia que dice "vas bien". Las cifras importantes se escriben en una serif con carácter, como anotadas a mano con buena letra. La interfaz operativa usa una sans-serif neutra.

**Referencias de producto:** Things 3 (calma, espacio en blanco, un acento escaso) y Bear (calidez tipográfica y superficie de papel).

**Sensación para quien recibe el presupuesto:** "esto lo hicimos en casa, con cuidado". Pasarse del presupuesto se comunica como una nota que hay que atender, no como una alarma.

**Lo que esta dirección NO es:** no es un banco (nada de azules corporativos ni dashboards de trading), no es un juego (nada de colores saturados ni recompensas) y no es un tema oscuro.

### Principios de composición

1. **Una cifra protagonista por pantalla principal**, en la serif grande. Nada en la pantalla pesa más que ella.
2. **Un solo botón relleno por pantalla.** Las demás acciones van en contorno, como texto o dentro de un menú.
3. **El acento terracota es escaso.** Se reserva para la acción principal, la pestaña activa y los enlaces de acción. Nunca se usa como fondo de grandes áreas ni como color de categoría.
4. **Primero el contenido, después los controles.** Los filtros muestran en una línea lo que está activo, y se abren solo cuando se necesitan.
5. **El color no es decoración.** Salvia significa "dentro del presupuesto", ocre "atención (80 %)" y el rojo ladrillo "excedido" o "destructivo". Ningún otro elemento usa esos colores.
6. **Papel, no vidrio.** Hay superficies planas con bordes finos cálidos. Sin sombras salvo en diálogos y hojas emergentes, sin degradados y sin desenfoques.

## 5. Reglas de diseño (tokens)

Todos los valores viven en **un único lugar** (la guía visual de la app) y se aplican a pantallas, diálogos, PDF y Excel. Ninguna pantalla define colores, tamaños ni espacios propios.

### 5.1 Color: paleta base

| Token | Hex | Uso | Contraste verificado |
|-------|-----|-----|----------------------|
| `fondo` | `#FAF7F2` | Fondo de todas las pantallas ("papel"). | — |
| `superficie` | `#FFFDF9` | Tarjetas, barra inferior, diálogos y campos. | — |
| `superficieHundida` | `#F2ECE3` | Controles en reposo (segmentado, chips no seleccionados), fondo presionado y deshabilitado. | — |
| `tinta` | `#1F1B16` | Texto principal, cifras y chip o segmento seleccionado (relleno). | 16,0:1 sobre fondo |
| `tintaSecundaria` | `#5E554B` | Texto secundario, etiquetas e íconos inactivos. | 6,8:1 sobre fondo |
| `tintaTenue` | `#857A6E` | **Solo** texto deshabilitado y marcadores de posición. | 3,6:1 sobre hundida (≥ 3:1) |
| `borde` | `#E8DFD3` | Bordes de tarjetas y separadores (decorativos). | — (exento) |
| `bordeControl` | `#8F8273` | Borde de campos de formulario y de botones en contorno. | 3,5:1 sobre fondo (≥ 3:1) |
| `acento` | `#C2410C` | Terracota. Relleno del botón principal, pestaña activa y enlaces de acción. | Blanco sobre acento: 5,2:1. Acento sobre fondo: 4,9:1 |
| `acentoOscuro` | `#9A3412` | Acento usado como texto sobre `superficieHundida` o `acentoSuave`, y estado presionado del botón principal. | 6,2:1 sobre hundida |
| `acentoSuave` | `#F6E3D8` | Indicador de la pestaña activa y fondo del aviso informativo. | — |
| `exito` | `#4A6150` | Salvia oscuro. Texto e íconos de "dentro del presupuesto", saldo libre ≥ 0 y disminución del gasto. | 6,3:1 sobre fondo |
| `exitoRelleno` | `#5F7A61` | Salvia. **Solo** barras y rellenos, nunca texto. | 4,4:1 (≥ 3:1, no textual) |
| `exitoSuave` | `#E3EAE1` | Fondo del aviso positivo. | Texto `exito` encima: 5,5:1 |
| `advertencia` | `#8A5A00` | Ocre. Aviso del 80 %. | 5,6:1 sobre fondo |
| `advertenciaSuave` | `#F5E9CF` | Fondo del aviso de advertencia. | Texto `advertencia` encima: 4,9:1 |
| `error` | `#A8321E` | Rojo ladrillo. Excedido, montos negativos, aumento del gasto y acciones destructivas. | 6,3:1 sobre fondo |
| `errorSuave` | `#F6DEDA` | Fondo del aviso de error. | Texto `error` encima: 5,2:1 |

Reglas:
- **No hay azul en la interfaz.** El azul marino `#1F3A5F` y el acento `#2F6FB2` actuales desaparecen.
- Los tonos derivados (filas alternas, rampas de series) se obtienen mezclando un color base con `fondo`, definidos en el mismo lugar que la paleta.
- **Series de comparación entre meses:** rampa de `tinta`, del tono más claro (mes más antiguo, al menos 3:1 sobre el fondo) al más oscuro (mes más reciente). El terracota no se usa para series.

### 5.2 Color: paleta sugerida para categorías

Son los colores que se ofrecen al crear o editar una categoría. Están armonizados con el papel y **excluyen a propósito el terracota (acento) y el rojo ladrillo (error)**.

| Nombre | Hex | Asignación por defecto | Blanco encima |
|--------|-----|------------------------|---------------|
| Salvia | `#4A6150` | necesarios | 6,7:1 |
| Ámbar | `#B45309` | no necesarios | 5,0:1 |
| Ciruela | `#7C5C8A` | pago de deudas | 5,6:1 |
| Pizarra | `#3D5A80` | servicios básicos | 7,1:1 |
| Piedra | `#6B6259` | otros | 6,0:1 |
| Petróleo | `#2F7470` | (libre) | 5,5:1 |

- Los colores que el usuario ya eligió **se respetan**. Ver la decisión abierta D1 sobre las categorías predeterminadas que conservan su color original.
- El texto sobre un color de categoría sigue la regla vigente: blanco o `tinta`, el que más contraste tenga.

### 5.3 Tipografía

**Familias:**
- **Fraunces**, serif (licencia SIL OFL): cifras protagonistas, totales y títulos de pantalla. Pesos: Regular 400 y SemiBold 600.
- **Inter**, sans-serif (SIL OFL): toda la interfaz operativa. Pesos: Regular 400, Medium 500 y SemiBold 600.
- Son como máximo 5 archivos de fuente, incluidos en la app. Funcionan sin conexión.

**Escala**, en puntos a tamaño de texto 100 %. Crece con el ajuste del sistema hasta un tope del 130 %.

| Nivel | Familia y peso | Tamaño / interlineado | Uso |
|-------|----------------|-----------------------|-----|
| `cifraProtagonista` | Fraunces 600 | 40 / 44 | La cifra principal de cada pantalla. Una sola por pantalla. |
| `tituloPantalla` | Fraunces 600 | 28 / 34 | Cabecera de cada pantalla. |
| `total` | Fraunces 600 | 22 / 28 | Totales de tarjetas y tablas. |
| `tituloSeccion` | Inter 600 | 17 / 24 | "Resumen del día", "Registros", etc. |
| `cuerpo` | Inter 400 (500 para cifras en filas) | 16 / 24 | Filas, campos y botones. |
| `secundario` | Inter 400 | 14 / 20 | Descripciones, ayudas y notas. |
| `etiqueta` | Inter 500, MAYÚSCULAS, tracking +0,6 | 12 / 16 | Rótulos de grupo ("TIPO", "PERIODO"), barra inferior e insignias. |

Reglas:
- **Montos en filas, tablas y columnas** con cifras tabulares (Inter), alineados a la derecha. Siempre con el formato `$1.234,56`.
- El tamaño mínimo visible es 12 pt (solo en `etiqueta`). Ningún texto de contenido baja de 14 pt.
- Hay dos pasos de jerarquía visibles entre niveles consecutivos (tamaño **y** familia o peso), así que ningún título se confunde con el siguiente.
- Los títulos largos se ajustan en líneas equilibradas, sin palabras huérfanas cuando el sistema lo permite.

### 5.4 Espaciado

- **Escala** (pt): `4 · 8 · 12 · 16 · 20 · 24 · 32 · 48` (y 0).
- **Margen lateral de pantalla:** 20.
- **Entre secciones:** 32. **De título de sección a su contenido:** 12. **De etiqueta de grupo a sus controles:** 8. **Entre chips:** 8. **Relleno interno de tarjeta:** 16 (20 en la tarjeta de la cifra protagonista).
- **Filas de lista:** al menos 56 de alto, con separador `borde` de 1 px que empieza alineado con el texto, no con el borde.

### 5.5 Forma, bordes y elevación

- **Radios:** `8` (insignias), `12` (botones, campos, segmentado), `16` (tarjetas), `999` (chips y el indicador de la pestaña activa). Un elemento dentro de otro usa un radio igual al exterior menos el relleno (radios concéntricos).
- **Tarjetas:** `superficie` sobre `fondo`, borde de 1 px `borde`, sin sombra.
- **Sombra:** solo en diálogos y hojas emergentes. Es una sola sombra suave, cálida y difusa.
- **Sin** degradados, desenfoques ni efectos de vidrio.

### 5.6 Iconografía

- Un **único juego de íconos de línea**: trazo uniforme de unos 1,75, tamaño 24 (20 dentro de botones), color `tintaSecundaria`, y `acento` cuando está activo.
- **Se eliminan** los emojis de la barra inferior y los caracteres Unicode usados como ícono (◀ ▶ ↑ ↓ ← ℹ).
- Cada ícono interactivo tiene una etiqueta accesible en español.

### 5.7 Tacto, estados y movimiento

- **Área táctil mínima:** 48 × 48 pt (antes 44). Puede incluir margen invisible.

| Estado | Aspecto |
|--------|---------|
| Reposo (chip o segmento) | Fondo `superficieHundida`, texto `tinta`, sin borde. |
| Seleccionado (chip o segmento) | Fondo `tinta`, texto `fondo`. En filtros por categoría: fondo del color de la categoría. |
| Botón principal | Fondo `acento`, texto blanco, Inter 600. |
| Botón secundario | Contorno de 1 px `bordeControl`, texto `tinta`. |
| Botón destructivo | Texto `error` (contorno `error` solo dentro de diálogos de confirmación). |
| Presionado | Escala al 97 % y fondo un paso más oscuro (`acentoOscuro` en el principal y `superficieHundida` en los demás), en 150 ms o menos. |
| Deshabilitado | Fondo `superficieHundida`, texto e ícono `tintaTenue` y sin reacción al tocar. **Nunca más contrastado que el estado activo.** |
| Cargando | Indicador en `acento` junto al texto, que no cambia. |

- **Movimiento:** transiciones de 150 a 250 ms y solo sobre opacidad y posición. Nada se anima al abrir la app por primera vez. Si el sistema pide "reducir movimiento", no hay animaciones.

## 6. Reglas por componente

| Componente | Regla |
|------------|-------|
| **Cabecera de pantalla** | Título en `tituloPantalla` a la izquierda. Selector de año a la derecha como "‹ 2026 ›", con íconos de línea, misma caja táctil a ambos lados y 20 pt de margen. La flecha sin destino se ve en `tintaTenue`. |
| **Selector de mes** | Reemplaza la cuadrícula de 12 chips por **una sola tira horizontal desplazable** (Ene … Dic). El mes elegido aparece centrado al abrir. En "Comparar meses" la misma tira admite selección múltiple. |
| **Periodo (Día / Semana / Mes / …)** | **Control segmentado** único (fondo `superficieHundida`, segmento activo `tinta`), no chips sueltos. |
| **Filtros (tipo, reposición)** | Plegados por defecto en una fila "Filtros" que resume lo activo ("Todos los tipos · Gastos y reposiciones"). Al tocarla se abren los chips actuales, sin quitar opciones. Cuando un filtro no es "Todos", la fila lo indica. |
| **Cifra protagonista** | Tarjeta superior con `etiqueta` (p. ej. "GASTADO HOY") y la cifra en `cifraProtagonista`. Si hay presupuesto, una barra fina de avance y una línea `secundario` ("72 % del presupuesto de diciembre"). La barra es `exitoRelleno` por debajo del 80 %, `advertencia` desde el 80 % y `error` desde el 100 %. |
| **Totales** | Fraunces `total` en `tinta` (o en el color que corresponda por regla de montos), con una línea superior de 1 px `borde`. |
| **Avisos** | Fondo suave del estado, ícono de línea del estado y texto en el color del estado, con radio 12. El significado nunca depende solo del color. |
| **Estado vacío** | Ícono de línea grande (48) en `tintaTenue`, una frase **propia del contexto** y, cuando existe una acción natural, un botón secundario. El mensaje genérico de "sin datos" nunca se repite más de una vez por pantalla. Ver los textos en la sección 7. |
| **Barra inferior** | Fondo `superficie`, borde superior `borde`, íconos de línea y etiquetas en `etiqueta` sin mayúsculas. La pestaña activa lleva el ícono y la etiqueta en `acento` y una píldora `acentoSuave` detrás del ícono. **Ninguna etiqueta se corta.** |
| **Filas del catálogo** | Punto de color, nombre en `cuerpo` 500, insignia "Predeterminado" **siempre debajo del nombre** junto a la descripción, y el número de ítems a la derecha. Tocar la fila abre sus ítems. Editar, Subir, Bajar y Eliminar pasan a un **menú "Más opciones" (⋯)** por fila. Eliminar sigue pidiendo la confirmación actual. |
| **Diálogos y hojas** | `superficie` con radio 16 y sombra suave. Mismos textos, botones, orden y resultado que hoy. Lo destructivo va en `error`. |
| **Campos de formulario** | Fondo `superficie`, borde `bordeControl`, radio 12 y 48 de alto. Etiqueta encima en `secundario` 500 y el error debajo en `error` con ícono. |

## 7. Reglas por pantalla

Se conservan todas las funciones, opciones y flujos de las specs 001 y 003. Cambian la disposición y la jerarquía.

| Pantalla | Cambios |
|----------|---------|
| **Día** | Debajo de la fecha, la tarjeta de cifra protagonista con el total gastado del día. "Agregar gasto" pasa a ser **el único botón relleno, anclado al pie** sobre la barra inferior y siempre visible. "Registros" muestra la lista y, encima, la fila de filtros plegada. **Si el día no tiene registros, los filtros se ocultan** y se muestra un solo estado vacío: *"Aún no registras gastos este día."* |
| **Presupuesto** | Tira de meses en una línea. La cifra protagonista es el gasto real del mes y, con presupuesto, el avance frente a él. "Crear presupuesto" es el único botón relleno. El aviso "mes sin presupuesto" usa el estilo informativo. |
| **Dashboard** | Arriba, el control segmentado Día / Semana / Mes con su navegación de periodo y luego la cifra protagonista del periodo. Las secciones siguientes tienen un estado vacío propio y se muestra una sola vez si todo el periodo está vacío: *"Sin movimientos en este periodo."* "Comparar meses" usa la tira con selección múltiple. Las barras siguen siendo propias y con los colores de categoría. |
| **Reportes** | El tipo de reporte es un control segmentado (3 opciones). Los filtros se pliegan en un resumen de una línea, con el periodo y el mes visibles en ese resumen. **La vista previa queda visible sin desplazarse** en un teléfono de 360 × 780 dp. Los botones de exportar mantienen su comportamiento y estados. |
| **Ajustes** | Un solo botón relleno: "Generar respaldo". Si el catálogo no está confirmado, se muestra **un aviso de advertencia** con la acción "Revisar y confirmar catálogo" (en contorno) en lugar de la nota gris actual. Los textos explicativos del respaldo se conservan con estilo `secundario`. |
| **Catálogo** | Ver filas del catálogo (sección 6). "Agregar tipo de gasto" es el único botón relleno. |
| **Ítems, gasto, confirmar catálogo** | Aplican tokens, campos y estados. El gasto tiene un único botón relleno "Guardar". |
| **Splash e ícono** | La pantalla de inicio pasa a fondo `fondo` (crema) con el símbolo actual en `acento`. El ícono de la app conserva su dibujo y adopta crema y terracota. Barra de estado con texto oscuro. |

## 8. Exportados (PDF y Excel)

Misma información, columnas, montos, totales y filtros que hoy. Solo cambia la presentación.

- **PDF:** fondo blanco (para imprimir) y encabezado con el nombre de la app en Fraunces y una línea fina `acento`. Títulos en Fraunces, tablas en Inter con cifras tabulares, encabezado de tabla en `tinta` sobre `superficieHundida`, filas alternas derivadas del fondo y totales en Fraunces con línea superior `borde`. Los colores de montos siguen las mismas reglas que en pantalla.
- **Excel:** se mantiene la fuente estándar de Excel. Encabezados de columna en blanco sobre `tinta` (antes azul marino), totales en negrita con borde superior y montos con los colores de la paleta. Los valores de las celdas no cambian.

## 9. Accesibilidad

- Texto con contraste AA (≥ 4,5:1, o ≥ 3:1 en textos de 18 pt o más) y elementos no textuales informativos con ≥ 3:1. Los valores de la sección 5.1 ya están verificados.
- Escala de texto hasta el 130 % sin que nada se corte ni se superponga. La barra inferior puede pasar a dos líneas, pero no recortar (ver D3).
- Con lector de pantalla: los títulos se anuncian como encabezados, la cifra protagonista y cada total se leen como un solo elemento ("Gastado hoy: $45,00"), los íconos interactivos tienen nombre y el menú "Más opciones" anuncia la categoría a la que pertenece.

## 10. Criterios de aceptación verificables (sí/no)

Todos se comprueban usando la app (y la **tarjeta de referencia** de la dirección: una página con los colores, los 7 niveles de texto y los íconos), sin leer código.

**Identidad y color**
1. ¿Todas las pantallas tienen fondo crema y no blanco ni gris?
2. ¿No aparece ningún azul en la interfaz, salvo el color de una categoría que el usuario haya elegido?
3. ¿El terracota aparece solo en el botón principal, la pestaña activa y los enlaces de acción?
4. ¿Cada color visible figura en la tarjeta de referencia (exceptuando los colores de categoría del usuario)?
5. ¿Ningún color de categoría sugerido es igual al terracota ni al rojo de error?

**Tipografía y jerarquía**
6. ¿Día, Presupuesto y Dashboard muestran una cifra en serif grande que es el elemento más grande de la pantalla?
7. ¿Los títulos de pantalla están en serif y los títulos de sección en sans-serif, y se distinguen a simple vista?
8. ¿Hay como máximo 7 tamaños de texto distintos en toda la app, todos presentes en la tarjeta de referencia?
9. ¿En las listas y tablas los montos están alineados a la derecha y sus dígitos quedan en columna?
10. ¿Con el texto del sistema al máximo, ningún texto se corta ni se monta sobre otro en las 8 pantallas?
11. ¿Ninguna etiqueta de la barra inferior se ve cortada?

**Componentes**
12. ¿Hay como máximo un botón relleno visible en cada pantalla?
13. ¿El selector de mes ocupa una sola línea en Presupuesto, Dashboard y Reportes?
14. ¿Día / Semana / Mes (y el tipo de reporte) se eligen con un control segmentado único?
15. ¿Han desaparecido todos los emojis y todas las flechas de texto (◀ ▶ ↑ ↓ ←) de la interfaz?
16. ¿Todos los íconos tienen el mismo grosor de línea?
17. ¿Cada fila del catálogo muestra como máximo un control además de la propia fila (el menú ⋯)?
18. ¿La insignia "Predeterminado" está en la misma posición en todas las filas del catálogo?
19. ¿Las flechas del selector de año están a la misma distancia del borde y tienen el mismo tamaño?

**Estados**
20. ¿Un control deshabilitado se ve más apagado que uno activo, nunca más resaltado?
21. ¿Se reconoce la pestaña activa sin leer su texto (color e indicador)?
22. ¿Al tocar un botón o un chip se nota una respuesta inmediata?
23. ¿En un día sin registros aparece un solo mensaje vacío y no se muestran los filtros?
24. ¿Ninguna pantalla muestra el mismo mensaje de "sin datos" más de una vez?
25. ¿En Ajustes, el catálogo sin confirmar se muestra como aviso destacado y no como nota gris?
26. ¿Los avisos del 80 % y del 100 % se distinguen también por ícono y texto, no solo por color?

**Densidad**
27. ¿En Reportes, en un teléfono de unos 360 × 780 dp, la vista previa se ve sin desplazarse?
28. ¿En Día, el botón "Agregar gasto" está visible siempre, sin desplazarse?
29. ¿Los filtros plegados muestran en una línea qué filtro está activo?

**Paridad funcional**
30. ¿Se pueden hacer exactamente las mismas acciones que antes (registrar, editar, filtrar, presupuestar, comparar, exportar, respaldar, restaurar, gestionar el catálogo e ítems), sin que falte ninguna opción?
31. ¿Una instalación existente conserva todos sus datos al actualizar, y un respaldo hecho antes se restaura igual?
32. ¿El PDF y el Excel contienen los mismos datos, columnas y totales que antes, en español y con formato `$1.234,56`?
33. ¿La app sigue funcionando sin conexión, incluidas las fuentes?

## 11. Relación con specs anteriores

Esta feature **modifica la spec 002**, y `specs/README.md` debe reflejarlo. Las specs 001 y 003 no cambian funcionalmente.

| Spec 002 | Cambio que introduce la 004 |
|----------|-----------------------------|
| FR-001 (no cambiar ningún texto) | Excepción acotada: los mensajes de estado vacío por contexto (sección 7) y el aviso de catálogo sin confirmar en Ajustes. Ningún otro texto cambia. |
| FR-004 (mismo orden de elementos) | Se permite la reorganización de la sección 7: cifra protagonista arriba, filtros plegados, botón anclado y menú ⋯ en Catálogo. Se mantienen pestañas, pantallas y gráficos. |
| FR-004a / FR-006 (excepción de emojis) | Se eliminan los emojis y se usan íconos de línea. |
| FR-005 (azul marino, grises neutros) | Se reemplaza por la paleta de la sección 5.1 (crema y tinta cálida, acento terracota). |
| FR-006 (series en tonos del principal) | Las series pasan a ser una rampa de `tinta`. |
| FR-007 (fuente del sistema, 5 niveles) | Se usan Fraunces e Inter incluidas en la app, con 7 niveles. |
| FR-008 (6 valores de espaciado) | Se usa la escala de 8 valores de la sección 5.4. |
| FR-011 (total azul marino con línea) | El total va en Fraunces `tinta` con línea `borde`. |
| FR-012 (presionado al 75 %, seleccionado en acento) | Se aplican los estados de la sección 5.7. |
| FR-015 (Excel azul marino) | Los encabezados van en `tinta`. |
| FR-017 (área táctil de 44) | Pasa a 48, con los mismos criterios de contraste y valores nuevos verificados. |
| FR-022 (splash azul marino) | El splash pasa a crema con el símbolo en terracota. |

Se mantienen sin cambios en la 002 los FR-002/003 (información de exportados, ya actualizados por 003), FR-009, FR-010 (reglas de color de montos, con nuevos valores), FR-013/014, FR-016, FR-018 a FR-021 y el tope del 130 %.

## 12. Restricciones (para el plan)

- **Sin dependencias npm nuevas si es posible.** Las fuentes se incluyen como archivos (OFL) y se cargan con la librería de fuentes que el proyecto ya tiene. Los íconos se toman de un juego ya disponible en el proyecto. Si se necesita algo más, se justifica en el plan (principio I).
- **El formato de `datos.json` y del respaldo no cambia** (sigue en v2), salvo que D1 se resuelva con migración.
- Los tokens viven en la guía visual única. El PDF genera su CSS desde ella y embebe las fuentes para que se vea igual sin conexión.
- Lint, typecheck y tests en verde. Las pruebas de presentación existentes se actualizan para los nuevos valores.

## 13. Fuera de alcance

- Cualquier función, cálculo, aviso, reporte, columna o regla de negocio nueva, o la retirada de alguna existente.
- Tema oscuro, tabletas, orientación horizontal y versión web.
- Ilustraciones, mascotas, animaciones decorativas, sonidos y vibración.
- Un logotipo nuevo (solo cambian los colores del ícono actual).
- Personalizar la apariencia de la app desde Ajustes (temas, tamaños, acento).
- Fuentes propias en Excel.
- Cambiar textos aparte de los indicados en la sección 11 (FR-001).
- Reescribir la navegación o la estructura de pestañas.

## 14. Decisiones abiertas (para `/speckit.clarify`)

| # | Pregunta | Recomendación |
|---|----------|---------------|
| D1 | Las categorías predeterminadas ya guardadas en los teléfonos tienen los colores de semáforo antiguos (`#2E7D32`, `#EF6C00`, `#C62828`, `#1565C0`, `#546E7A`). ¿Se pasan a la paleta nueva? | Sí, **solo si siguen exactamente con su color original de fábrica** (el usuario no los cambió), mediante una migración pura que no toca colores elegidos por el usuario. Esto implica subir a esquema v3. La alternativa sin migración es dejarlos como están y aplicar la paleta nueva solo a instalaciones nuevas. |
| D2 | ¿Se oculta el selector de año en Ajustes y Catálogo, donde no filtra nada? | Sí, ocultarlo en esas dos pantallas. Es un cambio de presentación sin efecto en datos. |
| D3 | Con el texto al 130 %, "Presupuesto" puede no caber en una pestaña de unos 72 dp. ¿Se permite pasar a dos líneas o se acorta la etiqueta? | Permitir dos líneas antes que cambiar el texto. |
| D4 | ¿El PDF embebe Fraunces e Inter (pesa más) o usa serif y sans-serif estándar del sistema? | Embeberlas, porque el PDF es la cara de la app ante la familia y el contador. |
