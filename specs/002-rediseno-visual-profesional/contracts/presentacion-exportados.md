# Contrato: presentación de los reportes exportados

El **contenido** (nombres de archivo, líneas de encabezado, columnas, filas, totales, formato de
fecha y montos, comportamiento sin datos, entrega) es exactamente el de
[001/contracts/archivos-exportados.md](../../001-control-gastos-hogar/contracts/archivos-exportados.md)
y no cambia. Este contrato solo define **cómo se presenta**.

## PDF (A4 vertical)

```text
┌──────────────────────────────────────────────────────────┐
│ HOMEPAYMENTCONTROL               (secundario, primario)  │
│ Resumen por tipo y periodo       (tituloPantalla)        │
│ Año 2026 · Periodo: marzo · Tipo: Todos · …  (secundario)│
│ ════════════════════════════════ (línea primario 2px)    │
│ ┌──────────┬────────┬───────────┬─────┬────────────┐     │
│ │ Tipo     │ N.º    │ Total     │ …   │            │ ← thead fondo primario, texto blanco,
│ ├──────────┼────────┼───────────┼─────┼────────────┤   se repite en cada página
│ │ necesarios│    4  │  $120,00  │     │            │ ← filas alternas (fila-alterna)
│ │ …        │        │           │     │            │   montos a la derecha, tabulares
│ ├══════════╪════════╪═══════════╪═════╪════════════┤
│ │ Total    │   12   │  $450,00  │     │            │ ← peso 700, color primario, línea superior
│ └──────────┴────────┴───────────┴─────┴────────────┘     │
│                                                          │
│ Generado: 27/11/2026 14:03                               │ ← pie (secundario), sin n.º de página
└──────────────────────────────────────────────────────────┘
```

- La primera línea de `reporte.encabezado` es el título. Las demás se muestran juntas en
  `texto.secundario`. Ninguna línea cambia de texto.
- La línea "HomePaymentControl" es el único texto nuevo y es solo de presentación (FR-014). Va en
  mayúsculas mediante CSS (`text-transform`); el texto no cambia.
- El pie repite **literalmente** la línea `Generado: …` que ya trae `reporte.encabezado`, sin
  texto nuevo (FR-001). No hay número de página en ninguna plataforma, para que el
  PDF sea idéntico en Android e iOS (FR-014).
- Ninguna fila se corta entre páginas (`break-inside: avoid`).
- Montos negativos y diferencias (FR-010, research D18). El texto de la celda no cambia:
  - Las celdas de "Diferencia $" y "Diferencia %" de la comparativa de 2 meses llevan la clase
    `sube` (`> 0`, `var(--color-error)`) o `baja` (`< 0`, `var(--color-exito)`). Con 0 no
    llevan clase.
  - Cualquier otra celda de monto negativa lleva la clase `negativo` (`var(--color-error)`).
  - En la fila de total, las reglas `tr.total td.sube`, `tr.total td.baja` y
    `tr.total td.negativo` son más específicas que `tr.total td` (color `primario`), así que la
    fila Total de la comparativa conserva el rojo o el verde de sus diferencias.

## Excel (.xlsx)

| Fila | Contenido (igual que hoy) | Presentación nueva |
|------|---------------------------|--------------------|
| 1 | Título del reporte | Negrita, Calibri 12 pt, combinada a lo ancho de la tabla |
| 2…k | Año, periodo, filtros, fecha | Calibri 9 pt (`texto.secundario.tamanoPdf`), color `textoSecundario` |
| k+1 | (vacía) | Sin cambios |
| k+2 | Encabezados de columna | Negrita, texto blanco, fondo `primario` `#1F3A5F`, borde inferior; autofiltro sobre esta fila y los datos |
| k+3… | Filas de datos | Calibri 10 pt; montos numéricos con `"$"#,##0.00` y % con `0.0"%"` (como hoy) |
| última | Total (resumen/comparativa) | Negrita, borde superior `primario`; sin cambios de valor |

- Diferencias y negativos: la misma regla que el PDF, aplicada como color de fuente del estilo
  de la celda (`argb(colores.error)` / `argb(colores.exito)`). El valor y el formato numérico no
  cambian.
- Anchos: `wch` = máx(10, mín(50, longitud del texto más largo de la columna + 2)).
- Nombre de la hoja: sin cambios (`Reporte`).
- Librería: `xlsx-js-style`, que reemplaza a `xlsx` con la misma API (research D8). Los colores
  salen de `tema.ts`.
