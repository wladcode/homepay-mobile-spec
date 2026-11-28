# Contrato: guía visual (`mobile/src/ui/tema.ts`)

Interfaz interna que deben usar las pantallas (`app/`), los componentes (`src/ui/`) y los
exportadores (`src/exportar/`). Es la "única fuente" exigida por FR-005, FR-007 y FR-008.

## Reglas de uso (verificables con búsqueda en el código)

1. Ningún archivo de `app/`, `src/ui/` (salvo `tema.ts`) ni `src/exportar/` contiene literales
   de color (`#…`, `rgb(`). Excepciones: el color de un tipo de gasto que llega como dato
   (`tipo.color`) y los íconos emoji actuales de las pestañas, que no se cambian (FR-006).
2. Ningún `fontSize` literal: solo `texto.<nivel>`.
3. Ningún `padding*/margin*/gap` numérico literal distinto de `0`: solo `espacio.<clave>`.
4. El CSS del PDF solo usa `var(--…)`; los valores aparecen únicamente en el `:root` generado por
   `variablesCss()`.
5. No se importa `Text` de `react-native` fuera de `src/ui/Texto.tsx`: todo texto usa `Texto`,
   que pone el tope de 130% (FR-007, research D19).
6. No se llama a `Alert.alert` en `app/` ni en `src/ui/`: se usa `mostrarDialogo` (FR-021, D16).
   Única excepción: `src/datos/contexto.tsx`, que no se toca.
7. `numberOfLines` y `ellipsizeMode` solo aparecen en `src/ui/Barras.tsx` (nombre del tipo, D21).
8. Los únicos hex fuera de `tema.ts` son copias en `app.json` (splash = `colores.primario`;
   ícono adaptativo = `tono(primario, 0.14)`) y en `assets/expo.icon/icon.json` (=
   `colores.primario`). `tema.test.ts` comprueba que coinciden
   (D17).

## Exportaciones

```ts
colores: {
  primario, acento, texto, textoSecundario, fondo, superficie, exito, advertencia, error
}
tono(color: string, intensidad: number /* 0..1, proporción del color sobre blanco */): string
rampaSeries(n: number): string[]          // n tonos de primario, intensidad 0,6 → 1,0 (claro → oscuro); n=1 → [primario]
bordeCampo: string                        // tono(texto, 0.5) = "#8D8F92", ≥ 3:1 sobre superficie (FR-017, D20)
colorDiferencia(d: number): string        // comparativa: d > 0 → error, d < 0 → exito, 0 → texto (D18)
escalaMaximaTexto: 1.3                    // tope del tamaño de letra del sistema (D19)
textoSobre(color: string): string         // "#FFFFFF" o colores.texto, el de mayor contraste (FR-017)
argb(color: string): string               // "#1F3A5F" → "FF1F3A5F" para estilos de Excel
texto: Record<"tituloPantalla" | "tituloSeccion" | "total" | "normal" | "secundario",
              { tamano: number; peso: "400" | "600" | "700"; tamanoPdf: number }>
espacio: { xs: 4; s: 8; m: 12; l: 16; xl: 24; xxl: 32 }
radio:   { s: 6; m: 10 }
tactil:  44
variablesCss(): string                     // ":root{--color-primario:#1F3A5F;…;--texto-total:11pt;…;--espacio-m:12px}"
```

Nombres de las variables CSS: `--color-<token>`, `--color-<token>-suave` (tono 0,12),
`--borde` (texto 0,18), `--fila-alterna` (primario 0,04), `--texto-<nivel>` (pt),
`--peso-<nivel>`, `--espacio-<clave>` (px).

## Jerarquía visual (FR-009…FR-013)

| Elemento | Estilo |
|----------|--------|
| Título de pantalla | Lo pone la cabecera de navegación (Expo Router y pestañas), estilizada en los `_layout.tsx`: `texto.tituloPantalla`, color `texto`, fondo `superficie`. No hay componente propio (research D6) |
| Título de sección | `Seccion`: `texto.tituloSeccion`, color `primario`, margen superior `espacio.xl`, inferior `espacio.s`; `accessibilityRole="header"` (FR-019) |
| Tarjeta / tabla | fondo `superficie`, borde `tono(texto, 0.18)`, radio `radio.m`, relleno `espacio.l` |
| Encabezado de tabla/lista | `texto.secundario` peso 600, color `textoSecundario`, línea inferior `borde` |
| Fila | `texto.normal`, separación vertical `espacio.m`, línea divisoria `borde` |
| Monto | alineado a la derecha, cifras tabulares, formato `$1.234,56`, nunca acortado (`flexShrink: 0`); negativo (`-$45,00`) en `error` salvo que se pase `color` (saldo libre: `≥ 0` en `exito`; comparativa: `colorDiferencia`) (D18) |
| Total | `texto.total`, color `primario` (`error` si es negativo; prop `color` opcional, D18), línea superior `primario` de 1,5 px; un solo elemento accesible con etiqueta `"<etiqueta>: <monto>"` (FR-019) |
| Etiqueta de campo | `texto.secundario` peso 600, color `textoSecundario`, `espacio.xs` sobre el campo |
| Campo | alto ≥ `tactil`, borde `bordeCampo` (≥ 3:1), radio `radio.s`; con error: borde `error` + mensaje `texto.secundario` color `error` debajo |
| Botón principal | fondo `primario`, texto blanco peso 600, alto ≥ `tactil`, radio `radio.s` |
| Botón secundario | fondo `superficie`, borde y texto `primario` |
| Botón peligro | fondo `superficie`, borde y texto `error` |
| Chip activo | fondo `acento` con texto blanco; si es un filtro por tipo, fondo `tipo.color` con texto `textoSobre(tipo.color)` |
| Aviso 80% | fondo `tono(advertencia, 0.12)`, borde izquierdo 4 px `advertencia`, texto del aviso sin cambios; un solo elemento accesible con etiqueta `textoAviso(...)` (FR-019) |
| Aviso superado / sin proyectado | igual con `error` |
| "Sin presupuesto" / "Sin datos" | `texto.normal` color `textoSecundario`, centrado, relleno `espacio.xl` (se aplica en presupuesto, dashboard y reportes) |
| Pestañas | activa `primario`, inactiva `textoSecundario`, fondo `superficie` |
| Barras con varias series | color `rampaSeries(n)`; con `n > 3`, etiqueta corta del periodo antes del valor (`texto.secundario`, `textoSecundario`, ancho 36 pt; año completo, mes en 3 letras) (FR-006, research D12) |
| Chip | en una fila con `flexWrap`; el nombre nunca se acorta y un nombre largo pasa a 2 líneas (D21) |
| Nombre del tipo en `Barras` | una línea con "…"; el nombre completo está en la tabla de la misma pantalla (D21) |
| Diálogo (`DialogoHost`) | fondo de pantalla `tono(texto, 0.5)` semitransparente; tarjeta `superficie`, radio `radio.m`, relleno `espacio.xl`; título `tituloSeccion` color `texto` (encabezado accesible); mensaje `normal`; botones `cancel` → secundario, `destructive` → peligro, `default` → principal; 1–2 botones en fila a la derecha, 3 o más apilados, siempre en el orden de la llamada (D16) |

## Diálogos (`src/ui/dialogo.tsx`, FR-021, research D16)

```ts
type BotonDialogo = { text: string; style?: "default" | "cancel" | "destructive"; onPress?: () => void };
mostrarDialogo(titulo: string, mensaje?: string, botones?: BotonDialogo[]): void  // misma firma que Alert.alert
DialogoHost: () => JSX.Element                                                    // se monta una vez en app/_layout.tsx
```

- Sin `botones`: un solo botón "OK", como `Alert.alert`.
- Pulsar un botón cierra el diálogo y luego ejecuta su `onPress`. Si ese `onPress` abre otro
  diálogo, se muestra a continuación (cola).
- El botón atrás de Android y tocar fuera **no** cierran el diálogo ni ejecutan nada, igual que
  `Alert.alert` hoy. Solo lo cierra uno de sus botones (FR-021).

## Texto (`src/ui/Texto.tsx`, FR-007, research D19)

```ts
Texto: (props: TextProps & { nivel?: keyof typeof texto /* por defecto "normal" */ }) => JSX.Element
// = <Text maxFontSizeMultiplier={escalaMaximaTexto} style={[estiloDeNivel, props.style]} … />
```

## Estados de interacción (FR-012, research D11)

Iguales para `Boton`, `Chip` y filas tocables.

| Estado | Estilo |
|--------|--------|
| Normal | según la tabla de jerarquía |
| Presionado | `opacity: 0.75` |
| Deshabilitado | fondo `tono(textoSecundario, 0.15)`, texto `textoSecundario` (≥ 3:1), borde igual al fondo, sin reacción al tocar |
| Seleccionado | fondo `acento` (o `tipo.color`), texto `textoSobre(fondo)` |
| Cargando (solo `Boton`, FR-020) | deshabilitado + `ActivityIndicator` pequeño, del mismo color que el texto de su botón (blanco = `superficie` en el principal), a la izquierda del título; el título no cambia |

## Anchos de pantalla (research D15)

Las pantallas se verifican a 360 pt y 430 pt de ancho, solo en vertical. No hay desplazamiento
horizontal, ningún monto se trunca y las etiquetas largas de las tablas pasan a varias líneas.
Se verifica con el tamaño de letra del sistema al 100% y al 130%. Por encima de 130%, el texto ya
no crece.

## Ícono, splash y barra de estado (FR-022, research D17)

| Elemento | Valor |
|----------|-------|
| Splash (`app.json` › `expo-splash-screen`) | `backgroundColor: "#1F3A5F"` (= `primario`); `splash-icon.png` sin cambios (símbolo blanco) |
| Ícono Android (`adaptiveIcon`) | `backgroundColor: "#E0E3E9"` (= `tono(primario, 0.14)`); `android-icon-foreground.png` y `android-icon-background.png` recoloreados con la regla de research D17 (mismo dibujo); monochrome sin cambios |
| Ícono genérico (`icon.png`) | recoloreado con la misma regla de D17, mismo dibujo |
| Ícono iOS (`assets/expo.icon/icon.json`) | `fill.automatic-gradient: "extended-srgb:0.12157,0.22745,0.37255,1.00000"`; capas sin cambios |
| Barra de estado | `expo-status-bar` `style="dark"` (como hoy); `Modal` del diálogo con `statusBarTranslucent` |
