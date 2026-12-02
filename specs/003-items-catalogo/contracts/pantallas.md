# Contrato: pantallas y mensajes

Todos los diálogos usan `mostrarDialogo` y todos los textos `Texto`, con la guía visual de `tema.ts` (spec 002).

## Catálogo (`/catalogo`) — cambia

- Cada tipo de la lista suma un botón **"Ítems (N)"**, donde N es la cantidad de ítems, que abre `/items?tipoId=<id>`.
- **Eliminar** un tipo:
  - Predeterminado: "No se puede eliminar" / "Este tipo de gasto no puede ser eliminado" (sin cambios).
  - Con vínculos: "No se puede eliminar" / `"<nombre>" tiene {G gastos} y {M meses de presupuesto} asociados. Para eliminarlo, primero cambia o elimina esos gastos y quita sus montos proyectados.` Se usa singular cuando el número es 1.
  - Sin vínculos: "Eliminar tipo" / `¿Eliminar el tipo "<nombre>" y sus {N ítems}?`, con los botones [Cancelar] [Eliminar].
- Desaparecen los diálogos "Reasignar a…" y "Eliminar todo".

## Ítems de una categoría (`/items?tipoId=`) — nueva

- Título: el nombre de la categoría.
- La lista muestra los ítems en orden alfabético. Cada uno tiene los botones **Editar** y **Eliminar**.
- Si no hay ítems, se muestra "No hay ítems disponibles" (componente `SinDatos`).
- **Agregar ítem** abre un formulario con el campo Nombre (máximo 40 caracteres) y los botones [Guardar] [Cancelar].
- **Editar** abre el formulario con Nombre y **Categoría** (chips de las categorías). Cambiar la categoría equivale a moverlo.
  - Si el ítem tiene gastos, debajo de los chips se muestra: `Sus {N gastos} pasarán a la nueva categoría.`
- **Eliminar**:
  - Si está en uso: "No se puede eliminar" / `"<nombre>" está asociado a {N gastos}.`
  - Si no: "Eliminar ítem" / `¿Eliminar el ítem "<nombre>"?`, con los botones [Cancelar] [Eliminar].
- Si el `tipoId` no existe (por ejemplo, se eliminó mientras la pantalla estaba abierta), vuelve atrás.

### Mensajes de validación del nombre

| Caso | Mensaje |
|------|---------|
| Vacío o solo espacios | El nombre es obligatorio |
| Más de 40 caracteres | El nombre debe tener como máximo 40 caracteres |
| Caracteres no permitidos | Usa solo letras, números, espacios y los signos . , - / |
| Repetido en la categoría | Ya existe un ítem con ese nombre en esta categoría |
| Repetido en el destino al mover | Ya existe un ítem con ese nombre en la categoría de destino |

## Formulario de gasto (`/gasto`) — cambia

Los chips de "Tipo" se reemplazan por el control **"Categoría e ítem"** (`SelectorItem`), que es **solo un buscador** (FR-015 revisado: sin chips de categorías ni de ítems):

1. Campo de búsqueda con el texto de ayuda "Busca por categoría o ítem".
2. **Con texto**:
   - Se listan filas "categoría › ítem" (punto de color de la categoría).
   - Al tocar una, se fijan ambos y se limpia la búsqueda.
   - Si el texto coincide con una categoría, se listan todos sus ítems (orden alfabético).
   - Si no hay coincidencias: "No hay ítems disponibles para esta categoría" cuando el texto coincide con alguna categoría sin ítems; si no, "Sin resultados".
3. **Sin texto**: no se muestran chips; solo la selección actual.
4. **Selección actual**: se muestra como "categoría › ítem". Categoría e ítem cambian siempre juntos al elegir un resultado. Si la categoría elegida no tiene ítems (gasto antiguo): "No hay ítems disponibles para esta categoría".
5. **Gasto antiguo sin ítem**: se abre con su categoría elegida y el ítem vacío.

### Mensajes de error al guardar

| Caso | Mensaje |
|------|---------|
| Sin categoría | Selecciona una categoría y un ítem |
| Categoría sin ítems | No hay ítems disponibles para esta categoría |
| Categoría elegida, sin ítem | Selecciona un ítem |
| Categoría o ítem ya no existen, o el ítem no pertenece a la categoría | La categoría o el ítem seleccionados ya no existen en el catálogo |

## Confirmar catálogo (`/confirmar-catalogo`) — cambia

Debajo de cada tipo se muestran sus ítems en una línea secundaria, separados por coma y en orden alfabético. Por ejemplo, "agua, internet, luz, teléfono".

## Sin cambios

Día, presupuesto, dashboard, reportes, exportes PDF/Excel y ajustes. En ajustes solo cambia el código interno de restauración; la interfaz es la misma.
