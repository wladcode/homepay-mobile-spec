import { sumarDias } from "../../src/logica/fechas";
import {
  validarEliminarTipo,
  validarGasto,
  validarPresupuesto,
  validarTipo,
  type FormularioPresupuesto,
} from "../../src/logica/validaciones";
import { ITEMS_SUGERIDOS } from "../../src/datos/modelo";
import { datos, gasto, presupuesto, tipoPersonalizado, tiposBase } from "./ayuda";

describe("validarGasto", () => {
  const HOY = "2026-11-18";
  const ctx = { anioSeleccionado: 2026, hoy: HOY, tipos: [...tiposBase(), tipoPersonalizado("m", "mascotas")], items: ITEMS_SUGERIDOS };
  const validar = (montoTexto: string, fecha = HOY, tipoId = "servicios-basicos", itemId = "servicios-basicos--luz") =>
    validarGasto({ montoTexto, fecha, tipoId, itemId }, ctx);
  const errorTipo = (tipoId: string, itemId: string) => {
    const r = validar("10", HOY, tipoId, itemId);
    return r.ok ? null : r.errores.tipo;
  };

  it.each(["0", "-50"])("monto %s → mayor a cero", (m) => {
    const r = validar(m);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errores.monto).toBe("El monto del gasto debe ser mayor a cero");
  });

  it("más de dos decimales", () => {
    const r = validar("12,345");
    if (r.ok) throw new Error();
    expect(r.errores.monto).toBe("El monto debe tener como máximo dos decimales");
  });

  it("fecha futura", () => {
    const r = validar("10", sumarDias(HOY, 1));
    if (r.ok) throw new Error();
    expect(r.errores.fecha).toBe("La fecha del gasto no puede ser futura");
  });

  it("fecha de otro año", () => {
    const r = validar("10", "2025-12-31");
    if (r.ok) throw new Error();
    expect(r.errores.fecha).toBe("La fecha debe estar dentro del año seleccionado (2026)");
  });

  it("sin categoría", () => expect(errorTipo("", "")).toBe("Selecciona una categoría y un ítem"));
  it("categoría sin ítems", () => expect(errorTipo("m", "")).toBe("No hay ítems disponibles para esta categoría"));
  it("categoría con ítems y sin ítem", () => expect(errorTipo("servicios-basicos", "")).toBe("Selecciona un ítem"));
  it.each([
    ["categoría inexistente", "nada", "servicios-basicos--luz"],
    ["ítem inexistente", "servicios-basicos", "nada"],
    ["ítem de otra categoría", "necesarios", "servicios-basicos--luz"],
  ])("%s", (_caso, tipoId, itemId) =>
    expect(errorTipo(tipoId, itemId)).toBe("La categoría o el ítem seleccionados ya no existen en el catálogo"));

  it("válido", () => expect(validar("25")).toEqual({ ok: true, monto: 2500 }));
});

describe("validarTipo", () => {
  const tipos = [...tiposBase(), tipoPersonalizado("h", "Hogar")];
  const errorNombre = (r: ReturnType<typeof validarTipo>) => (r.ok ? null : r.errores.nombre);

  it("nombre vacío", () => expect(errorNombre(validarTipo({ nombre: "  ", color: "#000000" }, tipos))).toBe("El nombre es obligatorio"));
  it("41 caracteres", () =>
    expect(errorNombre(validarTipo({ nombre: "a".repeat(41), color: "#000000" }, tipos))).toBe("El nombre debe tener como máximo 40 caracteres"));
  it.each(["hogar", " HOGAR "])("repetido %p", (nombre) =>
    expect(errorNombre(validarTipo({ nombre, color: "#000000" }, tipos))).toBe("Ya existe un tipo de gasto con ese nombre"));
  it("renombrar predeterminado", () =>
    expect(errorNombre(validarTipo({ id: "no-necesarios", nombre: "gastos opcionales", color: "#000000" }, tipos))).toBe(
      "Este tipo de gasto no puede ser renombrado",
    ));
  it("cambiar color y descripción de un predeterminado es válido", () =>
    expect(validarTipo({ id: "necesarios", nombre: "necesarios", color: "#000000", descripcion: "x" }, tipos).ok).toBe(true));
  it("editar el propio personalizado sin cambiar nombre es válido", () =>
    expect(validarTipo({ id: "h", nombre: "Hogar", color: "#000000" }, tipos).ok).toBe(true));
});

describe("validarEliminarTipo (US3)", () => {
  const m = tipoPersonalizado("m", "mascotas");
  const conGastos = (n: number) => Array.from({ length: n }, () => gasto({ fecha: "2026-03-01", monto: 100, tipoId: "m" }));
  const sufijo = "Para eliminarlo, primero cambia o elimina esos gastos y quita sus montos proyectados.";

  it("no se puede eliminar un predeterminado", () =>
    expect(validarEliminarTipo(tiposBase()[0]!, datos())).toEqual({ ok: false, error: "Este tipo de gasto no puede ser eliminado" }));
  it("con 2 gastos", () =>
    expect(validarEliminarTipo(m, datos({ gastos: conGastos(2) }))).toEqual({
      ok: false,
      error: `"mascotas" tiene 2 gastos y 0 meses de presupuesto asociados. ${sufijo}`,
    }));
  it("singular", () =>
    expect(validarEliminarTipo(m, datos({ gastos: conGastos(1), presupuestos: [presupuesto({ id: "2026-03", proyectados: { m: 100 } })] }))).toEqual({
      ok: false,
      error: `"mascotas" tiene 1 gasto y 1 mes de presupuesto asociados. ${sufijo}`,
    }));
  it("sin gastos y con proyectado en marzo", () => {
    const r = validarEliminarTipo(m, datos({ presupuestos: [presupuesto({ id: "2026-03", proyectados: { m: 100 } })] }));
    expect(r.ok ? null : r.error).toContain("0 gastos y 1 mes de presupuesto");
  });
  it("sin vínculos (los gastos eliminados no cuentan)", () =>
    expect(validarEliminarTipo(m, datos({ eliminados: [{ entidad: "gasto", id: "x", eliminado: "2026-03-01T00:00:00.000Z" }] }))).toEqual({ ok: true }));
});

describe("validarPresupuesto", () => {
  const form = (p: Partial<FormularioPresupuesto> = {}): FormularioPresupuesto => ({
    mes: "2026-03",
    ingresos: [{ nombre: "Sueldo", montoTexto: "1.000,00" }],
    proyectados: { necesarios: "700" },
    ahorros: [{ nombre: "Ahorro", montoTexto: "200" }],
    inversiones: [{ nombre: "Inversión", montoTexto: "100" }],
    ...p,
  });

  it("US3-1 válido con saldo libre 0", () => {
    const r = validarPresupuesto(form(), 2026);
    expect(r.ok).toBe(true);
    expect(r.saldoLibre).toBe(0);
  });

  it("US3-2 supera ingresos", () => {
    const r = validarPresupuesto(
      form({ proyectados: { necesarios: "800" }, ahorros: [{ nombre: "A", montoTexto: "150" }] }),
      2026,
    );
    if (r.ok) throw new Error();
    expect(r.errores.general).toBe("Los gastos proyectados más ahorros e inversiones no pueden superar los ingresos");
  });

  it("sin ingresos", () => {
    const r = validarPresupuesto(form({ ingresos: [], proyectados: {}, ahorros: [], inversiones: [] }), 2026);
    if (r.ok) throw new Error();
    expect(r.errores.general).toBe("Agrega al menos una fuente de ingreso");
  });

  it("partida sin nombre", () => {
    const r = validarPresupuesto(form({ ahorros: [{ nombre: "", montoTexto: "10" }] }), 2026);
    if (r.ok) throw new Error();
    expect(r.errores.ahorros?.[0]?.nombre).toBe("El nombre es obligatorio");
  });

  it("más de dos decimales en cualquier campo", () => {
    const r = validarPresupuesto(form({ proyectados: { necesarios: "10,555" } }), 2026);
    if (r.ok) throw new Error();
    expect(r.errores.proyectados?.necesarios).toBe("El monto debe tener como máximo dos decimales");
    const r2 = validarPresupuesto(form({ ingresos: [{ nombre: "Sueldo", montoTexto: "10,555" }] }), 2026);
    if (r2.ok) throw new Error();
    expect(r2.errores.ingresos?.[0]?.monto).toBe("El monto debe tener como máximo dos decimales");
  });

  it("mes fuera del año seleccionado", () => {
    expect(validarPresupuesto(form({ mes: "2025-03" }), 2026).ok).toBe(false);
  });
});
