import { resumenFiltros } from "../../src/logica/filtros";
import { tipoPersonalizado, tiposBase } from "./ayuda";

const tipos = [...tiposBase(), tipoPersonalizado("m", "mascotas")];

describe("resumenFiltros (FR-019)", () => {
  it("Día por defecto", () => {
    expect(resumenFiltros({ tipoIds: "todos", reposicion: "todos" }, tipos)).toEqual({
      texto: "Todos los tipos · Gastos y reposiciones",
      hayFiltroActivo: false,
    });
  });

  it("una categoría y solo reposiciones", () => {
    expect(resumenFiltros({ tipoIds: ["otros"], reposicion: "solo-reposiciones" }, tipos)).toEqual({
      texto: "otros · Solo reposiciones",
      hayFiltroActivo: true,
    });
  });

  it("varias categorías y solo gastos", () => {
    const r = resumenFiltros({ tipoIds: ["otros", "m", "necesarios"], reposicion: "todos" }, tipos);
    expect(r.texto).toBe("3 tipos · Gastos y reposiciones");
    expect(r.hayFiltroActivo).toBe(true);
    expect(resumenFiltros({ tipoIds: "todos", reposicion: "solo-gastos" }, tipos)).toEqual({
      texto: "Todos los tipos · Solo gastos",
      hayFiltroActivo: true,
    });
  });

  it("Reportes con periodo mes: el periodo no cuenta como filtro activo", () => {
    expect(resumenFiltros({ periodo: { tipo: "mes", mes: "2026-12" }, anio: 2026, tipoIds: "todos", reposicion: "todos" }, tipos)).toEqual({
      texto: "Mes · Diciembre · Todos los tipos · Gastos y reposiciones",
      hayFiltroActivo: false,
    });
  });

  it("Reportes con los demás periodos", () => {
    const base = { anio: 2026, tipoIds: "todos" as const, reposicion: "todos" as const };
    expect(resumenFiltros({ ...base, periodo: { tipo: "dia", fecha: "2026-03-05" } }, tipos).texto).toBe("Día · 05/03/2026 · Todos los tipos · Gastos y reposiciones");
    expect(resumenFiltros({ ...base, periodo: { tipo: "anio" } }, tipos).texto).toBe("Año · 2026 · Todos los tipos · Gastos y reposiciones");
    expect(resumenFiltros({ ...base, periodo: { tipo: "rango", desde: "2026-01", hasta: "2026-03" } }, tipos).texto).toBe(
      "Rango de meses · Enero a marzo 2026 · Todos los tipos · Gastos y reposiciones",
    );
  });

  it("una categoría que ya no existe no se nombra", () => {
    expect(resumenFiltros({ tipoIds: ["borrada"], reposicion: "todos" }, tipos).texto).toBe("1 tipo · Gastos y reposiciones");
  });
});
