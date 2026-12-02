/**
 * Guía visual única "Cuaderno cálido" (spec 002, contracts/guia-visual.md).
 * Pantallas, componentes, PDF y Excel toman de aquí colores, tipografía, espacios y formas.
 */

// ---------- 1. Colores (Tabla 1) ----------

export const colores = {
  fondo: "#FAF7F2",
  superficie: "#FFFDF9",
  superficieHundida: "#F2ECE3",
  tinta: "#1F1B16",
  tintaSecundaria: "#5E554B",
  tintaTenue: "#857A6E",
  borde: "#E8DFD3",
  bordeControl: "#8F8273",
  acento: "#C2410C",
  acentoOscuro: "#9A3412",
  acentoSuave: "#F6E3D8",
  exito: "#4A6150",
  exitoRelleno: "#5F7A61",
  exitoSuave: "#E3EAE1",
  advertencia: "#8A5A00",
  advertenciaSuave: "#F5E9CF",
  error: "#A8321E",
  errorSuave: "#F6DEDA",
} as const;

/** Solo fondo del PDF y texto sobre acento, tinta (Excel) y colores de categoría. */
export const BLANCO = "#FFFFFF";

// ---------- 2. Derivados y funciones ----------

const aRgb = (hex: string): [number, number, number] => {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
};

const aHex = (rgb: readonly number[]): string =>
  `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, "0")).join("").toUpperCase()}`;

/** color·p + base·(1−p) por canal. */
export const mezclar = (color: string, base: string, proporcion: number): string => {
  const b = aRgb(base);
  return aHex(aRgb(color).map((c, i) => c * proporcion + b[i]! * (1 - proporcion)));
};

/** n tonos de tinta sobre el papel: el más claro (periodo más antiguo) al más oscuro (más reciente). */
export const rampaSeries = (n: number): string[] => {
  if (n <= 1) return [colores.tinta];
  return Array.from({ length: n }, (_, i) => (i === n - 1 ? colores.tinta : mezclar(colores.tinta, colores.fondo, 0.55 + (0.45 * i) / (n - 1))));
};

export const filaAlterna = colores.fondo;

/** Tinta al 40 % detrás de diálogos y hojas. */
export const velo = `${colores.tinta}66`;

/** Única sombra: diálogos y hojas emergentes. */
export const sombra = {
  shadowColor: colores.tinta,
  shadowOpacity: 0.14,
  shadowRadius: 24,
  shadowOffset: { width: 0, height: 8 },
  elevation: 8,
} as const;

const luminancia = (hex: string): number => {
  const [r, g, b] = aRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** Contraste WCAG entre dos colores. */
export const contraste = (a: string, b: string): number => {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x) as [number, number];
  return (l1 + 0.05) / (l2 + 0.05);
};

/** Texto sobre un color de categoría: blanco o tinta, el de mayor contraste (FR-009). */
export const textoSobre = (color: string): string =>
  contraste(BLANCO, color) >= contraste(colores.tinta, color) ? BLANCO : colores.tinta;

/** "#1F1B16" → "FF1F1B16" (estilos de Excel). */
export const argb = (color: string): string => `FF${color.replace("#", "").toUpperCase()}`;

/** Montos: negativos en error; el resto en el color dado (FR-021). */
export const colorMonto = (centavos: number, normal: string = colores.tinta): string => (centavos < 0 ? colores.error : normal);

/** Comparativa: aumento del gasto en error, disminución en éxito (FR-021 a). */
export const colorDiferencia = (d: number): string => (d > 0 ? colores.error : d < 0 ? colores.exito : colores.tinta);

/** Saldo libre: negativo en error; cero o positivo en éxito (FR-021 b). */
export const colorSaldoLibre = (centavos: number): string => (centavos < 0 ? colores.error : colores.exito);

export type EstadoAvance = "bien" | "atencion" | "superado";

/** Relleno de la barra de avance del presupuesto (FR-017). */
export const colorAvance = (estado: EstadoAvance): string =>
  estado === "superado" ? colores.error : estado === "atencion" ? colores.advertencia : colores.exitoRelleno;

// ---------- 3. Tipografía (Tabla 3) ----------

export type FamiliaFuente = "Fraunces-SemiBold" | "Inter-Regular" | "Inter-Medium" | "Inter-SemiBold";

type Nivel = {
  familia: FamiliaFuente;
  pesoRespaldo: "400" | "500" | "600";
  tamano: number;
  interlineado: number;
  /** Tamaño en el PDF (pt); null si el nivel no se usa en el PDF. */
  tamanoPdf: number | null;
  mayusculas: boolean;
};

export const tipografia = {
  cifraProtagonista: { familia: "Fraunces-SemiBold", pesoRespaldo: "600", tamano: 40, interlineado: 44, tamanoPdf: null, mayusculas: false },
  tituloPantalla: { familia: "Fraunces-SemiBold", pesoRespaldo: "600", tamano: 28, interlineado: 34, tamanoPdf: 18, mayusculas: false },
  total: { familia: "Fraunces-SemiBold", pesoRespaldo: "600", tamano: 22, interlineado: 28, tamanoPdf: 11, mayusculas: false },
  tituloSeccion: { familia: "Inter-SemiBold", pesoRespaldo: "600", tamano: 17, interlineado: 24, tamanoPdf: 12, mayusculas: false },
  cuerpo: { familia: "Inter-Regular", pesoRespaldo: "400", tamano: 16, interlineado: 24, tamanoPdf: 10, mayusculas: false },
  secundario: { familia: "Inter-Regular", pesoRespaldo: "400", tamano: 14, interlineado: 20, tamanoPdf: 9, mayusculas: false },
  etiqueta: { familia: "Inter-Medium", pesoRespaldo: "500", tamano: 12, interlineado: 16, tamanoPdf: 8, mayusculas: true },
} as const satisfies Record<string, Nivel>;

export type NivelTexto = keyof typeof tipografia;

/** Tope de crecimiento del texto con el ajuste del sistema (130 %). */
export const escalaMaximaTexto = 1.3;

// ---------- 4. Espaciado, forma, íconos, movimiento ----------

export const espacio = [0, 4, 8, 12, 16, 20, 24, 32, 48] as const;

export const medidas = {
  margenPantalla: 20,
  entreSecciones: 32,
  tituloAContenido: 12,
  rotuloAControles: 8,
  entreChips: 8,
  rellenoTarjeta: 16,
  rellenoCifra: 20,
  altoFila: 56,
  altoCampo: 48,
  altoBarraAvance: 6,
} as const;

export const radio = { insignia: 8, control: 12, tarjeta: 16, completo: 999 } as const;

/** Área táctil mínima en ambas dimensiones (FR-025). */
export const tactil = 48;

export const icono = { normal: 24, boton: 20, vacio: 48 } as const;

export const movimiento = { rapido: 150, normal: 200, lento: 250, escalaPresionado: 0.97 } as const;

// ---------- 8. Variables CSS del PDF ----------

const FAMILIA_SERIF = `"Fraunces", Georgia, serif`;
const FAMILIA_SANS = `"Inter", -apple-system, Roboto, Arial, sans-serif`;

/** Bloque :root del PDF, generado desde esta guía. */
export const variablesCss = (): string => {
  const vars: string[] = [];
  for (const [nombre, valor] of Object.entries(colores)) vars.push(`--color-${nombre}:${valor}`);
  vars.push(`--fila-alterna:${filaAlterna}`, `--blanco:${BLANCO}`);
  for (const [nivel, v] of Object.entries(tipografia)) {
    if (v.tamanoPdf !== null) vars.push(`--texto-${nivel}:${v.tamanoPdf}pt`);
    vars.push(`--peso-${nivel}:${v.pesoRespaldo}`);
  }
  vars.push(`--familia-serif:${FAMILIA_SERIF}`, `--familia-sans:${FAMILIA_SANS}`);
  for (const v of espacio) vars.push(`--espacio-${v}:${v}px`);
  return `:root{${vars.join(";")}}`;
};
