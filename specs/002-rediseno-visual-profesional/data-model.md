# Data Model: Rediseño visual profesional

## Datos del usuario: sin cambios

El modelo de [001/data-model.md](../001-control-gastos-hogar/data-model.md) se mantiene **sin
ninguna modificación**: mismas entidades, campos, reglas, `version: 1` del esquema y mismo
formato de respaldo ([001/contracts/formato-respaldo.md](../001-control-gastos-hogar/contracts/formato-respaldo.md)).
No hay migración. `TipoGasto.color` y la paleta de colores de tipos en `src/datos/modelo.ts`
siguen siendo datos del usuario y no forman parte del sistema visual.

Archivos que **no se tocan**: `src/datos/*`, `src/logica/*` y sus pruebas. Se comprueba con
una huella SHA-256 tomada antes de empezar (research D9).

Estado de presentación (no se guarda): en `app/(tabs)/reportes.tsx`, `exportando` pasa de
booleano a `"pdf" | "xlsx" | null` para mostrar el indicador de carga en el botón pulsado
(FR-020, research D14).

Estado de presentación de los diálogos (no se guarda): una cola en memoria dentro de
`src/ui/dialogo.tsx` con los diálogos pendientes (`{ titulo, mensaje?, botones? }`). Se vacía
al cerrar la app (FR-021, research D16).

## Guía visual (configuración de presentación, no se guarda)

Constante de código en `mobile/src/ui/tema.ts`. No se persiste ni va en el respaldo. Estructura
(contrato completo en [contracts/guia-visual.md](./contracts/guia-visual.md)):

| Grupo | Contenido | Regla |
|-------|-----------|-------|
| `colores` | 9 colores base (D2 de research) | Únicos hex de presentación permitidos en `app/`, `src/ui/`, `src/exportar/` |
| `tono(color, intensidad)` | Función que mezcla un color base con blanco | Única forma de obtener fondos suaves, bordes y filas alternas |
| `rampaSeries(n)` | `n` tonos del `primario`, de claro a oscuro | Colores de series en gráficos (n ≥ 1) |
| `texto` | 5 niveles: `tituloPantalla`, `tituloSeccion`, `total`, `normal`, `secundario` → `{ tamano, peso, tamanoPdf }` | Únicos tamaños de letra permitidos |
| `espacio` | `xs 4, s 8, m 12, l 16, xl 24, xxl 32` | Únicos valores de `padding/margin/gap` |
| `radio` | `s 6, m 10` | Únicos radios de borde |
| `textoSobre(color)` | `#FFFFFF` o `colores.texto` | Texto sobre colores de tipo (FR-017) |
| `argb(color)` | `"FFRRGGBB"` | Colores en los estilos de Excel |
| `tactil` | `44` | Alto mínimo de botones, chips y filas tocables |
| `bordeCampo` | `tono(texto, 0.5)` | Borde de campos de formulario, ≥ 3:1 (FR-017) |
| `colorDiferencia(d)` | `error` / `exito` / `texto` | Color de las diferencias de la comparativa (FR-010) |
| `escalaMaximaTexto` | `1.3` | Tope del tamaño de letra del sistema (lo aplica `Texto`) |
| `variablesCss()` | Devuelve el bloque `:root { --… }` | Única fuente de valores del CSS del PDF |

Compatibilidad: los nombres actuales que usan las pantallas (`colores.fondo`, `tarjeta`,
`textoSuave`, `peligro`, `primarioSuave`…) se renombran a la vez que se migra cada pantalla
(`tarjeta` → `superficie`, `textoSuave` → `textoSecundario`, `peligro` → `error`, `*Suave` →
`tono(...)`). Al terminar no queda ningún alias antiguo.
