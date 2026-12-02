# Contrato: presentación de los reportes exportados — "Cuaderno cálido"

El **contenido** (nombres de archivo, líneas de encabezado, columnas, filas, totales, formato de montos,
año, periodo y filtros) sigue definido por las specs 001 y 003 y por `src/logica/reportes.ts`, que no
cambia su salida (FR-003, SC-032). Este contrato fija solo la **presentación**. Todos los valores salen
de `tema.ts` ([guia-visual.md](./guia-visual.md)).

## PDF (`src/exportar/pdf.ts`, FR-040)

| Elemento | Presentación |
|----------|--------------|
| Página | A4, márgenes actuales, fondo blanco |
| Fuentes | `@font-face` de `fuentesPdf.ts` (base64, subconjunto latino): Fraunces 600, Inter 400 e Inter 600. Ninguna petición de red |
| Nombre de la app | "HomePaymentControl" en Fraunces 600 y `tinta`, con una línea de 1 pt `acento` debajo |
| Título del reporte | `h1` en Fraunces 600 (`--texto-tituloPantalla`), mismo texto que hoy |
| Año, periodo, filtros | Inter 400 `tintaSecundaria`, mismas líneas que hoy, separadas del contenido |
| Tabla | Inter con `font-variant-numeric: tabular-nums`; montos a la derecha y sin cortes de línea |
| Encabezado de tabla | Inter 600, `tinta` sobre `superficieHundida`; se repite en cada página |
| Filas | alternas en `fondo`; `break-inside: avoid` (ninguna fila cortada) |
| Total | Fraunces 600 (`--texto-total`), `tinta`, línea superior 1 px `borde` |
| Colores de montos | negativos y aumentos en `error`; disminuciones en `exito` (FR-021) |
| Pie | solo la línea "Generado: …" existente; **sin número de página** |
| Hex literales | ninguno fuera de `:root` (se prueba) |

## Excel (`src/exportar/excel.ts`, FR-041)

| Elemento | Presentación |
|----------|--------------|
| Fuente | la estándar de la hoja de cálculo (no se fija familia) |
| Bloque de encabezado | título en negrita; año, periodo y filtros debajo (mismas líneas que hoy) |
| Encabezados de columna | negrita, texto `FFFFFFFF` sobre `argb(tinta)` |
| Anchos | ajustados al contenido habitual (sin "#####") |
| Montos | número con formato `"$"#,##0.00` y colores por estilo de celda: `colorMonto` / `colorDiferencia` en ARGB; el **valor** no cambia |
| Total | negrita con borde superior delgado |
| Autofiltro y celdas combinadas | como hoy |

## Verificación automática (`tests/presentacion/exportar.test.ts`)

- El HTML contiene `@font-face` con `Fraunces` e `Inter`, ningún `http`/`https` y ningún hex fuera de `:root`.
- Mismos textos visibles que la versión anterior para la muestra fija (título, líneas, celdas, total).
- Excel: mismas celdas y valores numéricos; encabezados con fondo `argb(tinta)`; total en negrita con
  borde superior; negativos con color `argb(error)`.
