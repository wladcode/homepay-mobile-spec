/** Montos en centavos enteros (2500 = $25,00). */
export type Centavos = number;
/** Fecha local sin hora: AAAA-MM-DD. */
export type Fecha = string;
/** Fecha-hora ISO 8601. */
export type MarcaTiempo = string;

export type TipoGasto = {
  id: string;
  nombre: string;
  color: string;
  descripcion?: string;
  orden: number;
  predeterminado: boolean;
  modificado: MarcaTiempo;
};

export type Gasto = {
  id: string;
  fecha: Fecha;
  monto: Centavos;
  tipoId: string;
  descripcion?: string;
  reposicion: boolean;
  modificado: MarcaTiempo;
};

export type Partida = {
  nombre: string;
  monto: Centavos;
};

export type PresupuestoMensual = {
  /** AAAA-MM */
  id: string;
  ingresos: Partida[];
  proyectados: Record<string, Centavos>;
  ahorros: Partida[];
  inversiones: Partida[];
  modificado: MarcaTiempo;
};

export type EntidadEliminada = "gasto" | "tipo" | "presupuesto";

export type RegistroEliminado = {
  entidad: EntidadEliminada;
  id: string;
  eliminado: MarcaTiempo;
};

export const VERSION_ESQUEMA = 1;

export type Datos = {
  version: typeof VERSION_ESQUEMA;
  catalogoConfirmado: boolean;
  tipos: TipoGasto[];
  gastos: Gasto[];
  presupuestos: PresupuestoMensual[];
  eliminados: RegistroEliminado[];
};

/** Colores que el usuario puede asignar a sus tipos de gasto (datos del usuario). */
export const PALETA_COLORES: readonly string[] = [
  "#2E7D32",
  "#C62828",
  "#6A1B9A",
  "#1565C0",
  "#EF6C00",
  "#00838F",
  "#AD1457",
  "#4E342E",
  "#546E7A",
  "#F9A825",
];

type TipoBase = Omit<TipoGasto, "modificado">;

export const TIPOS_PREDETERMINADOS: readonly TipoBase[] = [
  { id: "necesarios", nombre: "necesarios", color: "#2E7D32", descripcion: "Alimentación, salud, transporte y otros gastos imprescindibles", orden: 0, predeterminado: true },
  { id: "no-necesarios", nombre: "no necesarios", color: "#EF6C00", descripcion: "Gustos y gastos que se pueden evitar", orden: 1, predeterminado: true },
  { id: "pago-deudas", nombre: "pago de deudas", color: "#C62828", descripcion: "Cuotas de préstamos y tarjetas de crédito", orden: 2, predeterminado: true },
  { id: "servicios-basicos", nombre: "servicios básicos", color: "#1565C0", descripcion: "Luz, agua, teléfono e internet", orden: 3, predeterminado: true },
  { id: "otros", nombre: "otros", color: "#546E7A", descripcion: "Gastos que no encajan en los demás tipos", orden: 4, predeterminado: true },
];
