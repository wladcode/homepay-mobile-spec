import { comparativaMeses, filtrarGastos, resumenDia, resumenPorTipo, totalizar } from "../../src/logica/calculos";
import { semanaDe } from "../../src/logica/fechas";
import { reporteDetalle, reporteResumen } from "../../src/logica/reportes";
import { datos, gasto } from "./ayuda";

// SC-003: 50 gastos y 5 reposiciones con montos conocidos.
const TIPOS = ["necesarios", "no-necesarios", "pago-deudas", "servicios-basicos", "otros"];
const gastos = Array.from({ length: 55 }, (_, i) =>
  gasto({
    fecha: `2026-${String((i % 3) + 1).padStart(2, "0")}-${String((i % 28) + 1).padStart(2, "0")}`,
    monto: 137 * (i + 1) + 1,
    tipoId: TIPOS[i % 5]!,
    reposicion: i >= 50,
  }),
);
const d = datos({ gastos });
const manual = (lista: typeof gastos) => lista.filter((g) => !g.reposicion).reduce((s, g) => s + g.monto, 0);

it("día, semana, mes, comparativa y reportes cuadran al centavo", () => {
  const dia = gastos[0]!.fecha;
  expect(resumenDia(gastos, d.tipos, dia).totales.totalGastos).toBe(manual(gastos.filter((g) => g.fecha === dia)));

  const semana = semanaDe(dia);
  const enSemana = filtrarGastos(gastos, { ...semana, reposicion: "todos" });
  expect(totalizar(resumenPorTipo(enSemana, d.tipos)).totalGastos).toBe(manual(enSemana));

  for (const mes of ["2026-01", "2026-02", "2026-03"]) {
    const delMes = gastos.filter((g) => g.fecha.startsWith(mes));
    expect(totalizar(resumenPorTipo(delMes, d.tipos)).totalGastos).toBe(manual(delMes));
  }

  const comp = comparativaMeses(d, ["2026-01", "2026-02", "2026-03"]);
  expect(comp.total.reduce((a, b) => a + b, 0)).toBe(manual(gastos));

  const filtro = { anio: 2026, periodo: { tipo: "anio" as const }, tipoIds: "todos" as const, reposicion: "todos" as const };
  expect(reporteResumen(d, filtro).filaTotal?.[2]).toBe(manual(gastos));
  expect(reporteResumen(d, filtro).filaTotal?.[3]).toBe(5);
  const detalle = reporteDetalle(d, filtro);
  expect(detalle.filas).toHaveLength(55);
  expect(detalle.filas.filter((f) => f[4] === "No").reduce((s, f) => s + Number(f[1]), 0)).toBe(manual(gastos));
});
