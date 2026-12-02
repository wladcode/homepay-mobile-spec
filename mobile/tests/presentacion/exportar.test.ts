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

  it("mismos textos visibles: encabezado, tabla, total y pie", () => {
    expect(html).toContain("HomePaymentControl");
    expect(html).toContain("<h1>Resumen por tipo y periodo</h1>");
    expect(html).toContain("Periodo: Marzo 2026");
    expect(html).toContain('<tr class="total">');
    expect(html).toContain("$1.123,44");
    expect(html.match(/Generado: 27\/11\/2026 14:03/g)).toHaveLength(2);
  });

  it("Fraunces e Inter incrustadas, sin peticiones de red", () => {
    expect(html).toContain("@font-face");
    expect(html).toContain('font-family:"Fraunces"');
    expect(html).toContain('font-family:"Inter"');
    expect(html).not.toMatch(/https?:\/\//);
  });

  it("presentación: línea acento bajo el nombre, encabezado repetido, filas sin cortes, cifras tabulares", () => {
    expect(html).toContain("border-bottom: 1pt solid var(--color-acento)");
    expect(html).toContain("display: table-header-group");
    expect(html).toContain("break-inside: avoid");
    expect(html).toContain("tabular-nums");
    expect(html).toContain("var(--familia-serif)");
    expect(html).not.toMatch(/página|counter\(page/i);
  });

  it("sin colores hex fuera de :root ni de @font-face", () => {
    const sinRoot = html.replace(/:root\{[^}]*\}/, "").replace(/@font-face\{[^}]*\}/g, "");
    expect(sinRoot).not.toMatch(/#[0-9A-Fa-f]{6}/);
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
  type CeldaConEstilo = { v: number | string; z?: string; s: { font: { bold?: boolean; name?: string; color?: { rgb: string } }; fill?: { fgColor: { rgb: string } }; border?: { top?: object } } };
  const celda = (hoja: XLSX.WorkSheet, r: number, c: number) => hoja[XLSX.utils.encode_cell({ r, c })] as CeldaConEstilo;

  it("mismas celdas y valores; encabezados blancos sobre tinta; montos con formato de dólares", () => {
    const reporte = reporteDetalle(d, filtro, GENERADO);
    const hoja = leer(libroReporte(reporte));
    const filas = XLSX.utils.sheet_to_json<unknown[]>(hoja, { header: 1, blankrows: true });
    const inicio = reporte.encabezado.length + 1;
    expect(filas[inicio]).toEqual(["Fecha", "Monto", "Tipo", "Descripción", "Reposición"]);
    expect(filas.slice(inicio + 1)).toHaveLength(3);
    const monto = celda(hoja, inicio + 1, 1);
    expect(monto.v).toBeCloseTo(123.45);
    expect(monto.z).toBe('"$"#,##0.00');
    const encabezado = celda(hoja, inicio, 0);
    expect(encabezado.s.font.bold).toBe(true);
    expect(encabezado.s.font.color?.rgb).toBe("FFFFFFFF");
    expect(encabezado.s.fill?.fgColor.rgb).toBe(argb(colores.tinta));
    expect(celda(hoja, 0, 0).s.font.bold).toBe(true);
    expect(hoja["!autofilter"]).toBeDefined();
    expect(hoja["!merges"]).toHaveLength(1);
  });

  it("fila Total en negrita con borde superior", () => {
    const reporte = reporteResumen(d, filtro, GENERADO);
    const hoja = leer(libroReporte(reporte));
    const total = celda(hoja, reporte.encabezado.length + 1 + 1 + reporte.filas.length, 0);
    expect(total.v).toBe("Total");
    expect(total.s.font.bold).toBe(true);
    expect(total.s.border?.top).toBeDefined();
  });

  it("aumentos en error y disminuciones en éxito, sin fuentes personalizadas", () => {
    const reporte = reporteComparativa(d, { ...filtro, periodo: { tipo: "rango", desde: "2026-02", hasta: "2026-03" } }, GENERADO);
    const hoja = leer(libroReporte(reporte));
    const colDif = reporte.formatos.indexOf("diferencia-monto");
    const inicio = reporte.encabezado.length + 2;
    const colores_ = reporte.filas.map((f, i) => [f[colDif] as number, celda(hoja, inicio + i, colDif).s.font.color?.rgb] as const);
    for (const [valor, rgb] of colores_) {
      if (valor > 0) expect(rgb).toBe(argb(colores.error));
      if (valor < 0) expect(rgb).toBe(argb(colores.exito));
    }
    expect(colores_.some(([v]) => v > 0) && colores_.some(([v]) => v < 0)).toBe(true);
    for (const clave of Object.keys(hoja).filter((k) => !k.startsWith("!"))) {
      expect((hoja[clave] as CeldaConEstilo).s?.font?.name).toBeUndefined();
    }
  });
});
