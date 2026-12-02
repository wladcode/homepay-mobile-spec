# Data Model: Rediseño visual — dirección "Cuaderno cálido"

**Fecha**: 2026-12-02 · **Spec**: [spec.md](./spec.md)

## 1. Datos del usuario (`datos.json` y respaldo)

**Sin cambios de estructura ni de versión.** Rige el formato v2 de
[003/contracts/formato-respaldo-v2.md](../003-items-catalogo/contracts/formato-respaldo-v2.md).
`VERSION_ESQUEMA` sigue en `2`. No se agregan ni quitan campos ni entidades. Ningún dato derivado se
guarda.

### 1.1 Único cambio de valores: color de las categorías predeterminadas (FR-010)

| `id` (predeterminado) | Color de fábrica anterior | Color de fábrica nuevo (Tabla 2) |
|-----------------------|---------------------------|----------------------------------|
| `necesarios` | `#2E7D32` | `#4A6150` (Salvia) |
| `no-necesarios` | `#EF6C00` | `#B45309` (Ámbar) |
| `pago-deudas` | `#C62828` | `#7C5C8A` (Ciruela) |
| `servicios-basicos` | `#1565C0` | `#3D5A80` (Pizarra) |
| `otros` | `#546E7A` | `#6B6259` (Piedra) |

**Regla `actualizarColoresFabrica(tipos)`** (pura, idempotente, en `src/logica/respaldo.ts`):

- Cambia `color` al nuevo **solo si** `predeterminado === true`, el `id` está en la tabla y el color
  guardado es exactamente el anterior (comparación sin distinguir mayúsculas).
- No cambia `modificado` ni ningún otro campo. Aplicarla dos veces da el mismo resultado.
- Se aplica al cargar `datos.json` (tras `migrarDatos`) y a los tipos del respaldo entrante en
  `combinar`. Las instalaciones nuevas nacen con los colores nuevos (`TIPOS_PREDETERMINADOS`).

**Regla de color en `combinar`** (FR-010: "un color elegido por el usuario nunca se reemplaza por un
color de fábrica"):

| Color del registro ganador (más reciente) | Color del perdedor | Color resultante |
|------------------------------------------|--------------------|------------------|
| de fábrica (anterior o nuevo de ese `id`) | elegido por el usuario (no de fábrica) | el del perdedor |
| cualquier otro caso | — | el del ganador (regla actual) |

El resto de campos del ganador (nombre, descripción, orden, `modificado`) no cambia. Solo aplica a
tipos predeterminados presentes en ambos lados.

**Compatibilidad** (FR-002): un respaldo generado con la versión nueva se restaura en la anterior
porque `validarRespaldo` acepta cualquier texto en `color`. Uno generado antes se restaura en la nueva,
y sus colores de fábrica intactos pasan a los nuevos.

### 1.2 Paleta sugerida para categorías (`PALETA_COLORES`)

Pasa de 10 colores a los 6 de la Tabla 2, en este orden: Salvia `#4A6150`, Ámbar `#B45309`,
Ciruela `#7C5C8A`, Pizarra `#3D5A80`, Piedra `#6B6259`, Petróleo `#2F7470`. Al editar una categoría
cuyo color no está en la paleta, el formulario lo muestra como elegido (una muestra adicional al inicio
de la fila) y lo conserva al guardar si el usuario no elige otro.

## 2. Datos derivados nuevos (no se guardan)

### 2.1 Avance del presupuesto del mes (FR-017)

`avancePresupuesto(real: Centavos, proyectado: Centavos | undefined): Avance | null` en `calculos.ts`.

| Entrada | Resultado |
|---------|-----------|
| sin presupuesto o `proyectado === 0` | `null` (no hay barra; solo la cifra) |
| `real > proyectado` | `{ porcentaje: trunc(real·100/proyectado), estado: "superado" }` → barra `error`, llena |
| `real·100 ≥ proyectado·80` | `{ …, estado: "atencion" }` → barra `advertencia` |
| otro caso | `{ …, estado: "bien" }` → barra `exitoRelleno` |

Casos de prueba de la spec: 79,9 % → 79, "bien"; 80 % → 80, "atencion"; 100 % exacto → 100,
"atencion"; $100,01 sobre $100,00 → 100, "superado"; 135 % → 135, "superado" (barra al 100 % de ancho).
`real` es el gasto real del mes y `proyectado` el total de gastos proyectados, ambos tomados de
`proyectadoVsReal` (no se calculan totales nuevos). Son los mismos umbrales de `avisoTipo`.

### 2.2 Resumen de filtros (FR-019)

`resumenFiltros(filtro, tipos): { texto: string; hayFiltroActivo: boolean }` en el archivo nuevo
`src/logica/filtros.ts` (`reportes.ts` no cambia).

- Partes separadas por " · ", en orden: periodo y mes o fechas (solo Reportes), categoría, reposición.
- Categoría: `"Todos los tipos"` · nombre de la categoría · `"N tipos"`.
- Reposición: `"Gastos y reposiciones"` (todos) · `"Solo gastos"` · `"Solo reposiciones"`.
- `hayFiltroActivo` = categoría o reposición distinta de "Todos" (el periodo no cuenta como filtro).

## 3. Guía visual (no es un dato del usuario)

Vive en `mobile/src/ui/tema.ts` y no se guarda en `datos.json` ni en respaldos. Su contenido exacto
(tokens, niveles, medidas, estados) es el contrato [contracts/guia-visual.md](./contracts/guia-visual.md).

```text
tema.ts
├── colores            18 tokens de la Tabla 1 (fondo … errorSuave)
├── derivados          rampaSeries(n), filaAlterna, velo, sombra
├── funciones          mezclar, contraste, textoSobre, argb, colorMonto, colorDiferencia,
│                      colorSaldoLibre, colorAvance
├── tipografia         7 niveles: familia, pesoRespaldo, tamaño, interlineado, tamañoPdf, mayúsculas
├── espacio / medidas  escala 0·4·8·12·16·20·24·32·48 y medidas con nombre
├── radio, tactil(48), icono(24/20/48), movimiento(150/200/250)
└── variablesCss()     :root del PDF generado desde lo anterior
```
