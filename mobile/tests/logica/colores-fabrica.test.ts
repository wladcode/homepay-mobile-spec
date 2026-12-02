jest.mock("expo-file-system", () => ({ File: jest.fn(), Paths: {} }));
jest.mock("expo-document-picker", () => ({}));
jest.mock("expo-sharing", () => ({}));

import { datosIniciales } from "../../src/datos/almacen";
import { COLORES_FABRICA_ANTERIORES, PALETA_COLORES, TIPOS_PREDETERMINADOS, type TipoGasto } from "../../src/datos/modelo";
import { actualizarColoresFabrica, combinar, crearRespaldo, validarRespaldo } from "../../src/logica/respaldo";
import { datos, tipoPersonalizado, tiposBase } from "./ayuda";

const NUEVOS: Record<string, string> = {
  necesarios: "#4A6150",
  "no-necesarios": "#B45309",
  "pago-deudas": "#7C5C8A",
  "servicios-basicos": "#3D5A80",
  otros: "#6B6259",
};
const ANTERIORES: Record<string, string> = {
  necesarios: "#2E7D32",
  "no-necesarios": "#EF6C00",
  "pago-deudas": "#C62828",
  "servicios-basicos": "#1565C0",
  otros: "#546E7A",
};

const T_VIEJO = "2026-01-01T00:00:00.000Z";
const T_NUEVO = "2026-06-01T00:00:00.000Z";
const AHORA = "2026-12-02T10:00:00.000Z";

/** Tipos predeterminados con los colores de fábrica anteriores. */
const tiposAnteriores = (modificado = T_VIEJO): TipoGasto[] => tiposBase().map((t) => ({ ...t, color: ANTERIORES[t.id]!, modificado }));

const colorDe = (tipos: readonly TipoGasto[], id: string) => tipos.find((t) => t.id === id)?.color;

describe("actualizarColoresFabrica", () => {
  it("pasa cada predeterminado con su color anterior exacto al nuevo, también en minúsculas", () => {
    const tipos = tiposAnteriores().map((t, i) => (i === 0 ? { ...t, color: t.color.toLowerCase() } : t));
    const r = actualizarColoresFabrica(tipos);
    for (const [id, color] of Object.entries(NUEVOS)) expect(colorDe(r, id)).toBe(color);
  });

  it("no cambia un predeterminado con otro color ni un tipo no predeterminado con el color anterior", () => {
    const tipos = [
      ...tiposAnteriores().map((t) => (t.id === "otros" ? { ...t, color: "#123456" } : t)),
      { ...tipoPersonalizado("m", "mascotas"), color: "#2E7D32" },
      { ...tipoPersonalizado("necesarios-falso", "x"), color: "#C62828", predeterminado: false },
    ];
    const r = actualizarColoresFabrica(tipos);
    expect(colorDe(r, "otros")).toBe("#123456");
    expect(colorDe(r, "m")).toBe("#2E7D32");
    expect(colorDe(r, "necesarios-falso")).toBe("#C62828");
  });

  it("no cambia modificado ni otros campos y es idempotente", () => {
    const tipos = tiposAnteriores();
    const r = actualizarColoresFabrica(tipos);
    r.forEach((t, i) => expect({ ...t, color: tipos[i]!.color }).toEqual(tipos[i]));
    expect(actualizarColoresFabrica(r)).toEqual(r);
  });

  it("COLORES_FABRICA_ANTERIORES tiene los 5 colores anteriores por id", () => {
    expect(COLORES_FABRICA_ANTERIORES).toEqual(ANTERIORES);
  });
});

describe("combinar con colores de fábrica (FR-010)", () => {
  const respaldoCon = (tipos: TipoGasto[]) => crearRespaldo(datos({ tipos }), AHORA);

  it("(a) un respaldo con los colores de fábrica anteriores queda con los nuevos", () => {
    const { resultado } = combinar(datos(), respaldoCon(tiposAnteriores(T_NUEVO)));
    for (const [id, color] of Object.entries(NUEVOS)) expect(colorDe(resultado.tipos, id)).toBe(color);
  });

  it("(b) local de fábrica más reciente + respaldo con color del usuario → color del usuario y resto del ganador", () => {
    const local = datos({ tipos: tiposBase().map((t) => ({ ...t, modificado: T_NUEVO, descripcion: t.id === "otros" ? "local" : t.descripcion })) });
    const externo = tiposBase().map((t) => (t.id === "otros" ? { ...t, color: "#0A0A0A", modificado: T_VIEJO } : { ...t, modificado: T_VIEJO }));
    const { resultado } = combinar(local, respaldoCon(externo));
    const otros = resultado.tipos.find((t) => t.id === "otros")!;
    expect(otros.color).toBe("#0A0A0A");
    expect(otros.descripcion).toBe("local");
    expect(otros.modificado).toBe(T_NUEVO);
  });

  it("(c) local con color del usuario + respaldo de fábrica más reciente → color del usuario", () => {
    const local = datos({ tipos: tiposBase().map((t) => (t.id === "otros" ? { ...t, color: "#0A0A0A", modificado: T_VIEJO } : { ...t, modificado: T_VIEJO })) });
    const { resultado } = combinar(local, respaldoCon(tiposAnteriores(T_NUEVO)));
    expect(colorDe(resultado.tipos, "otros")).toBe("#0A0A0A");
    expect(colorDe(resultado.tipos, "necesarios")).toBe(NUEVOS.necesarios);
  });

  it("(d) ambos con colores del usuario → gana el más reciente", () => {
    const local = datos({ tipos: tiposBase().map((t) => (t.id === "otros" ? { ...t, color: "#111111", modificado: T_VIEJO } : t)) });
    const externo = tiposBase().map((t) => (t.id === "otros" ? { ...t, color: "#222222", modificado: T_NUEVO } : t));
    const { resultado } = combinar(local, respaldoCon(externo));
    expect(colorDe(resultado.tipos, "otros")).toBe("#222222");
  });
});

describe("valores de fábrica nuevos", () => {
  it("datosIniciales usa los colores nuevos", () => {
    for (const t of datosIniciales(AHORA).tipos) expect(t.color).toBe(NUEVOS[t.id]);
    for (const t of TIPOS_PREDETERMINADOS) expect(t.color).toBe(NUEVOS[t.id]);
  });

  it("PALETA_COLORES es la Tabla 2", () => {
    expect(PALETA_COLORES).toEqual(["#4A6150", "#B45309", "#7C5C8A", "#3D5A80", "#6B6259", "#2F7470"]);
  });

  it("validarRespaldo acepta un respaldo v2 con los colores nuevos y la versión sigue en 2", () => {
    const r = crearRespaldo(datos(), AHORA);
    expect(r.version).toBe(2);
    const v = validarRespaldo(JSON.stringify(r), datos().tipos);
    expect(v.ok).toBe(true);
  });
});
