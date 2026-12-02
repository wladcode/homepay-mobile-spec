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
  /** Ítem del catálogo (spec 003). Falta en los gastos anteriores a la v2 ("sin ítem"). */
  itemId?: string;
  descripcion?: string;
  reposicion: boolean;
  modificado: MarcaTiempo;
};

export type ItemCatalogo = {
  id: string;
  tipoId: string;
  nombre: string;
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

export type EntidadEliminada = "gasto" | "tipo" | "presupuesto" | "item";

export type RegistroEliminado = {
  entidad: EntidadEliminada;
  id: string;
  eliminado: MarcaTiempo;
};

export const VERSION_ESQUEMA = 2;

export type Datos = {
  version: typeof VERSION_ESQUEMA;
  catalogoConfirmado: boolean;
  tipos: TipoGasto[];
  items: ItemCatalogo[];
  gastos: Gasto[];
  presupuestos: PresupuestoMensual[];
  eliminados: RegistroEliminado[];
};

/** Colores que se ofrecen para las categorías (Tabla 2 de la spec 002; datos del usuario). */
export const PALETA_COLORES: readonly string[] = ["#4A6150", "#B45309", "#7C5C8A", "#3D5A80", "#6B6259", "#2F7470"];

/** Color de fábrica anterior de cada categoría predeterminada (spec 002, FR-010). */
export const COLORES_FABRICA_ANTERIORES: Readonly<Record<string, string>> = {
  necesarios: "#2E7D32",
  "no-necesarios": "#EF6C00",
  "pago-deudas": "#C62828",
  "servicios-basicos": "#1565C0",
  otros: "#546E7A",
};

type TipoBase = Omit<TipoGasto, "modificado">;

export const TIPOS_PREDETERMINADOS: readonly TipoBase[] = [
  { id: "necesarios", nombre: "necesarios", color: "#4A6150", descripcion: "Alimentación, salud, transporte y otros gastos imprescindibles", orden: 0, predeterminado: true },
  { id: "no-necesarios", nombre: "no necesarios", color: "#B45309", descripcion: "Gustos y gastos que se pueden evitar", orden: 1, predeterminado: true },
  { id: "pago-deudas", nombre: "pago de deudas", color: "#7C5C8A", descripcion: "Cuotas de préstamos y tarjetas de crédito", orden: 2, predeterminado: true },
  { id: "servicios-basicos", nombre: "servicios básicos", color: "#3D5A80", descripcion: "Luz, agua, teléfono e internet", orden: 3, predeterminado: true },
  { id: "otros", nombre: "otros", color: "#6B6259", descripcion: "Gastos que no encajan en los demás tipos", orden: 4, predeterminado: true },
];

/** Marca antigua de los ítems sugeridos: cualquier cambio del usuario es más reciente (research R4). */
export const MARCA_SUGERIDOS: MarcaTiempo = "2000-01-01T00:00:00.000Z";

const sugeridos = (tipoId: string, entradas: readonly [slug: string, nombre: string][]): ItemCatalogo[] =>
  entradas.map(([slug, nombre]) => ({ id: `${tipoId}--${slug}`, tipoId, nombre, modificado: MARCA_SUGERIDOS }));

/** Ítems sugeridos de los tipos predeterminados, con id fijo "<tipoId>--<slug>" (FR-003). */
export const ITEMS_SUGERIDOS: readonly ItemCatalogo[] = [
  ...sugeridos("necesarios", [["alimentacion", "alimentación"], ["educacion", "educación"], ["salud", "salud"], ["transporte", "transporte"], ["vivienda", "vivienda"]]),
  ...sugeridos("no-necesarios", [["comida-fuera", "comida fuera"], ["entretenimiento", "entretenimiento"], ["ropa", "ropa"], ["suscripciones", "suscripciones"]]),
  ...sugeridos("pago-deudas", [["prestamo", "préstamo"], ["tarjeta-de-credito", "tarjeta de crédito"]]),
  ...sugeridos("servicios-basicos", [["agua", "agua"], ["internet", "internet"], ["luz", "luz"], ["telefono", "teléfono"]]),
  ...sugeridos("otros", [["varios", "varios"]]),
];
