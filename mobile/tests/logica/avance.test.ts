import { avancePresupuesto, avisoTipo } from "../../src/logica/calculos";

describe("avancePresupuesto (FR-017)", () => {
  it("sin presupuesto o proyectado 0 → null", () => {
    expect(avancePresupuesto(5000, undefined)).toBeNull();
    expect(avancePresupuesto(5000, 0)).toBeNull();
  });

  it.each([
    [79900, 100000, 79, "bien"],
    [72000, 100000, 72, "bien"],
    [80000, 100000, 80, "atencion"],
    [100000, 100000, 100, "atencion"],
    [10001, 10000, 100, "superado"],
    [135000, 100000, 135, "superado"],
  ])("%i sobre %i → %i %s", (real, proyectado, porcentaje, estado) => {
    expect(avancePresupuesto(real, proyectado)).toEqual({ porcentaje, estado });
  });

  it("usa los mismos umbrales que avisoTipo", () => {
    for (const proyectado of [1, 999, 10000, 123457]) {
      for (let real = 0; real <= proyectado * 1.6; real += Math.max(1, Math.floor(proyectado / 97))) {
        const avance = avancePresupuesto(real, proyectado)!;
        const aviso = avisoTipo(proyectado, real);
        expect(avance.estado === "superado").toBe(aviso === "superado");
        expect(avance.estado === "atencion").toBe(aviso === "ochenta");
      }
    }
  });
});
