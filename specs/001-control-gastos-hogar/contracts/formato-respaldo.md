# Contrato: archivo de respaldo

Es la única interfaz de la app con el exterior que la propia app vuelve a leer, por eso su
formato es un contrato estable. Un respaldo generado por cualquier teléfono con la v0 DEBE
poder restaurarse en cualquier otro (SC-007).

## Nombre del archivo

`HomePaymentControl-respaldo-AAAA-MM-DD.json` (fecha de creación, FR-030 / US6-1).
Si se generan varios el mismo día, el sistema del teléfono decide cómo nombrar copias; la app
no depende del nombre al restaurar.

## Contenido

JSON UTF-8:

```json
{
  "app": "HomePaymentControl",
  "tipoArchivo": "respaldo",
  "version": 1,
  "creado": "2026-11-18T14:03:22.120Z",
  "datos": {
    "tipos":        [ /* TipoGasto[] */ ],
    "gastos":       [ /* Gasto[] */ ],
    "presupuestos": [ /* PresupuestoMensual[] */ ],
    "eliminados":   [ /* RegistroEliminado[] */ ]
  }
}
```

Los campos de cada entidad son los de [data-model.md](../data-model.md). Incluye **todos los
años**. `catalogoConfirmado` no se incluye.

## Reglas de validación al restaurar (FR-034)

El archivo se rechaza completo, sin modificar datos, con el mensaje
**"El archivo seleccionado no es un respaldo válido de HomePaymentControl"** si ocurre
cualquiera de estos casos:

- No es JSON legible.
- `app` ≠ `"HomePaymentControl"` o `tipoArchivo` ≠ `"respaldo"`.
- `version` mayor que la que entiende la app (mensaje adicional: "Actualiza la aplicación
  para restaurar este respaldo").
- Falta alguna de las cuatro listas o no es una lista.
- Algún registro incumple sus reglas: montos no enteros o negativos, gasto con monto 0,
  fecha con formato inválido, gasto que apunta a un tipo inexistente en el archivo ni en el
  teléfono, presupuesto que supera sus ingresos, id repetido dentro de una lista.

## Compatibilidad

- `version` sube solo si cambia el esquema. Una app nueva DEBE poder leer respaldos de
  versiones anteriores.
- `datos.json` interno usa el mismo bloque `datos` más `version` y `catalogoConfirmado`.
