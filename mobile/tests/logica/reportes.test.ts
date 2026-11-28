import { nombreArchivo, reporteComparativa, reporteDetalle, reporteResumen, textoPeriodo, type FiltroReporte } from "../../src/logica/reportes";
import { datos, gasto } from "./ayuda";

const GENERADO = new Date(2026, 10, 27, 14, 3);

const d = datos({
  gastos: [
    ...Array.from({ length: 11 }, (_, i) =>
      gasto({ fecha: `2026-03-${String(12 - i).padStart(2, "0")}`, monto: 1000 * (i + 1), tipoId: i % 2 ? "necesarios" : "otros", descripcion: `g${i}` }),
    ),
    gasto({ fecha: "2026-03-20", monto: 500, tipoId: "otros", reposicion: true }),
    gasto({ fecha: "2026-02-10", monto: 4000, tipoId: "necesarios" }),
  ],
});

const filtro = (p: Partial<FiltroReporte> = {}): FiltroReporte => ({
  anio: 2026,
  periodo: { tipo: "mes", mes: "2026-03" },
  tipoIds: "todos",
  reposicion: "todos",
  ...p,
});

it("detalle con 12 registros ordenados (US5-1)", () => {
  const r = reporteDetalle(d, filtro(), GENERADO);
  expect(r.filas).toHaveLength(12);
  expect(r.columnas).toEqual(["Fecha", "Monto", "Tipo", "Descripción", "Reposición"]);
  expect(r.filas[0]?.[0]).toBe("02/03/2026");
  expect(r.filas[11]).toEqual(["20/03/2026", 500, "otros", "", "Sí"]);
  expect(r.filas[0]?.[4]).toBe("No");
});

it("resumen con fila Total sin reposiciones", () => {
  const r = reporteResumen(d, filtro(), GENERADO);
  expect(r.columnas).toEqual(["Tipo", "N.º gastos", "Total gastos", "N.º reposiciones", "Monto reposiciones"]);
  expect(r.filaTotal).toEqual(["Total", 11, 66000, 1, 500]);
});

it("comparativa con dos meses incluye diferencias", () => {
  const r = reporteComparativa(d, filtro({ periodo: { tipo: "rango", desde: "2026-02", hasta: "2026-03" } }), GENERADO);
  expect(r.columnas).toEqual(["Tipo", "Febrero 2026", "Marzo 2026", "Diferencia $", "Diferencia %"]);
  const nec = r.filas.find((f) => f[0] === "necesarios")!;
  expect(nec.slice(1)).toEqual([4000, 30000, 26000, 650]);
});

it("periodo vacío (US5-2)", () => {
  expect(reporteDetalle(d, filtro({ periodo: { tipo: "mes", mes: "2026-07" } })).vacio).toBe(true);
  expect(reporteResumen(d, filtro({ periodo: { tipo: "mes", mes: "2026-07" } })).vacio).toBe(true);
});

it("encabezado con año, periodo y filtros", () => {
  const r = reporteResumen(d, filtro({ tipoIds: ["necesarios", "otros"], reposicion: "solo-gastos" }), GENERADO);
  expect(r.encabezado).toEqual([
    "Resumen por tipo y periodo",
    "Año: 2026",
    "Periodo: Marzo 2026",
    "Tipo: necesarios, otros",
    "Reposición: Solo gastos",
    "Generado: 27/11/2026 14:03",
  ]);
});

it("textos de periodo", () => {
  expect(textoPeriodo({ tipo: "semana", fecha: "2026-11-18" }, 2026)).toBe("Semana del 16/11/2026 al 22/11/2026");
  expect(textoPeriodo({ tipo: "rango", desde: "2026-01", hasta: "2026-03" }, 2026)).toBe("Enero a marzo 2026");
  expect(textoPeriodo({ tipo: "anio" }, 2026)).toBe("Año 2026");
  expect(textoPeriodo({ tipo: "dia", fecha: "2026-11-18" }, 2026)).toBe("18/11/2026");
});

it("nombre de archivo", () => {
  expect(nombreArchivo("detalle", { tipo: "mes", mes: "2026-03" }, 2026, "xlsx")).toBe("HomePaymentControl-detalle-2026-03.xlsx");
});
