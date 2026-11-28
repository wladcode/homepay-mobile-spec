jest.mock("expo-print", () => ({ printToFileAsync: jest.fn() }));
jest.mock("expo-file-system", () => ({ File: jest.fn(), Paths: {} }));
jest.mock("../../src/datos/almacen", () => ({ compartirArchivo: jest.fn(), archivoTemporal: jest.fn() }));

import * as XLSX from "xlsx-js-style";

import { libroReporte } from "../../src/exportar/excel";
import { htmlReporte } from "../../src/exportar/pdf";
import { reporteComparativa, reporteDetalle, reporteResumen, type FiltroReporte } from "../../src/logica/reportes";
import { argb, colores } from "../../src/ui/tema";
import { datos, gasto } from "../logica/ayuda";

const d = datos({
  gastos: [
    gasto({ fecha: "2026-02-10", monto: 50000, tipoId: "necesarios" }),
    gasto({ fecha: "2026-03-05", monto: 12345, tipoId: "necesarios", descripcion: "Mercado <centro>" }),
    gasto({ fecha: "2026-03-06", monto: 99999, tipoId: "otros" }),
    gasto({ fecha: "2026-03-07", monto: 1000, tipoId: "otros", reposicion: true }),
  ],
});
const filtro: FiltroReporte = { anio: 2026, periodo: { tipo: "mes", mes: "2026-03" }, tipoIds: "todos", reposicion: "todos" };
const GENERADO = new Date(2026, 10, 27, 14, 3);

describe("PDF", () => {
  const html = htmlReporte(reporteResumen(d, filtro, GENERADO));

  it("encabezado, tabla y pie", () => {
    expect(html).toContain("HomePaymentControl");
    expect(html).toContain("<h1>Resumen por tipo y periodo</h1>");
    expect(html).toContain("Periodo: Marzo 2026");
    expect(html).toContain("display: table-header-group");
    expect(html).toContain("break-inside: avoid");
    expect(html).toContain('<tr class="total">');
    expect(html).toContain("$1.123,44");
    expect(html.match(/Generado: 27\/11\/2026 14:03/g)).toHaveLength(2);
  });

  it("sin colores hex fuera de :root", () => {
    const sinRoot = html.replace(/:root\{[^}]*\}/, "");
    expect(sinRoot).not.toMatch(/#[0-9A-Fa-f]{6}/);
  });

  it("escapa el texto del usuario", () => {
    expect(htmlReporte(reporteDetalle(d, filtro, GENERADO))).toContain("Mercado &lt;centro&gt;");
  });

  it("diferencias con clase sube/baja", () => {
    const comp = htmlReporte(reporteComparativa(d, { ...filtro, periodo: { tipo: "rango", desde: "2026-02", hasta: "2026-03" } }, GENERADO));
    expect(comp).toMatch(/class="num baja">-\$376,55/);
    expect(comp).toMatch(/class="num sube">\$999,99/);
  });
});

describe("Excel", () => {
  const leer = (libro: XLSX.WorkBook) => libro.Sheets.Reporte!;

  it("valores numéricos, encabezados con estilo y total en negrita", () => {
    const reporte = reporteDetalle(d, filtro, GENERADO);
    const hoja = leer(libroReporte(reporte));
    const filas = XLSX.utils.sheet_to_json<unknown[]>(hoja, { header: 1, blankrows: true });
    const inicio = reporte.encabezado.length + 1;
    expect(filas[inicio]).toEqual(["Fecha", "Monto", "Tipo", "Descripción", "Reposición"]);
    expect(filas.slice(inicio + 1)).toHaveLength(3);
    const celdaMonto = hoja[XLSX.utils.encode_cell({ r: inicio + 1, c: 1 })] as { v: number; z: string };
    expect(celdaMonto.v).toBeCloseTo(123.45);
    expect(celdaMonto.z).toBe('"$"#,##0.00');
    const encabezado = hoja[XLSX.utils.encode_cell({ r: inicio, c: 0 })] as { s: { font: { bold: boolean }; fill: { fgColor: { rgb: string } } } };
    expect(encabezado.s.font.bold).toBe(true);
    expect(encabezado.s.fill.fgColor.rgb).toBe(argb(colores.primario));
    expect(hoja["!autofilter"]).toBeDefined();
    expect(hoja["!merges"]).toHaveLength(1);
  });

  it("fila Total en negrita con borde superior", () => {
    const reporte = reporteResumen(d, filtro, GENERADO);
    const hoja = leer(libroReporte(reporte));
    const r = reporte.encabezado.length + 1 + 1 + reporte.filas.length;
    const total = hoja[XLSX.utils.encode_cell({ r, c: 0 })] as { v: string; s: { font: { bold: boolean }; border: { top: object } } };
    expect(total.v).toBe("Total");
    expect(total.s.font.bold).toBe(true);
    expect(total.s.border.top).toBeDefined();
  });
});
