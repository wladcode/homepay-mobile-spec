import appJson from "../../app.json";
import iconJson from "../../assets/expo.icon/icon.json";
import {
  argb,
  bordeCampo,
  colorDiferencia,
  colores,
  contraste,
  fondoDeshabilitado,
  rampaSeries,
  texto,
  textoSobre,
  tono,
  variablesCss,
} from "../../src/ui/tema";

it("9 colores base, primario azul marino", () => {
  expect(Object.keys(colores)).toHaveLength(9);
  expect(colores.primario).toBe("#1F3A5F");
});

it("texto con contraste AA (≥ 4,5:1)", () => {
  for (const c of [colores.texto, colores.textoSecundario, colores.primario, colores.acento, colores.exito, colores.advertencia, colores.error]) {
    expect(contraste(c, colores.superficie)).toBeGreaterThanOrEqual(4.5);
  }
  expect(contraste(colores.textoSecundario, colores.fondo)).toBeGreaterThanOrEqual(4.5);
  expect(contraste(colores.superficie, colores.primario)).toBeGreaterThanOrEqual(4.5);
  expect(contraste(colores.advertencia, tono(colores.advertencia, 0.12))).toBeGreaterThanOrEqual(4.5);
  expect(contraste(colores.error, tono(colores.error, 0.12))).toBeGreaterThanOrEqual(4.5);
});

it("deshabilitado ≥ 3:1", () => expect(contraste(colores.textoSecundario, fondoDeshabilitado)).toBeGreaterThanOrEqual(3));

it("elementos no textuales ≥ 3:1", () => {
  expect(bordeCampo).toBe("#8D8F92");
  expect(contraste(bordeCampo, colores.superficie)).toBeGreaterThanOrEqual(3);
  for (let n = 2; n <= 12; n++) {
    const claro = rampaSeries(n)[0]!;
    expect(contraste(claro, colores.superficie)).toBeGreaterThanOrEqual(3);
    expect(contraste(claro, colores.fondo)).toBeGreaterThanOrEqual(3);
  }
});

it("rampa de claro a oscuro terminando en primario", () => {
  expect(rampaSeries(1)).toEqual([colores.primario]);
  const r = rampaSeries(4);
  expect(r).toHaveLength(4);
  expect(r[3]).toBe(colores.primario);
  expect(contraste(r[0]!, "#FFFFFF")).toBeLessThan(contraste(r[3]!, "#FFFFFF"));
});

it("textoSobre elige el de mayor contraste", () => {
  expect(textoSobre("#1565C0")).toBe("#FFFFFF");
  expect(textoSobre("#F9A825")).toBe(colores.texto);
});

it("argb y colorDiferencia", () => {
  expect(argb("#1F3A5F")).toBe("FF1F3A5F");
  expect(colorDiferencia(1)).toBe(colores.error);
  expect(colorDiferencia(-1)).toBe(colores.exito);
  expect(colorDiferencia(0)).toBe(colores.texto);
});

it("como máximo 5 niveles de texto", () => expect(Object.keys(texto)).toHaveLength(5));

it("variables CSS generadas desde el tema", () => {
  const css = variablesCss();
  expect(css.startsWith(":root{")).toBe(true);
  expect(css).toContain("--color-primario:#1F3A5F");
  expect(css).toContain("--texto-total:11pt");
  expect(css).toContain("--espacio-m:12px");
});

it("app.json e icon.json usan el primario", () => {
  const splash = appJson.expo.plugins.find((p) => Array.isArray(p) && p[0] === "expo-splash-screen") as [string, { backgroundColor: string }];
  expect(splash[1].backgroundColor).toBe(colores.primario);
  expect(appJson.expo.android.adaptiveIcon.backgroundColor).toBe(tono(colores.primario, 0.14));
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(colores.primario.slice(i, i + 2), 16) / 255);
  expect(iconJson.fill["automatic-gradient"]).toBe(`extended-srgb:${r!.toFixed(5)},${g!.toFixed(5)},${b!.toFixed(5)},1.00000`);
});
