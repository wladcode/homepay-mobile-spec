import { sumarDias } from "../../src/logica/fechas";
import {
  validarEliminarTipo,
  validarGasto,
  validarPresupuesto,
  validarTipo,
  type FormularioPresupuesto,
} from "../../src/logica/validaciones";
import { tipoPersonalizado, tiposBase } from "./ayuda";

describe("validarGasto", () => {
  const HOY = "2026-11-18";
  const ctx = { anioSeleccionado: 2026, hoy: HOY, tipos: tiposBase() };
  const validar = (montoTexto: string, fecha = HOY, tipoId = "servicios-basicos") => validarGasto({ montoTexto, fecha, tipoId }, ctx);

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

  it("tipo inexistente", () => {
    const r = validar("10", HOY, "nada");
    if (r.ok) throw new Error();
    expect(r.errores.tipo).toBe("Selecciona un tipo de gasto");
  });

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
  it("no se puede eliminar un predeterminado", () =>
    expect(validarEliminarTipo(tiposBase()[0]!)).toEqual({ ok: false, error: "Este tipo de gasto no puede ser eliminado" }));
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
