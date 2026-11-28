import {
  aplicarEliminarTipo,
  avisosDelMes,
  avisoTipo,
  comparativaAnual,
  comparativaMeses,
  filtrarGastos,
  hayDatos,
  impactoEliminarTipo,
  proyectadoVsReal,
  rangoPeriodo,
  resumenDia,
  resumenPorTipo,
} from "../../src/logica/calculos";
import { datos, gasto, presupuesto, tipoPersonalizado, tiposBase } from "./ayuda";

const DIA = "2026-11-18";

describe("US1 resumen del día", () => {
  const gastos = [
    gasto({ fecha: DIA, monto: 2500, tipoId: "servicios-basicos" }),
    gasto({ fecha: DIA, monto: 1250, tipoId: "necesarios" }),
    gasto({ fecha: DIA, monto: 725, tipoId: "necesarios" }),
    gasto({ fecha: DIA, monto: 1000, tipoId: "otros", reposicion: true }),
    gasto({ fecha: "2026-11-17", monto: 9999, tipoId: "otros" }),
  ];

  it("totales por tipo sin reposiciones", () => {
    const { filas, totales } = resumenDia(gastos, tiposBase(), DIA);
    const por = (id: string) => filas.find((f) => f.tipo.id === id);
    expect(por("necesarios")?.totalGastos).toBe(1975);
    expect(por("servicios-basicos")?.totalGastos).toBe(2500);
    expect(totales.totalGastos).toBe(4475);
    expect(totales.numGastos).toBe(3);
    expect(totales.numReposiciones).toBe(1);
    expect(por("otros")).toMatchObject({ totalGastos: 0, numReposiciones: 1, montoReposiciones: 1000 });
  });

  it("cambiar el tipo mueve el monto (US1-6)", () => {
    const movidos = gastos.map((g, i) => (i === 1 ? { ...g, tipoId: "no-necesarios" } : g));
    const { filas } = resumenDia(movidos, tiposBase(), DIA);
    expect(filas.find((f) => f.tipo.id === "necesarios")?.totalGastos).toBe(725);
    expect(filas.find((f) => f.tipo.id === "no-necesarios")?.totalGastos).toBe(1250);
  });

  it("filtro solo reposiciones de otros (US1-7)", () => {
    const r = filtrarGastos(gastos, { desde: DIA, hasta: DIA, tipoIds: ["otros"], reposicion: "solo-reposiciones" });
    expect(r).toHaveLength(1);
    expect(r[0]?.reposicion).toBe(true);
  });
});

describe("US2 eliminar tipo personalizado", () => {
  const ent = tipoPersonalizado("ent", "entretenimiento");
  const base = datos({
    tipos: [...tiposBase(), ent],
    gastos: Array.from({ length: 5 }, (_, i) => gasto({ fecha: `2026-0${i + 1}-10`, monto: 1000, tipoId: "ent" })),
    presupuestos: [
      presupuesto({ id: "2026-01", proyectados: { otros: 5000, ent: 3000 } }),
      presupuesto({ id: "2026-02", proyectados: { ent: 2000 } }),
      presupuesto({ id: "2026-03", proyectados: { otros: 100 } }),
    ],
  });
  const AHORA = "2026-11-27T10:00:00.000Z";

  it("impacto", () => {
    expect(impactoEliminarTipo(base, "ent")).toEqual({ numGastos: 5, numMeses: 2, texto: "5 gastos y 2 meses de presupuesto afectados" });
  });

  it("reasignar suma proyectados y mueve gastos", () => {
    const r = aplicarEliminarTipo(base, "ent", { modo: "reasignar", destinoId: "otros" }, AHORA);
    expect(r.presupuestos[0]?.proyectados).toEqual({ otros: 8000 });
    expect(r.presupuestos[1]?.proyectados).toEqual({ otros: 2000 });
    expect(r.presupuestos[2]).toBe(base.presupuestos[2]);
    expect(r.gastos.every((g) => g.tipoId === "otros" && g.modificado === AHORA)).toBe(true);
    expect(r.tipos.some((t) => t.id === "ent")).toBe(false);
    expect(r.eliminados).toEqual([{ entidad: "tipo", id: "ent", eliminado: AHORA }]);
  });

  it("eliminar quita gastos y proyectados", () => {
    const r = aplicarEliminarTipo(base, "ent", { modo: "eliminar" }, AHORA);
    expect(r.gastos).toHaveLength(0);
    expect(r.eliminados.filter((e) => e.entidad === "gasto")).toHaveLength(5);
    expect(r.eliminados.filter((e) => e.entidad === "tipo")).toHaveLength(1);
    expect(r.presupuestos[0]?.proyectados).toEqual({ otros: 5000 });
    expect(r.presupuestos[1]?.proyectados).toEqual({});
  });
});

describe("US3 avisos", () => {
  it.each([
    [10000, 7999, null],
    [10000, 8000, "ochenta"],
    [10000, 10000, "ochenta"],
    [10000, 10001, "superado"],
    [undefined, 500, "superado-sin-proyectado"],
    [0, 500, "superado-sin-proyectado"],
    [0, 0, null],
  ])("proyectado %p real %p → %p", (p, r, aviso) => expect(avisoTipo(p, r)).toBe(aviso));

  it("proyectado vs real", () => {
    const d = datos({
      presupuestos: [presupuesto({ id: "2026-03", proyectados: { "no-necesarios": 10000 } })],
      gastos: [
        gasto({ fecha: "2026-03-02", monto: 8000, tipoId: "no-necesarios" }),
        gasto({ fecha: "2026-03-02", monto: 9000, tipoId: "no-necesarios", reposicion: true }),
        gasto({ fecha: "2026-03-03", monto: 500, tipoId: "otros" }),
      ],
    });
    const r = proyectadoVsReal(d, "2026-03");
    expect(r.sinPresupuesto).toBe(false);
    const nn = r.filas.find((f) => f.tipo.id === "no-necesarios");
    expect(nn).toMatchObject({ proyectado: 10000, real: 8000, diferencia: 2000, aviso: "ochenta" });
    expect(r.filas.find((f) => f.tipo.id === "otros")?.aviso).toBe("superado-sin-proyectado");
    expect(avisosDelMes(d, "2026-03")).toHaveLength(2);
  });

  it("mes sin presupuesto", () => {
    const d = datos({ gastos: [gasto({ fecha: "2026-04-02", monto: 500, tipoId: "otros" })] });
    const r = proyectadoVsReal(d, "2026-04");
    expect(r.sinPresupuesto).toBe(true);
    expect(r.filas[0]?.aviso).toBeNull();
    expect(avisosDelMes(d, "2026-04")).toHaveLength(0);
  });
});

describe("US4 dashboard", () => {
  const d = datos({
    gastos: [
      gasto({ fecha: "2026-01-05", monto: 10000, tipoId: "necesarios" }),
      gasto({ fecha: "2026-02-05", monto: 15000, tipoId: "necesarios" }),
      gasto({ fecha: "2026-02-06", monto: 5000, tipoId: "no-necesarios" }),
      gasto({ fecha: "2025-06-06", monto: 7000, tipoId: "otros" }),
    ],
  });

  it("rangoPeriodo", () => {
    expect(rangoPeriodo("dia", DIA, 2026)).toEqual({ desde: DIA, hasta: DIA });
    expect(rangoPeriodo("semana", DIA, 2026)).toEqual({ desde: "2026-11-16", hasta: "2026-11-22" });
    expect(rangoPeriodo("mes", DIA, 2026)).toEqual({ desde: "2026-11-01", hasta: "2026-11-30" });
  });

  it("comparativa de dos meses", () => {
    const c = comparativaMeses(d, ["2026-01", "2026-02"]);
    const nec = c.filas.find((f) => f.tipo?.id === "necesarios")!;
    expect(nec.valores).toEqual([10000, 15000]);
    expect(c.diferencia(nec)).toEqual({ monto: 5000, porcentaje: 50 });
    const nn = c.filas.find((f) => f.tipo?.id === "no-necesarios")!;
    expect(c.diferencia(nn)).toEqual({ monto: 5000, porcentaje: null });
    expect(c.total).toEqual([10000, 20000]);
  });

  it("comparativa anual con años anteriores con datos", () => {
    const c = comparativaAnual(d, 2026);
    expect(c.columnas).toEqual(["2025", "2026"]);
    expect(c.filas.find((f) => f.tipo?.id === "otros")?.valores).toEqual([7000, 0]);
  });

  it("hayDatos y eliminación", () => {
    expect(hayDatos(filtrarGastos(d.gastos, { desde: "2026-03-01", hasta: "2026-03-31", reposicion: "todos" }))).toBe(false);
    const sin = d.gastos.filter((g) => g.monto !== 5000);
    const antes = resumenPorTipo(d.gastos, d.tipos).find((f) => f.tipo.id === "no-necesarios")?.totalGastos ?? 0;
    const despues = resumenPorTipo(sin, d.tipos).find((f) => f.tipo.id === "no-necesarios")?.totalGastos ?? 0;
    expect(antes - despues).toBe(5000);
  });
});
