import type { Centavos, Fecha, Partida, PresupuestoMensual, TipoGasto } from "../datos/modelo";
import { leerMonto, sumarCentavos } from "./dinero";
import { anioDe, esFechaValida, esFutura } from "./fechas";

// ---------- Gasto ----------

export const ERROR_MONTO_GASTO = "El monto del gasto debe ser mayor a cero";
export const ERROR_FECHA_FUTURA = "La fecha del gasto no puede ser futura";
export const ERROR_FECHA_INVALIDA = "Ingresa una fecha válida (AAAA-MM-DD)";
export const ERROR_TIPO = "Selecciona un tipo de gasto";
export const errorFueraDeAnio = (anio: number): string =>
  `La fecha debe estar dentro del año seleccionado (${anio})`;

export type FormularioGasto = { montoTexto: string; fecha: string; tipoId: string };
export type ContextoGasto = { anioSeleccionado: number; hoy: Fecha; tipos: readonly TipoGasto[] };
export type ErroresGasto = { monto?: string; fecha?: string; tipo?: string };

export const validarGasto = (
  formulario: FormularioGasto,
  contexto: ContextoGasto,
): { ok: true; monto: Centavos } | { ok: false; errores: ErroresGasto } => {
  const errores: ErroresGasto = {};

  const monto = leerMonto(formulario.montoTexto);
  if (!monto.ok) errores.monto = monto.error;
  else if (monto.centavos <= 0) errores.monto = ERROR_MONTO_GASTO;

  if (!esFechaValida(formulario.fecha)) errores.fecha = ERROR_FECHA_INVALIDA;
  else if (esFutura(formulario.fecha, contexto.hoy)) errores.fecha = ERROR_FECHA_FUTURA;
  else if (anioDe(formulario.fecha) !== contexto.anioSeleccionado) {
    errores.fecha = errorFueraDeAnio(contexto.anioSeleccionado);
  }

  if (!contexto.tipos.some((t) => t.id === formulario.tipoId)) errores.tipo = ERROR_TIPO;

  if (Object.keys(errores).length > 0 || !monto.ok) return { ok: false, errores };
  return { ok: true, monto: monto.centavos };
};

// ---------- Tipo de gasto ----------

export const ERROR_NOMBRE_OBLIGATORIO = "El nombre es obligatorio";
export const ERROR_NOMBRE_LARGO = "El nombre debe tener como máximo 40 caracteres";
export const ERROR_NOMBRE_REPETIDO = "Ya existe un tipo de gasto con ese nombre";
export const ERROR_NO_RENOMBRAR = "Este tipo de gasto no puede ser renombrado";
export const ERROR_NO_ELIMINAR = "Este tipo de gasto no puede ser eliminado";

export const normalizarNombre = (nombre: string): string => nombre.trim().toLocaleLowerCase("es");

export type FormularioTipo = { id?: string; nombre: string; color: string; descripcion?: string };

export const validarTipo = (
  formulario: FormularioTipo,
  tipos: readonly TipoGasto[],
): { ok: true } | { ok: false; errores: { nombre?: string } } => {
  const nombre = formulario.nombre.trim();
  const existente = formulario.id ? tipos.find((t) => t.id === formulario.id) : undefined;

  if (existente?.predeterminado && nombre !== existente.nombre) {
    return { ok: false, errores: { nombre: ERROR_NO_RENOMBRAR } };
  }
  if (nombre === "") return { ok: false, errores: { nombre: ERROR_NOMBRE_OBLIGATORIO } };
  if (nombre.length > 40) return { ok: false, errores: { nombre: ERROR_NOMBRE_LARGO } };

  const repetido = tipos.some(
    (t) => t.id !== formulario.id && normalizarNombre(t.nombre) === normalizarNombre(nombre),
  );
  if (repetido) return { ok: false, errores: { nombre: ERROR_NOMBRE_REPETIDO } };
  return { ok: true };
};

export const validarEliminarTipo = (tipo: TipoGasto): { ok: true } | { ok: false; error: string } =>
  tipo.predeterminado ? { ok: false, error: ERROR_NO_ELIMINAR } : { ok: true };

// ---------- Presupuesto ----------

export const ERROR_SUPERA_INGRESOS =
  "Los gastos proyectados más ahorros e inversiones no pueden superar los ingresos";
export const ERROR_SIN_INGRESOS = "Agrega al menos una fuente de ingreso";
export const errorMesFueraDeAnio = (anio: number): string =>
  `El mes debe estar dentro del año seleccionado (${anio})`;
export const ERROR_MONTO_NEGATIVO = "El monto no puede ser negativo";

export type PartidaTexto = { nombre: string; montoTexto: string };
export type FormularioPresupuesto = {
  mes: string;
  ingresos: PartidaTexto[];
  proyectados: Record<string, string>;
  ahorros: PartidaTexto[];
  inversiones: PartidaTexto[];
};

export type ErrorPartida = { nombre?: string; monto?: string };
export type ErroresPresupuesto = {
  general?: string;
  ingresos?: ErrorPartida[];
  ahorros?: ErrorPartida[];
  inversiones?: ErrorPartida[];
  proyectados?: Record<string, string>;
};

const leerMontoNoNegativo = (texto: string): { ok: true; centavos: Centavos } | { ok: false; error: string } => {
  if (texto.trim() === "") return { ok: true, centavos: 0 };
  const r = leerMonto(texto);
  if (!r.ok) return r;
  if (r.centavos < 0) return { ok: false, error: ERROR_MONTO_NEGATIVO };
  return r;
};

const leerPartidas = (filas: readonly PartidaTexto[]): { partidas: Partida[]; errores: ErrorPartida[]; hayError: boolean } => {
  const partidas: Partida[] = [];
  const errores: ErrorPartida[] = [];
  let hayError = false;
  for (const fila of filas) {
    const error: ErrorPartida = {};
    if (fila.nombre.trim() === "") error.nombre = ERROR_NOMBRE_OBLIGATORIO;
    const monto = leerMontoNoNegativo(fila.montoTexto);
    if (!monto.ok) error.monto = monto.error;
    if (error.nombre || error.monto) hayError = true;
    errores.push(error);
    partidas.push({ nombre: fila.nombre.trim(), monto: monto.ok ? monto.centavos : 0 });
  }
  return { partidas, errores, hayError };
};

export const totalPresupuesto = (p: Pick<PresupuestoMensual, "ingresos" | "proyectados" | "ahorros" | "inversiones">) => {
  const ingresos = sumarCentavos(p.ingresos.map((x) => x.monto));
  const proyectados = sumarCentavos(Object.values(p.proyectados));
  const ahorros = sumarCentavos(p.ahorros.map((x) => x.monto));
  const inversiones = sumarCentavos(p.inversiones.map((x) => x.monto));
  return { ingresos, proyectados, ahorros, inversiones, saldoLibre: ingresos - proyectados - ahorros - inversiones };
};

export const validarPresupuesto = (
  formulario: FormularioPresupuesto,
  anioSeleccionado: number,
):
  | { ok: true; presupuesto: Omit<PresupuestoMensual, "modificado">; saldoLibre: Centavos }
  | { ok: false; errores: ErroresPresupuesto; saldoLibre: Centavos } => {
  const errores: ErroresPresupuesto = {};
  let hayError = false;

  const ingresos = leerPartidas(formulario.ingresos);
  const ahorros = leerPartidas(formulario.ahorros);
  const inversiones = leerPartidas(formulario.inversiones);
  if (ingresos.hayError) { errores.ingresos = ingresos.errores; hayError = true; }
  if (ahorros.hayError) { errores.ahorros = ahorros.errores; hayError = true; }
  if (inversiones.hayError) { errores.inversiones = inversiones.errores; hayError = true; }

  const proyectados: Record<string, Centavos> = {};
  const erroresProyectados: Record<string, string> = {};
  for (const [tipoId, texto] of Object.entries(formulario.proyectados)) {
    if (texto.trim() === "") continue;
    const monto = leerMontoNoNegativo(texto);
    if (!monto.ok) erroresProyectados[tipoId] = monto.error;
    else proyectados[tipoId] = monto.centavos;
  }
  if (Object.keys(erroresProyectados).length > 0) { errores.proyectados = erroresProyectados; hayError = true; }

  const borrador = { ingresos: ingresos.partidas, proyectados, ahorros: ahorros.partidas, inversiones: inversiones.partidas };
  const totales = totalPresupuesto(borrador);

  if (Number(formulario.mes.slice(0, 4)) !== anioSeleccionado || !/^\d{4}-(0[1-9]|1[0-2])$/.test(formulario.mes)) {
    errores.general = errorMesFueraDeAnio(anioSeleccionado);
    hayError = true;
  } else if (!ingresos.partidas.some((p) => p.monto > 0)) {
    errores.general = ERROR_SIN_INGRESOS;
    hayError = true;
  } else if (!hayError && totales.saldoLibre < 0) {
    errores.general = ERROR_SUPERA_INGRESOS;
    hayError = true;
  }

  if (hayError) return { ok: false, errores, saldoLibre: totales.saldoLibre };
  return { ok: true, presupuesto: { id: formulario.mes, ...borrador }, saldoLibre: totales.saldoLibre };
};
