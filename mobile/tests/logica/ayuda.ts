import { ITEMS_SUGERIDOS, TIPOS_PREDETERMINADOS, type Datos, type Gasto, type ItemCatalogo, type PresupuestoMensual, type TipoGasto } from "../../src/datos/modelo";

export const T0 = "2026-01-01T00:00:00.000Z";

export const tiposBase = (): TipoGasto[] => TIPOS_PREDETERMINADOS.map((t) => ({ ...t, modificado: T0 }));

let contador = 0;
export const gasto = (parcial: Partial<Gasto> & Pick<Gasto, "fecha" | "monto" | "tipoId">): Gasto => {
  contador += 1;
  return { id: `g${contador}`, reposicion: false, modificado: T0, ...parcial };
};

export const presupuesto = (parcial: Partial<PresupuestoMensual> & Pick<PresupuestoMensual, "id">): PresupuestoMensual => ({
  ingresos: [{ nombre: "Sueldo", monto: 100000 }],
  proyectados: {},
  ahorros: [],
  inversiones: [],
  modificado: T0,
  ...parcial,
});

export const datos = (parcial: Partial<Datos> = {}): Datos => ({
  version: 2,
  catalogoConfirmado: true,
  tipos: tiposBase(),
  items: [...ITEMS_SUGERIDOS],
  gastos: [],
  presupuestos: [],
  eliminados: [],
  ...parcial,
});

export const tipoPersonalizado = (id: string, nombre: string, orden = 5): TipoGasto => ({
  id,
  nombre,
  color: "#6A1B9A",
  orden,
  predeterminado: false,
  modificado: T0,
});

export const item = (parcial: Partial<ItemCatalogo> & Pick<ItemCatalogo, "id" | "tipoId" | "nombre">): ItemCatalogo => ({
  modificado: T0,
  ...parcial,
});
