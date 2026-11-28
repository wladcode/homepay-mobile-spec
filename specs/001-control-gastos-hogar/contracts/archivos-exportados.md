# Contrato: reportes exportados (PDF y Excel)

Lo que el usuario recibe al exportar (FR-026…FR-029). Todo en español de Ecuador; montos
`$1.234,56` en PDF y como número con formato moneda USD en Excel.

## Común a los tres reportes

- **Nombre**: `HomePaymentControl-<reporte>-<periodo>.pdf|.xlsx`
  (p. ej., `HomePaymentControl-detalle-2026-03.xlsx`).
- **Encabezado** (primeras líneas en PDF; primeras filas en Excel): título del reporte,
  año seleccionado, periodo (día / semana / mes / rango de meses / año), filtro de tipo
  ("Todos" o la lista) y filtro de reposición ("Todos", "Solo gastos", "Solo reposiciones"),
  fecha de generación.
- **Sin datos**: si el filtro no devuelve registros no se genera archivo y se muestra
  "No hay datos disponibles para este periodo" (FR-029).
- Las reposiciones nunca suman al total de gastos; se reportan en columnas propias.

## 1. Resumen por tipo y periodo

| Tipo | N.º gastos | Total gastos | N.º reposiciones | Monto reposiciones |
|------|-----------|--------------|------------------|--------------------|

Última fila: **Total**.

## 2. Comparativa entre meses

Una fila por tipo, una columna de total por cada mes elegido, y para dos meses además
"Diferencia $" y "Diferencia %" (último vs. primero). Última fila: **Total**.

## 3. Detalle de registros

| Fecha | Monto | Tipo | Descripción | Reposición (Sí/No) |
|-------|-------|------|-------------|--------------------|

Una fila por registro filtrado, ordenadas por fecha (US5-1: 12 gastos → 12 filas de datos
debajo del encabezado). Fecha en formato `DD/MM/AAAA`.

## Entrega

El archivo se crea en la carpeta temporal de la app y se abre el menú de compartir del
teléfono para que el usuario lo guarde o envíe. La app no lo sube a ningún lado.
