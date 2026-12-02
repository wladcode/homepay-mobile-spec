# Data Model: Ítems por categoría del catálogo (esquema v2)

Parte del modelo de la [spec 001](../001-control-gastos-hogar/data-model.md). Aquí solo se describen los cambios.

## Entidades

### ItemCatalogo (nueva)

| Campo | Tipo | Reglas |
|-------|------|--------|
| `id` | texto | Único. Los sugeridos usan `"<tipoId>--<slug>"` y los del usuario un UUID (research R4). |
| `tipoId` | texto | Id de un `TipoGasto` existente. |
| `nombre` | texto | Recortado, de 1 a 40 caracteres, `^[A-Za-zÁÉÍÓÚáéíóúÑñÜü0-9 .,\-/]+$` (R6). Único dentro de su `tipoId` según `normalizarTexto` (R5). |
| `modificado` | fecha-hora ISO | Se actualiza en cada cambio. Los sugeridos nacen con `2000-01-01T00:00:00.000Z` (R4). |

### Gasto (cambia)

Campo nuevo: `itemId?: string`. Cuando está presente:

- apunta a un `ItemCatalogo` existente, y
- `gasto.tipoId === item.tipoId` (invariante R2).

Cuando falta, el gasto es "sin ítem" (gastos anteriores a la v2). El formulario exige `itemId` al crear o editar (FR-017, FR-020).

### TipoGasto (sin cambios de campos)

Ahora agrupa ítems. Las reglas de nombre de la spec 001 no cambian.

### RegistroEliminado (cambia)

`entidad: "gasto" | "tipo" | "presupuesto" | "item"`.

### Datos (cambia)

```text
Datos {
  version: 2
  catalogoConfirmado: boolean
  tipos: TipoGasto[]
  items: ItemCatalogo[]        ← nuevo
  gastos: Gasto[]              ← con itemId opcional
  presupuestos: PresupuestoMensual[]
  eliminados: RegistroEliminado[]
}
```

## Ítems sugeridos (FR-003)

Son la constante `ITEMS_SUGERIDOS` en `modelo.ts`. Se ordenan al mostrarlos, así que el orden de declaración no importa.

| tipoId | Ítems (id = `tipoId--slug`) |
|--------|-----------------------------|
| `necesarios` | alimentación, educación, salud, transporte, vivienda |
| `no-necesarios` | comida fuera, entretenimiento, ropa, suscripciones |
| `pago-deudas` | préstamo, tarjeta de crédito |
| `servicios-basicos` | agua, internet, luz, teléfono |
| `otros` | varios |

## Migración v1 → v2 (`migrarDatos`)

Entrada: contenido con `version: 1` (de `datos.json` o de un respaldo). Salida:

1. `version = 2`.
2. `items = ITEMS_SUGERIDOS` de los tipos predeterminados presentes en `tipos`.
3. `gastos`, `tipos`, `presupuestos`, `eliminados` y `catalogoConfirmado` quedan **idénticos**.

El contenido v2 no se toca. Un contenido con versión mayor a 2 se rechaza con el mensaje existente "Actualiza la aplicación…".

## Operaciones y reglas (funciones puras)

| Operación | Precondición / validación | Efecto |
|-----------|---------------------------|--------|
| Crear ítem | `validarItem`: nombre válido (R6), no repetido en el tipo | Agrega el ítem |
| Renombrar ítem | `validarItem` excluyendo el propio id | Cambia `nombre` y `modificado` |
| Mover ítem (FR-008) | El destino existe y es distinto; el nombre no está repetido en el destino | `aplicarMoverItem`: el ítem y **todos** sus gastos pasan al `tipoId` destino (con `modificado` actualizado). Los presupuestos no cambian. |
| Eliminar ítem (FR-009) | `validarEliminarItem`: ningún gasto en `datos.gastos` con ese `itemId` | Quita el ítem y registra `{entidad:"item"}` |
| Eliminar tipo (FR-011/012) | `validarEliminarTipo`: no predeterminado, 0 gastos y 0 meses con proyectado | `aplicarEliminarTipo`: quita el tipo y sus ítems y registra todos en `eliminados` |
| Guardar gasto (FR-017..019) | `validarGasto`: el tipo existe; el tipo tiene ítems; el ítem existe y su `tipoId` coincide | Guarda `tipoId` + `itemId` |

## Consultas puras

- `ordenarItems(items)`: alfabético por `normalizarTexto`, desempate por nombre original (R5).
- `itemsDeTipo(items, tipoId)`: filtra y ordena.
- `buscarItems(tipos, items, texto)`: pares `{tipo, item}` (R7).
- `usoItem(datos, itemId)`: número de gastos que lo usan.

## Mensajes

Los textos exactos están en [contracts/pantallas.md](./contracts/pantallas.md).
