import { centavosATexto, formatearMonto, leerMonto, sumarCentavos } from "../../src/logica/dinero";

const centavos = (texto: string) => {
  const r = leerMonto(texto);
  if (!r.ok) throw new Error(r.error);
  return r.centavos;
};
const error = (texto: string) => {
  const r = leerMonto(texto);
  return r.ok ? null : r.error;
};

describe("leerMonto", () => {
  it.each([
    ["25", 2500],
    ["25,5", 2550],
    ["1.234,56", 123456],
    ["25.50", 2550],
    ["0,05", 5],
    ["1.000.000", 100000000],
    ["$12,00", 1200],
    ["-50", -5000],
  ])("%s → %i", (texto, esperado) => expect(centavos(texto)).toBe(esperado));

  it("rechaza más de dos decimales sin redondear", () => {
    expect(error("12,345")).toBe("El monto debe tener como máximo dos decimales");
    expect(error("10,555")).toBe("El monto debe tener como máximo dos decimales");
  });

  it.each(["abc", "", "  ", "1,2,3x"])("rechaza %p", (texto) => expect(error(texto)).toBe("Ingresa un monto válido"));
});

describe("formatearMonto", () => {
  it.each([
    [123456, "$1.234,56"],
    [0, "$0,00"],
    [5, "$0,05"],
    [100000000, "$1.000.000,00"],
    [-4500, "-$45,00"],
  ])("%i → %s", (c, texto) => expect(formatearMonto(c)).toBe(texto));
});

it("centavosATexto", () => {
  expect(centavosATexto(2550)).toBe("25,50");
  expect(centavosATexto(5)).toBe("0,05");
});

it("10 + 20 centavos = 30 exactos", () => {
  expect(sumarCentavos([centavos("0,10"), centavos("0,20")])).toBe(30);
});
