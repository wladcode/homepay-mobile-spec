/**
 * Guía visual única (spec 002, contrato guia-visual.md): paleta, escala tipográfica,
 * espaciado y forma. Pantallas, PDF y Excel toman sus valores solo de aquí.
 */

export const colores = {
  primario: "#1F3A5F",
  acento: "#2F6FB2",
  texto: "#1B1F24",
  textoSecundario: "#5B6470",
  fondo: "#F5F6F8",
  superficie: "#FFFFFF",
  exito: "#2E7D32",
  advertencia: "#8A5A00",
  error: "#B3261E",
} as const;

const BLANCO = "#FFFFFF";

const aRgb = (hex: string): [number, number, number] => {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
};

const aHex = (rgb: readonly number[]): string =>
  `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, "0")).join("").toUpperCase()}`;

/** Mezcla un color base con blanco; intensidad = proporción del color (0..1). */
export const tono = (color: string, intensidad: number): string =>
  aHex(aRgb(color).map((c) => c * intensidad + 255 * (1 - intensidad)));

/** n tonos del primario, del más claro (periodo más antiguo) al más oscuro (más reciente). */
export const rampaSeries = (n: number): string[] => {
  if (n <= 1) return [colores.primario];
  return Array.from({ length: n }, (_, i) => tono(colores.primario, 0.6 + (0.4 * i) / (n - 1)));
};

const luminancia = (hex: string): number => {
  const [r, g, b] = aRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contraste = (a: string, b: string): number => {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x) as [number, number];
  return (l1 + 0.05) / (l2 + 0.05);
};

/** Texto sobre un color de tipo de gasto: blanco o texto principal, el de mayor contraste (FR-017). */
export const textoSobre = (color: string): string =>
  contraste(BLANCO, color) >= contraste(colores.texto, color) ? BLANCO : colores.texto;

/** "#1F3A5F" → "FF1F3A5F" (estilos de Excel). */
export const argb = (color: string): string => `FF${color.replace("#", "").toUpperCase()}`;

export const borde = tono(colores.texto, 0.18);
export const bordeCampo = tono(colores.texto, 0.5);
export const filaAlterna = tono(colores.primario, 0.04);
export const fondoDeshabilitado = tono(colores.textoSecundario, 0.15);
export const fondoDialogo = `${tono(colores.texto, 0.5)}B3`;

/** Comparativa entre meses: aumento del gasto en error, disminución en éxito (FR-010). */
export const colorDiferencia = (d: number): string => (d > 0 ? colores.error : d < 0 ? colores.exito : colores.texto);

/** Montos individuales: negativos en error; el resto en el color dado. */
export const colorMonto = (centavos: number, normal: string = colores.texto): string => (centavos < 0 ? colores.error : normal);

export const colorSaldoLibre = (centavos: number): string => (centavos < 0 ? colores.error : colores.exito);

export type NivelTexto = "tituloPantalla" | "tituloSeccion" | "total" | "normal" | "secundario";

export const texto: Record<NivelTexto, { tamano: number; peso: "400" | "600" | "700"; tamanoPdf: number }> = {
  tituloPantalla: { tamano: 22, peso: "700", tamanoPdf: 16 },
  tituloSeccion: { tamano: 17, peso: "600", tamanoPdf: 12 },
  total: { tamano: 20, peso: "700", tamanoPdf: 11 },
  normal: { tamano: 15, peso: "400", tamanoPdf: 10 },
  secundario: { tamano: 13, peso: "400", tamanoPdf: 9 },
};

export const escalaMaximaTexto = 1.3;

export const espacio = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32 } as const;
export const radio = { s: 6, m: 10 } as const;
export const tactil = 44;

/** Bloque :root con las variables CSS del PDF, generadas desde esta guía. */
export const variablesCss = (): string => {
  const vars: string[] = [];
  for (const [nombre, valor] of Object.entries(colores)) {
    vars.push(`--color-${nombre}:${valor}`, `--color-${nombre}-suave:${tono(valor, 0.12)}`);
  }
  vars.push(`--borde:${borde}`, `--fila-alterna:${filaAlterna}`);
  for (const [nivel, v] of Object.entries(texto)) vars.push(`--texto-${nivel}:${v.tamanoPdf}pt`, `--peso-${nivel}:${v.peso}`);
  for (const [clave, v] of Object.entries(espacio)) vars.push(`--espacio-${clave}:${v}px`);
  return `:root{${vars.join(";")}}`;
};
