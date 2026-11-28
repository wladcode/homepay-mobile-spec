# Data Model: HomePaymentControl v0

Todos los datos viven en un único objeto `Datos`, guardado en `datos.json` dentro del
teléfono. El respaldo usa el mismo esquema (ver
[contracts/formato-respaldo.md](./contracts/formato-respaldo.md)).

Convenciones:
- **Montos**: enteros en centavos (`2500` = $25,00). Siempre ≥ 0; en gastos > 0.
- **Fecha**: texto `AAAA-MM-DD` (fecha local, sin hora).
- **Marca de tiempo**: texto ISO 8601 con hora (`2026-11-18T14:03:22.120Z`).
- **id**: texto único. Reglas de id por entidad abajo.

## Datos (raíz)

| Campo | Tipo | Notas |
|-------|------|-------|
| `version` | número | Versión del esquema. v0 = `1`. |
| `catalogoConfirmado` | booleano | `false` al instalar. Mientras sea `false` no se pueden registrar gastos (FR-005). No se combina al restaurar (es propio del teléfono). |
| `tipos` | TipoGasto[] | |
| `gastos` | Gasto[] | |
| `presupuestos` | PresupuestoMensual[] | |
| `eliminados` | RegistroEliminado[] | |

El **año seleccionado** no se guarda: vive en memoria y arranca en el año en curso (FR-002).

## TipoGasto

| Campo | Tipo | Reglas |
|-------|------|--------|
| `id` | texto | Predeterminados: fijo (`necesarios`, `no-necesarios`, `pago-deudas`, `servicios-basicos`, `otros`). Personalizados: UUID. |
| `nombre` | texto | Obligatorio, 1–40 caracteres, único sin distinguir mayúsculas ni espacios extremos (FR-006). Bloqueado si `predeterminado` (FR-007/008). |
| `color` | texto | Color hex de una paleta fija; hace de "color/ícono". |
| `descripcion` | texto | Opcional. |
| `orden` | número | Posición en listas. |
| `predeterminado` | booleano | `true` solo para los 5 precargados (FR-004). No se pueden eliminar ni renombrar. |
| `modificado` | marca de tiempo | Se actualiza en cada cambio. |

**Eliminar un tipo personalizado** (FR-009): se cuentan los gastos con ese `tipoId` y los
presupuestos que tengan un proyectado para él; se muestra "N gastos y M meses de presupuesto
afectados" y se ofrece:
- **Reasignar** a otro tipo: los gastos cambian de `tipoId`; en cada presupuesto el monto
  proyectado se suma al del tipo destino (el total del mes no cambia, la regla de ingresos se
  mantiene). Todos los registros tocados actualizan `modificado`.
- **Eliminar**: se eliminan esos gastos y se quitan esas partidas proyectadas; cada gasto
  eliminado genera su `RegistroEliminado`.
En ambos casos se registra el `RegistroEliminado` del tipo. Nada cambia sin confirmar.

## Gasto

| Campo | Tipo | Reglas |
|-------|------|--------|
| `id` | texto (UUID) | |
| `fecha` | Fecha | Dentro del año seleccionado (FR-003) y ≤ hoy: "La fecha del gasto no puede ser futura" (FR-011). |
| `monto` | centavos | > 0: "El monto del gasto debe ser mayor a cero". Máx. 2 decimales en la entrada. |
| `tipoId` | texto | Debe existir en `tipos`. Editable ("mover", FR-012). |
| `descripcion` | texto | Opcional. |
| `reposicion` | booleano | Si `true`, **no** suma a totales de gasto; se cuenta aparte (FR-013). |
| `modificado` | marca de tiempo | |

## PresupuestoMensual

| Campo | Tipo | Reglas |
|-------|------|--------|
| `id` | texto `AAAA-MM` | Uno por mes; el id es el propio mes, así coincide entre teléfonos. Año = año seleccionado. |
| `ingresos` | Partida[] | Al menos una con monto > 0 para poder guardar. |
| `proyectados` | { tipoId: centavos } | Montos ≥ 0 por tipo; tipos sin entrada = sin proyectado. |
| `ahorros` | Partida[] | |
| `inversiones` | Partida[] | |
| `modificado` | marca de tiempo | |

**Partida** (ingreso / ahorro / inversión): `{ nombre: texto obligatorio, monto: centavos ≥ 0 }`.

**Regla de guardado** (FR-018): `Σproyectados + Σahorros + Σinversiones ≤ Σingresos`; si no,
error "Los gastos proyectados más ahorros e inversiones no pueden superar los ingresos".
**Saldo libre** (derivado) = ingresos − proyectados − ahorros − inversiones.

## RegistroEliminado

| Campo | Tipo | Notas |
|-------|------|-------|
| `entidad` | `"gasto"` \| `"tipo"` \| `"presupuesto"` | |
| `id` | texto | id del registro eliminado. |
| `eliminado` | marca de tiempo | Cuenta como su última modificación (FR-032). |

No se muestra al usuario. Se incluye en el respaldo. Si un registro vuelve a crearse con el
mismo id (p. ej., un presupuesto del mismo mes), se quita de esta lista.

## Valores derivados (no se guardan)

Calculados en `src/logica/calculos.ts` cada vez que se muestran:

- **Total por tipo** en un periodo = Σ montos de gastos con `reposicion = false`.
- **Conteo de gastos** y **conteo/monto de reposiciones** por tipo, por separado.
- **Proyectado vs. real** por tipo y mes, con diferencia (FR-019).
- **Aviso de presupuesto** por tipo y mes (FR-020/021):

| Situación | Aviso |
|-----------|-------|
| Mes sin presupuesto | Ninguno; se muestra "sin presupuesto". |
| Proyectado > 0 y real ≥ 80% y ≤ 100% | "80% alcanzado" |
| Proyectado > 0 y real > 100% | "Presupuesto superado" |
| Proyectado ausente o $0,00 y real > 0 | "Presupuesto superado — sin proyectado" |
| Otro caso | Ninguno |

## Combinación de respaldos

Implementado en `src/logica/respaldo.ts` como función pura
`combinar(local, respaldo) → { resultado, resumen }`; se muestra el `resumen` (nuevos,
actualizados, sin cambios) y solo al confirmar se guarda `resultado` (FR-033).

1. **Validar** el archivo completo (ver contrato). Si falla → mensaje claro y no se toca nada
   (FR-034).
2. **Tipos personalizados**: se emparejan por id o, si no, por nombre sin distinguir
   mayúsculas. Si se emparejan por nombre con id distinto, los gastos y proyectados del
   respaldo se re-apuntan al id local (no se duplica el tipo).
3. **Por cada registro** (tipo, gasto, presupuesto) presente en cualquiera de los lados, se
   toma la "última versión" de cada lado: su `modificado`, o la fecha de su
   `RegistroEliminado`. **Gana la más reciente**:
   - si gana una eliminación → el registro queda eliminado (no reaparece);
   - si gana una versión con datos → el registro queda con esos datos (y se quita su
     `RegistroEliminado`).
4. **Presupuestos** se toman completos (nunca se mezclan partidas de dos versiones), por lo que
   el resultado siempre cumple la regla de ingresos.
5. **Resumen**: *nuevo* = no existía localmente y queda; *actualizado* = existía y gana el
   respaldo; *sin cambios* = gana la versión local o son iguales. Las eliminaciones que ganan
   localmente no cuentan como nuevos (escenario US6-4).
6. `catalogoConfirmado` no se modifica.
