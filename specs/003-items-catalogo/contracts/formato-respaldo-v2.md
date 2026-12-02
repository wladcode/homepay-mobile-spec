# Contrato: formato de datos y respaldo v2

Extiende [formato-respaldo.md de la spec 001](../../001-control-gastos-hogar/contracts/formato-respaldo.md). Solo se listan las diferencias.

## Envoltura

```json
{
  "app": "HomePaymentControl",
  "tipoArchivo": "respaldo",
  "version": 2,
  "creado": "2026-12-01T15:00:00.000Z",
  "datos": { "tipos": [], "items": [], "gastos": [], "presupuestos": [], "eliminados": [] }
}
```

## Cambios en `datos`

- **`items`** (nuevo, obligatorio en v2):
  ```json
  { "id": "servicios-basicos--luz", "tipoId": "servicios-basicos", "nombre": "luz", "modificado": "2000-01-01T00:00:00.000Z" }
  ```
- **`gastos[].itemId`** (nuevo, opcional): texto con el id de un ítem.
- **`eliminados[].entidad`**: ahora también admite `"item"`.

## Compatibilidad

| Archivo recibido | Comportamiento |
|------------------|----------------|
| `version: 1` | Se acepta y se migra en memoria (data-model, "Migración"). Se restaura normalmente. |
| `version: 2` | Se acepta. |
| `version > 2` | Se rechaza: "El archivo seleccionado no es un respaldo válido de HomePaymentControl. Actualiza la aplicación para restaurar este respaldo". |
| Respaldo v2 abierto en una app v1 | La app v1 ya lo rechaza con el mismo mensaje (comportamiento existente). |

## Reglas de validación nuevas (respaldo inválido si se incumplen)

- Cada ítem tiene `id` no vacío, `tipoId` de texto, `nombre` válido según R6 (1–40 caracteres) y `modificado` como fecha válida.
- Los ids de ítem no se repiten.
- El `tipoId` de cada ítem existe en los tipos del respaldo o del teléfono.
- No hay dos ítems con el mismo nombre normalizado en el mismo tipo.

Un `gastos[].itemId` que no existe **no** invalida el respaldo: el gasto queda "sin ítem" al combinar (research R10).

## Reglas de combinación nuevas

1. Los ítems con el mismo nombre normalizado en el mismo tipo se tratan como uno solo (gana el id local).
2. Por cada ítem gana la versión más reciente; una eliminación cuenta como versión.
3. Los ítems de un tipo que ya no existe se descartan.
4. A los gastos con `itemId` inexistente se les quita el ítem.
5. El `tipoId` de cada gasto con ítem se alinea al del ítem.
