# Estado del producto — HomePaymentControl

App móvil sin conexión para que familias en Ecuador registren gastos, los comparen con un presupuesto mensual, vean un dashboard, exporten PDF/Excel y respalden sus datos.

| Spec | Feature | Estado |
|------|---------|--------|
| [001](./001-control-gastos-hogar/spec.md) | Control de gastos del hogar (v0): gastos, catálogo de tipos, presupuesto, dashboard, reportes, exportes y respaldo | Implementada |
| [002](./002-rediseno-visual-profesional/spec.md) | Rediseño visual profesional (guía visual única en `tema.ts`, también en PDF/Excel) | Implementada |
| [003](./003-items-catalogo/spec.md) | Ítems por categoría del catálogo: cada gasto lleva categoría e ítem; ítems sugeridos; gestión de ítems; esquema de datos v2 | Implementada |

## Reglas vigentes que cambiaron entre specs

- **Eliminar una categoría personalizada**: rige **FR-011 de la spec 003**, que **reemplaza FR-009 de la spec 001**. Si la categoría tiene gastos o montos proyectados, la eliminación se bloquea (ya no se ofrece "reasignar" ni "eliminar todo"). Si no tiene vínculos, se elimina con todos sus ítems tras confirmar.
- **Formato de datos y respaldo**: versión 2 desde la spec 003 ([contrato](./003-items-catalogo/contracts/formato-respaldo-v2.md)). Los datos y respaldos v1 se migran automáticamente al abrirlos.
