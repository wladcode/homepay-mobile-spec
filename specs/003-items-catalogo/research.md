# Research: Ítems por categoría del catálogo

Todas las dudas de producto se resolvieron en la spec (sección *Clarifications*). Este documento registra las decisiones técnicas.

## R1. Dónde vive el ítem

- **Decisión**: una lista plana `Datos.items: ItemCatalogo[]` con `tipoId`, más un campo opcional `Gasto.itemId`. El gasto **mantiene** su `tipoId`.
- **Rationale**: todos los cálculos (`calculos.ts`, `reportes.ts`, `exportar/`) filtran por `tipoId`. Si el gasto conserva su categoría, FR-021 se cumple sin tocar esos archivos. La combinación de respaldos ya trabaja con listas planas con `id` y `modificado` (`combinarEntidad`), así que los ítems se combinan con el mismo mecanismo.
- **Alternatives considered**:
  - Ítems anidados dentro de cada `TipoGasto`: mover un ítem obligaría a editar dos tipos y la combinación por registro se complica.
  - Quitar `tipoId` del gasto y deducirlo del ítem: rompe los gastos "sin ítem" y obliga a cambiar todos los cálculos.

## R2. Invariante categoría del gasto = categoría del ítem

- **Decisión**: si un gasto tiene `itemId`, su `tipoId` DEBE ser el `tipoId` de ese ítem. Se cumple en tres lugares:
  1. `validarGasto` rechaza el guardado si no coinciden (FR-019).
  2. `aplicarMoverItem` actualiza a la vez el ítem y todos sus gastos.
  3. `combinar` alinea al final cada gasto con el `tipoId` de su ítem.
- **Rationale**: un único punto de verdad sin quitar `tipoId`. En la combinación, mover el ítem fue la acción explícita del usuario, así que gana la categoría del ítem.
- **Alternatives considered**: no alinear en la combinación. Se descartó porque podría dejar un gasto "luz" contado en "necesarios".

## R3. Migración de datos v1 → v2

- **Decisión**: `VERSION_ESQUEMA = 2`. Una función pura `migrarDatos(contenido)` en `respaldo.ts` se aplica:
  - en `cargarDatos`, cuando `datos.json` tiene `version: 1`;
  - en `validarRespaldo`, cuando el respaldo tiene `version: 1`.

  La migración agrega `items` con los sugeridos de los tipos predeterminados y deja los gastos sin `itemId`. El archivo se reescribe en v2 con el siguiente guardado normal; no hace falta una escritura especial.
- **Rationale**: es la forma más simple de cumplir "se conservan todos los gastos" (SC-006). Como es una función pura, se puede probar con datos v1 reales.
- **Alternatives considered**: ítems sugeridos solo en instalaciones nuevas. La spec (Assumptions) pide que también los reciban los usuarios existentes.

## R4. Identificadores y marca de tiempo de los ítems sugeridos

- **Decisión**:
  - **Id fijo**: `"<tipoId>--<slug>"`, por ejemplo `servicios-basicos--luz` o `pago-deudas--tarjeta-de-credito`.
  - **Marca fija**: `modificado = "2000-01-01T00:00:00.000Z"`.
  - Los ítems creados por el usuario usan `Crypto.randomUUID()` (igual que los tipos) y la hora actual.
- **Rationale**: con un id fijo, el mismo sugerido en dos teléfonos o respaldos es el mismo registro y no se duplica. Con una marca antigua, cualquier edición o eliminación hecha por el usuario es siempre más reciente y gana al combinar, así que un sugerido que el usuario eliminó no resucita al restaurar un respaldo v1 (Edge Cases de la spec).
- **Alternatives considered**: usar la hora de la migración. Se descartó porque un respaldo v1 migrado más tarde le ganaría a una eliminación local anterior.

## R5. Comparación sin mayúsculas ni tildes

- **Decisión**: `normalizarTexto(s) = s.trim().toLocaleLowerCase("es")` y luego reemplazar á→a, é→e, í→i, ó→o, ú→u, ü→u con una tabla propia (sin `String.prototype.normalize`). Se usa para:
  - duplicados de ítems (FR-006);
  - orden alfabético (FR-002, FR-015), comparando las claves normalizadas con `localeCompare("es")` y desempatando por el nombre original;
  - búsqueda (FR-014).

  `normalizarNombre` de los tipos **no cambia**: la regla de la spec 001 para tipos sigue igual.
- **Rationale**: el conjunto de caracteres permitido es cerrado (R6), así que una tabla de seis letras cubre todos los casos. Además da el mismo resultado en Hermes y en Jest, sin depender de que el motor traiga Intl/ICU completo.
- **Alternatives considered**: `normalize("NFD")` con expresión regular de diacríticos. Funciona, pero depende del soporte de ICU del motor y no aporta nada con este conjunto de caracteres.

## R6. Caracteres permitidos y largo

- **Decisión**: el nombre recortado debe cumplir `^[A-Za-zÁÉÍÓÚáéíóúÑñÜü0-9 .,\-/]+$`, no quedar vacío y tener como máximo 40 caracteres (FR-005). Los espacios internos repetidos se conservan tal cual.
- **Rationale**: es la traducción literal de lo acordado ("letras con tildes, ñ y ü, números, espacios y `. , - /`"). Una clase explícita evita aceptar letras de otros alfabetos, cosa que haría `\p{L}`.
- **Alternatives considered**: `\p{L}`. Se descartó por ser más amplio que lo acordado.

## R7. Buscador combinado

- **Decisión**: se usa una función pura `buscarItems(tipos, items, texto)`:
  - Devuelve pares `{ tipo, item }` cuyo nombre de ítem **o** nombre de categoría contiene el texto normalizado (si coincide la categoría, entran todos sus ítems).
  - Ordena por categoría (orden del catálogo) y luego por ítem (alfabético).
  - Si el texto está vacío, devuelve lista vacía y el control muestra solo la selección actual.

  Se usa en `SelectorItem.tsx`:
  - un `Campo` de texto;
  - debajo, los resultados como filas "categoría › ítem" que se pueden tocar;
  - sin texto, solo la selección actual (revisión: se retiró la navegación por chips categoría → ítems porque duplicaba el buscador y recargaba la pantalla).
- **Rationale**: cumple FR-014..FR-016 con controles que ya existen (`Campo`, `Chip`, `FilaChips`, `FilaTabla`), sin listas desplegables nativas ni librerías. Escribir el nombre de una categoría lista todos sus ítems, así que la navegación por chips no aporta nada que el buscador no cubra.
- **Alternatives considered**: un modal de pantalla completa con `FlatList`. Se descartó porque es más código, y con cientos de ítems como máximo no hace falta virtualizar.

## R8. Nueva regla de eliminación de categorías (reemplaza FR-009 de 001)

- **Decisión**:
  - `validarEliminarTipo(tipo, datos)` devuelve un error si el tipo es predeterminado, o si tiene gastos o meses con monto proyectado. El mensaje se arma con el conteo de `impactoEliminarTipo`, que se reutiliza.
  - `aplicarEliminarTipo(datos, tipoId, ahora)` pierde el parámetro de opción. Quita el tipo y sus ítems y registra ambos en `eliminados`.
  - Se eliminan `OpcionEliminarTipo`, el modo "reasignar" y sus diálogos en `catalogo.tsx`, y se reescriben las pruebas de `calculos.test.ts`.
- **Rationale**: el bloqueo hace innecesarios los dos modos. Mantener código muerto va contra el Principio I.
- **Alternatives considered**: dejar `reasignar` para un uso futuro. Se descartó por el Principio III.

## R9. Eliminar ítem y "gastos vigentes"

- **Decisión**: un ítem está en uso si algún gasto de `datos.gastos` tiene ese `itemId`. Los gastos eliminados ya no están en esa lista (solo en `eliminados`), así que no cuentan, como pide la spec. Al eliminar un ítem se registra `{ entidad: "item", id, eliminado }`.
- **Rationale**: aprovecha que los gastos borrados ya salen de la lista.

## R10. Combinación de respaldos con ítems

- **Decisión**: `combinar` sigue estos pasos:
  1. Reapunta tipos por nombre, como hoy.
  2. Reapunta ítems del respaldo que coinciden por `(tipoId, normalizarTexto(nombre))` con un ítem local de otro id. Aplica a sus gastos y a `eliminados` de entidad "item".
  3. Combina los ítems con `combinarEntidad("item", …)`.
  4. Descarta los ítems cuyo tipo ya no existe.
  5. A los gastos cuyo `itemId` no existe les quita `itemId` (quedan "sin ítem").
  6. Alinea el `tipoId` de cada gasto con el de su ítem (R2).

  Los ítems entran en el conteo del resumen (`nuevos`, `actualizados`, `sinCambios`), como los demás registros.
- **Validación del respaldo**: es inválido si un ítem no tiene la forma correcta, si apunta a un tipo que no está ni en el respaldo ni en el teléfono, o si hay ids repetidos. Un `itemId` de gasto que no existe **no** lo invalida: se limpia al combinar. Con esto se acepta un respaldo producido por la v1 migrada sin rechazar casos recuperables.
- **Rationale**: es el mismo patrón de `mapearTipos` y `reapuntar` que ya existe y está probado.
