import {
  diasDelMes,
  esFechaValida,
  esFutura,
  formatearFechaCorta,
  formatearFechaLarga,
  hoy,
  mesDe,
  NOMBRES_MES,
  semanaDe,
  sumarDias,
} from "../../src/logica/fechas";

it("hoy devuelve AAAA-MM-DD local", () => {
  expect(hoy(new Date(2026, 10, 18, 23, 59))).toBe("2026-11-18");
  expect(hoy()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
});

it("esFutura", () => {
  expect(esFutura(sumarDias(hoy(), 1))).toBe(true);
  expect(esFutura(hoy())).toBe(false);
});

it("semana lunes a domingo", () => {
  expect(semanaDe("2026-11-18")).toEqual({ desde: "2026-11-16", hasta: "2026-11-22" });
  expect(semanaDe("2026-11-22")).toEqual({ desde: "2026-11-16", hasta: "2026-11-22" });
});

it("semana que cruza de año se recorta al año", () => {
  expect(semanaDe("2026-12-31", 2026)).toEqual({ desde: "2026-12-28", hasta: "2026-12-31" });
  expect(semanaDe("2027-01-01", 2027)).toEqual({ desde: "2027-01-01", hasta: "2027-01-03" });
});

it("utilidades de mes y formato", () => {
  expect(mesDe("2026-03-05")).toBe("2026-03");
  expect(diasDelMes("2026-02")).toBe(28);
  expect(diasDelMes("2028-02")).toBe(29);
  expect(sumarDias("2026-02-28", 1)).toBe("2026-03-01");
  expect(formatearFechaCorta("2026-03-05")).toBe("05/03/2026");
  expect(formatearFechaLarga("2026-11-18")).toBe("miércoles 18 de noviembre de 2026");
  expect(NOMBRES_MES[0]).toBe("enero");
  expect(NOMBRES_MES[11]).toBe("diciembre");
});

it("esFechaValida", () => {
  expect(esFechaValida("2026-02-30")).toBe(false);
  expect(esFechaValida("2026-2-3")).toBe(false);
  expect(esFechaValida("2026-02-28")).toBe(true);
});
