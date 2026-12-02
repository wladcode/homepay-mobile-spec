import appJson from "../../app.json";
import iconJson from "../../assets/expo.icon/icon.json";
import {
  argb,
  colorAvance,
  colorDiferencia,
  colores,
  colorMonto,
  colorSaldoLibre,
  contraste,
  espacio,
  filaAlterna,
  rampaSeries,
  tactil,
  textoSobre,
  tipografia,
  variablesCss,
} from "../../src/ui/tema";

const BLANCO = "#FFFFFF";

/** Tabla 1 de la spec 002 (contracts/guia-visual.md §1). */
const TABLA_1: Record<string, string> = {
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
};

const aHsl = (hex: string): { tono: number; saturacion: number } => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { tono: 0, saturacion: 0 };
  const saturacion = d / (1 - Math.abs(2 * l - 1));
  let tono = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  tono *= 60;
  if (tono < 0) tono += 360;
  return { tono, saturacion };
};

it("(a) exactamente los 18 tokens de la Tabla 1", () => {
  expect(colores).toEqual(TABLA_1);
});

it("(b) contrastes de la Tabla 1", () => {
  const c = colores;
  expect(contraste(c.tinta, c.fondo)).toBeGreaterThanOrEqual(16);
  expect(contraste(c.tintaSecundaria, c.fondo)).toBeGreaterThanOrEqual(4.5);
  expect(contraste(BLANCO, c.acento)).toBeGreaterThanOrEqual(4.5);
  expect(contraste(c.acentoOscuro, c.acentoSuave)).toBeGreaterThanOrEqual(4.5);
  expect(contraste(c.acentoOscuro, c.superficieHundida)).toBeGreaterThanOrEqual(4.5);
  for (const [estado, suave] of [
    [c.exito, c.exitoSuave],
    [c.advertencia, c.advertenciaSuave],
    [c.error, c.errorSuave],
  ] as const) {
    expect(contraste(estado, c.fondo)).toBeGreaterThanOrEqual(4.5);
    expect(contraste(estado, suave)).toBeGreaterThanOrEqual(4.5);
  }
  expect(contraste(c.bordeControl, c.fondo)).toBeGreaterThanOrEqual(3);
  expect(contraste(c.exitoRelleno, c.superficieHundida)).toBeGreaterThanOrEqual(3);
  expect(contraste(c.tintaTenue, c.superficieHundida)).toBeGreaterThanOrEqual(3);
});

it("(c) rampa de tinta de claro a oscuro, la más clara ≥ 3:1 sobre fondo", () => {
  expect(rampaSeries(1)).toEqual([colores.tinta]);
  for (let n = 2; n <= 12; n++) {
    const r = rampaSeries(n);
    expect(r).toHaveLength(n);
    expect(r[n - 1]).toBe(colores.tinta);
    expect(contraste(r[0]!, colores.fondo)).toBeGreaterThanOrEqual(3);
    for (let i = 1; i < n; i++) expect(contraste(r[i]!, colores.fondo)).toBeGreaterThan(contraste(r[i - 1]!, colores.fondo));
  }
});

it("(d) textoSobre da blanco en los 6 colores de categoría (Tabla 2)", () => {
  for (const c of ["#4A6150", "#B45309", "#7C5C8A", "#3D5A80", "#6B6259", "#2F7470"]) expect(textoSobre(c)).toBe(BLANCO);
  expect(textoSobre(colores.fondo)).toBe(colores.tinta);
});

it("(e) 7 niveles de texto con la Tabla 3", () => {
  expect(Object.keys(tipografia)).toEqual(["cifraProtagonista", "tituloPantalla", "total", "tituloSeccion", "cuerpo", "secundario", "etiqueta"]);
  const tabla: Record<string, [number, number, string]> = {
    cifraProtagonista: [40, 44, "Fraunces-SemiBold"],
    tituloPantalla: [28, 34, "Fraunces-SemiBold"],
    total: [22, 28, "Fraunces-SemiBold"],
    tituloSeccion: [17, 24, "Inter-SemiBold"],
    cuerpo: [16, 24, "Inter-Regular"],
    secundario: [14, 20, "Inter-Regular"],
    etiqueta: [12, 16, "Inter-Medium"],
  };
  for (const [nivel, [tamano, interlineado, familia]] of Object.entries(tabla)) {
    const t = tipografia[nivel as keyof typeof tipografia];
    expect([t.tamano, t.interlineado, t.familia]).toEqual([tamano, interlineado, familia]);
  }
  expect(tipografia.etiqueta.mayusculas).toBe(true);
  expect(tipografia.cuerpo.mayusculas).toBe(false);
});

it("(f) escala de espaciado y área táctil", () => {
  expect(espacio).toEqual([0, 4, 8, 12, 16, 20, 24, 32, 48]);
  expect(tactil).toBe(48);
});

it("(g) ningún color de la guía es azul", () => {
  for (const hex of Object.values(colores)) {
    const { tono, saturacion } = aHsl(hex);
    expect(tono >= 190 && tono <= 250 && saturacion > 0.25).toBe(false);
  }
});

it("(h) splash, ícono adaptativo e ícono de iOS en crema y terracota", () => {
  const splash = appJson.expo.plugins.find((p) => Array.isArray(p) && p[0] === "expo-splash-screen") as [string, { backgroundColor: string }];
  expect(splash[1].backgroundColor).toBe("#FAF7F2");
  expect(appJson.expo.android.adaptiveIcon.backgroundColor).toBe("#FAF7F2");
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(colores.acento.slice(i, i + 2), 16) / 255);
  expect(iconJson.fill["automatic-gradient"]).toBe(`extended-srgb:${r!.toFixed(5)},${g!.toFixed(5)},${b!.toFixed(5)},1.00000`);
});

it("(i) colorAvance, colorDiferencia, colorMonto, colorSaldoLibre y argb", () => {
  expect(colorAvance("bien")).toBe(colores.exitoRelleno);
  expect(colorAvance("atencion")).toBe(colores.advertencia);
  expect(colorAvance("superado")).toBe(colores.error);
  expect(colorDiferencia(1)).toBe(colores.error);
  expect(colorDiferencia(-1)).toBe(colores.exito);
  expect(colorDiferencia(0)).toBe(colores.tinta);
  expect(colorMonto(-1)).toBe(colores.error);
  expect(colorMonto(0)).toBe(colores.tinta);
  expect(colorMonto(5, colores.exito)).toBe(colores.exito);
  expect(colorSaldoLibre(-1)).toBe(colores.error);
  expect(colorSaldoLibre(0)).toBe(colores.exito);
  expect(argb("#1F1B16")).toBe("FF1F1B16");
});

it("fila alterna del PDF y variables CSS generadas desde la guía", () => {
  expect(filaAlterna).toBe(colores.fondo);
  const css = variablesCss();
  expect(css.startsWith(":root{")).toBe(true);
  expect(css).toContain("--color-acento:#C2410C");
  expect(css).toContain("--fila-alterna:#FAF7F2");
  expect(css).toContain("--texto-total:11pt");
  expect(css).toContain("--texto-tituloPantalla:18pt");
  expect(css).toContain("--familia-serif:");
  expect(css).toContain("--familia-sans:");
  expect(css).toContain("--espacio-8:8px");
});
