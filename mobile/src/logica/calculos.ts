import type { Centavos, Datos, Fecha, Gasto, MarcaTiempo, PresupuestoMensual, TipoGasto } from "../datos/modelo";
import { anioDe, mesDe, primerDiaMes, semanaDe, ultimoDiaMes } from "./fechas";
import { totalPresupuesto } from "./validaciones";

// ---------- Filtros y resúmenes ----------

export type FiltroReposicion = "todos" | "solo-gastos" | "solo-reposiciones";

export type FiltroGastos = {
  desde: Fecha;
  hasta: Fecha;
  tipoIds?: readonly string[];
  reposicion: FiltroReposicion;
};

export const filtrarGastos = (gastos: readonly Gasto[], filtro: FiltroGastos): Gasto[] =>
  gastos.filter((g) => {
    if (g.fecha < filtro.desde || g.fecha > filtro.hasta) return false;
    if (filtro.tipoIds && !filtro.tipoIds.includes(g.tipoId)) return false;
    if (filtro.reposicion === "solo-gastos" && g.reposicion) return false;
    if (filtro.reposicion === "solo-reposiciones" && !g.reposicion) return false;
    return true;
  });

export const ordenarTipos = (tipos: readonly TipoGasto[]): TipoGasto[] =>
  [...tipos].sort((a, b) => a.orden - b.orden);

export type FilaResumen = {
  tipo: TipoGasto;
  totalGastos: Centavos;
  numGastos: number;
  numReposiciones: number;
  montoReposiciones: Centavos;
};

/** Total por tipo; las reposiciones nunca suman al total (FR-013). Solo tipos con registros. */
export const resumenPorTipo = (gastos: readonly Gasto[], tipos: readonly TipoGasto[]): FilaResumen[] => {
  const filas = new Map<string, FilaResumen>();
  for (const tipo of ordenarTipos(tipos)) {
    filas.set(tipo.id, { tipo, totalGastos: 0, numGastos: 0, numReposiciones: 0, montoReposiciones: 0 });
  }
  for (const g of gastos) {
    const fila = filas.get(g.tipoId);
    if (!fila) continue;
    if (g.reposicion) {
      fila.numReposiciones += 1;
      fila.montoReposiciones += g.monto;
    } else {
      fila.numGastos += 1;
      fila.totalGastos += g.monto;
    }
  }
  return [...filas.values()].filter((f) => f.numGastos > 0 || f.numReposiciones > 0);
};

export type TotalesResumen = {
  totalGastos: Centavos;
  numGastos: number;
  numReposiciones: number;
  montoReposiciones: Centavos;
};

export const totalizar = (filas: readonly FilaResumen[]): TotalesResumen =>
  filas.reduce(
    (t, f) => ({
      totalGastos: t.totalGastos + f.totalGastos,
      numGastos: t.numGastos + f.numGastos,
      numReposiciones: t.numReposiciones + f.numReposiciones,
      montoReposiciones: t.montoReposiciones + f.montoReposiciones,
    }),
    { totalGastos: 0, numGastos: 0, numReposiciones: 0, montoReposiciones: 0 },
  );

export const resumenDia = (gastos: readonly Gasto[], tipos: readonly TipoGasto[], fecha: Fecha) => {
  const delDia = filtrarGastos(gastos, { desde: fecha, hasta: fecha, reposicion: "todos" });
  const filas = resumenPorTipo(delDia, tipos);
  return { filas, totales: totalizar(filas) };
};

export const hayDatos = (gastos: readonly Gasto[]): boolean => gastos.length > 0;

// ---------- Periodos ----------

export type TipoPeriodoSimple = "dia" | "semana" | "mes";

export const rangoPeriodo = (tipo: TipoPeriodoSimple, fecha: Fecha, anio: number): { desde: Fecha; hasta: Fecha } => {
  if (tipo === "dia") return { desde: fecha, hasta: fecha };
  if (tipo === "semana") return semanaDe(fecha, anio);
  const mes = mesDe(fecha);
  return { desde: primerDiaMes(mes), hasta: ultimoDiaMes(mes) };
};

const gastosDelMes = (gastos: readonly Gasto[], mes: string): Gasto[] =>
  filtrarGastos(gastos, { desde: primerDiaMes(mes), hasta: ultimoDiaMes(mes), reposicion: "solo-gastos" });

const totalPorTipo = (gastos: readonly Gasto[]): Map<string, Centavos> => {
  const totales = new Map<string, Centavos>();
  for (const g of gastos) {
    if (g.reposicion) continue;
    totales.set(g.tipoId, (totales.get(g.tipoId) ?? 0) + g.monto);
  }
  return totales;
};

// ---------- Comparativas ----------

export type FilaComparativa = { tipo: TipoGasto | null; valores: Centavos[] };
export type Comparativa = {
  columnas: string[];
  filas: FilaComparativa[];
  total: Centavos[];
  /** Solo con exactamente dos columnas: último − primero. */
  diferencia: (fila: { valores: readonly Centavos[] }) => { monto: Centavos; porcentaje: number | null } | null;
  hayDatos: boolean;
};

const diferenciaEntre = (valores: readonly Centavos[]) => {
  if (valores.length !== 2) return null;
  const primero = valores[0] ?? 0;
  const ultimo = valores[1] ?? 0;
  return { monto: ultimo - primero, porcentaje: primero === 0 ? null : ((ultimo - primero) / primero) * 100 };
};

const armarComparativa = (columnas: string[], porColumna: Map<string, Centavos>[], tipos: readonly TipoGasto[]): Comparativa => {
  const filas: FilaComparativa[] = ordenarTipos(tipos)
    .map((tipo) => ({ tipo, valores: porColumna.map((m) => m.get(tipo.id) ?? 0) }))
    .filter((f) => f.valores.some((v) => v !== 0));
  const total = porColumna.map((_, i) => filas.reduce((s, f) => s + (f.valores[i] ?? 0), 0));
  return { columnas, filas, total, diferencia: (f) => diferenciaEntre(f.valores), hayDatos: filas.length > 0 };
};

export const comparativaMeses = (datos: Pick<Datos, "gastos" | "tipos">, meses: readonly string[]): Comparativa => {
  const ordenados = [...meses].sort();
  return armarComparativa(
    ordenados,
    ordenados.map((mes) => totalPorTipo(gastosDelMes(datos.gastos, mes))),
    datos.tipos,
  );
};

/** Año seleccionado frente a años anteriores con gastos (FR-023). Columnas de más antiguo a más reciente. */
export const comparativaAnual = (datos: Pick<Datos, "gastos" | "tipos">, anio: number): Comparativa => {
  const anteriores = new Set<number>();
  for (const g of datos.gastos) {
    const a = anioDe(g.fecha);
    if (a < anio && !g.reposicion) anteriores.add(a);
  }
  const anios = [...anteriores].sort((a, b) => a - b).concat(anio);
  return armarComparativa(
    anios.map(String),
    anios.map((a) => totalPorTipo(filtrarGastos(datos.gastos, { desde: `${a}-01-01`, hasta: `${a}-12-31`, reposicion: "solo-gastos" }))),
    datos.tipos,
  );
};

// ---------- Presupuesto vs. real y avisos ----------

export type Aviso = "ochenta" | "superado" | "superado-sin-proyectado" | null;

export const avisoTipo = (proyectado: Centavos | undefined, real: Centavos): Aviso => {
  if (proyectado === undefined || proyectado === 0) return real > 0 ? "superado-sin-proyectado" : null;
  if (real > proyectado) return "superado";
  if (real * 100 >= proyectado * 80) return "ochenta";
  return null;
};

export const textoAviso = (aviso: Exclude<Aviso, null>, nombreTipo: string): string => {
  if (aviso === "ochenta") return `80% alcanzado en ${nombreTipo}`;
  if (aviso === "superado") return `Presupuesto superado en ${nombreTipo}`;
  return `Presupuesto superado en ${nombreTipo} — sin proyectado`;
};

export type FilaProyectado = {
  tipo: TipoGasto;
  proyectado: Centavos | undefined;
  real: Centavos;
  diferencia: Centavos;
  aviso: Aviso;
};

export type ProyectadoVsReal = {
  sinPresupuesto: boolean;
  presupuesto: PresupuestoMensual | undefined;
  filas: FilaProyectado[];
  totales: { proyectado: Centavos; real: Centavos; diferencia: Centavos };
  saldoLibre: Centavos | null;
};

export const proyectadoVsReal = (datos: Pick<Datos, "gastos" | "tipos" | "presupuestos">, mes: string): ProyectadoVsReal => {
  const presupuesto = datos.presupuestos.find((p) => p.id === mes);
  const reales = totalPorTipo(gastosDelMes(datos.gastos, mes));
  const filas: FilaProyectado[] = [];
  for (const tipo of ordenarTipos(datos.tipos)) {
    const real = reales.get(tipo.id) ?? 0;
    const proyectado = presupuesto ? presupuesto.proyectados[tipo.id] : undefined;
    const tieneProyectado = proyectado !== undefined && proyectado > 0;
    if (!tieneProyectado && real === 0) continue;
    filas.push({
      tipo,
      proyectado,
      real,
      diferencia: (proyectado ?? 0) - real,
      aviso: presupuesto ? avisoTipo(proyectado, real) : null,
    });
  }
  const proyectadoTotal = filas.reduce((s, f) => s + (f.proyectado ?? 0), 0);
  const realTotal = filas.reduce((s, f) => s + f.real, 0);
  return {
    sinPresupuesto: !presupuesto,
    presupuesto,
    filas,
    totales: { proyectado: proyectadoTotal, real: realTotal, diferencia: proyectadoTotal - realTotal },
    saldoLibre: presupuesto ? totalPresupuesto(presupuesto).saldoLibre : null,
  };
};

export const avisosDelMes = (datos: Pick<Datos, "gastos" | "tipos" | "presupuestos">, mes: string): FilaProyectado[] =>
  proyectadoVsReal(datos, mes).filas.filter((f) => f.aviso !== null);

// ---------- Eliminar tipo personalizado (FR-009) ----------

export const impactoEliminarTipo = (datos: Pick<Datos, "gastos" | "presupuestos">, tipoId: string) => {
  const numGastos = datos.gastos.filter((g) => g.tipoId === tipoId).length;
  const numMeses = datos.presupuestos.filter((p) => p.proyectados[tipoId] !== undefined).length;
  const gastosTxt = numGastos === 1 ? "1 gasto" : `${numGastos} gastos`;
  const mesesTxt = numMeses === 1 ? "1 mes de presupuesto" : `${numMeses} meses de presupuesto`;
  const afectados = numGastos + numMeses === 1 ? "afectado" : "afectados";
  return { numGastos, numMeses, texto: `${gastosTxt} y ${mesesTxt} ${afectados}` };
};

export type OpcionEliminarTipo = { modo: "reasignar"; destinoId: string } | { modo: "eliminar" };

export const aplicarEliminarTipo = (datos: Datos, tipoId: string, opcion: OpcionEliminarTipo, ahora: MarcaTiempo): Datos => {
  const eliminados = datos.eliminados.filter((e) => !(e.entidad === "tipo" && e.id === tipoId));
  eliminados.push({ entidad: "tipo", id: tipoId, eliminado: ahora });

  const presupuestos = datos.presupuestos.map((p) => {
    const monto = p.proyectados[tipoId];
    if (monto === undefined) return p;
    const proyectados = { ...p.proyectados };
    delete proyectados[tipoId];
    if (opcion.modo === "reasignar") proyectados[opcion.destinoId] = (proyectados[opcion.destinoId] ?? 0) + monto;
    return { ...p, proyectados, modificado: ahora };
  });

  let gastos: Gasto[];
  if (opcion.modo === "reasignar") {
    gastos = datos.gastos.map((g) => (g.tipoId === tipoId ? { ...g, tipoId: opcion.destinoId, modificado: ahora } : g));
  } else {
    gastos = [];
    for (const g of datos.gastos) {
      if (g.tipoId === tipoId) eliminados.push({ entidad: "gasto", id: g.id, eliminado: ahora });
      else gastos.push(g);
    }
  }

  return { ...datos, tipos: datos.tipos.filter((t) => t.id !== tipoId), gastos, presupuestos, eliminados };
};
