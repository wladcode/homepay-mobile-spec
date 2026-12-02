import type { Centavos, Datos, Fecha, Gasto, ItemCatalogo, MarcaTiempo, PresupuestoMensual, TipoGasto } from "../datos/modelo";
import { anioDe, mesDe, primerDiaMes, semanaDe, ultimoDiaMes } from "./fechas";
import { normalizarTexto, totalPresupuesto } from "./validaciones";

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

// ---------- Ítems del catálogo (spec 003) ----------

/** Alfabético sin mayúsculas ni tildes; desempate por el nombre original (research R5). */
export const ordenarItems = (items: readonly ItemCatalogo[]): ItemCatalogo[] =>
  [...items].sort((a, b) => normalizarTexto(a.nombre).localeCompare(normalizarTexto(b.nombre), "es") || a.nombre.localeCompare(b.nombre, "es"));

export const itemsDeTipo = (items: readonly ItemCatalogo[], tipoId: string): ItemCatalogo[] =>
  ordenarItems(items.filter((i) => i.tipoId === tipoId));

export type ResultadoBusqueda = { tipo: TipoGasto; item: ItemCatalogo };

/**
 * Buscador combinado (research R7): pares cuyo ítem o categoría contiene el texto, sin mayúsculas ni tildes.
 * Si coincide la categoría entran todos sus ítems. Orden: categoría (orden del catálogo) y luego ítem.
 */
export const buscarItems = (tipos: readonly TipoGasto[], items: readonly ItemCatalogo[], texto: string): ResultadoBusqueda[] => {
  const buscado = normalizarTexto(texto);
  if (buscado === "") return [];
  const resultado: ResultadoBusqueda[] = [];
  for (const tipo of ordenarTipos(tipos)) {
    const coincideTipo = normalizarTexto(tipo.nombre).includes(buscado);
    for (const item of itemsDeTipo(items, tipo.id)) {
      if (coincideTipo || normalizarTexto(item.nombre).includes(buscado)) resultado.push({ tipo, item });
    }
  }
  return resultado;
};

/** Categorías sin ítems cuyo nombre coincide con la búsqueda: el selector muestra "No hay ítems disponibles…" (FR-018). */
export const tiposSinItemsBuscados = (tipos: readonly TipoGasto[], items: readonly ItemCatalogo[], texto: string): TipoGasto[] => {
  const buscado = normalizarTexto(texto);
  if (buscado === "") return [];
  return ordenarTipos(tipos).filter((t) => normalizarTexto(t.nombre).includes(buscado) && itemsDeTipo(items, t.id).length === 0);
};

export const usoItem = (datos: Pick<Datos, "gastos">, itemId: string): number => datos.gastos.filter((g) => g.itemId === itemId).length;

/** Mover ítem (FR-008): el ítem y todos sus gastos pasan a la categoría destino; los presupuestos no cambian. */
export const aplicarMoverItem = (datos: Datos, itemId: string, destinoTipoId: string, ahora: MarcaTiempo): Datos => ({
  ...datos,
  items: datos.items.map((i) => (i.id === itemId ? { ...i, tipoId: destinoTipoId, modificado: ahora } : i)),
  gastos: datos.gastos.map((g) => (g.itemId === itemId ? { ...g, tipoId: destinoTipoId, modificado: ahora } : g)),
});

export const aplicarEliminarItem = (datos: Datos, itemId: string, ahora: MarcaTiempo): Datos => ({
  ...datos,
  items: datos.items.filter((i) => i.id !== itemId),
  eliminados: [...datos.eliminados.filter((e) => !(e.entidad === "item" && e.id === itemId)), { entidad: "item", id: itemId, eliminado: ahora }],
});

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

export type EstadoAvance = "bien" | "atencion" | "superado";
export type Avance = { porcentaje: number; estado: EstadoAvance };

/**
 * Avance del gasto real del mes frente al total proyectado (spec 002, FR-017): porcentaje entero
 * truncado y estado con los mismos umbrales que avisoTipo. Sin proyectado → null. No se guarda.
 */
export const avancePresupuesto = (real: Centavos, proyectado: Centavos | undefined): Avance | null => {
  if (proyectado === undefined || proyectado === 0) return null;
  const estado: EstadoAvance = real > proyectado ? "superado" : real * 100 >= proyectado * 80 ? "atencion" : "bien";
  return { porcentaje: Math.trunc((real * 100) / proyectado), estado };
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

// ---------- Eliminar tipo personalizado (spec 003, FR-011) ----------

/** Quita el tipo y sus ítems y los registra en `eliminados`. Se llama solo tras `validarEliminarTipo` (sin vínculos). */
export const aplicarEliminarTipo = (datos: Datos, tipoId: string, ahora: MarcaTiempo): Datos => {
  const idsItems = new Set(datos.items.filter((i) => i.tipoId === tipoId).map((i) => i.id));
  const yaRegistrado = (e: { entidad: string; id: string }) =>
    (e.entidad === "tipo" && e.id === tipoId) || (e.entidad === "item" && idsItems.has(e.id));
  return {
    ...datos,
    tipos: datos.tipos.filter((t) => t.id !== tipoId),
    items: datos.items.filter((i) => !idsItems.has(i.id)),
    eliminados: [
      ...datos.eliminados.filter((e) => !yaRegistrado(e)),
      { entidad: "tipo", id: tipoId, eliminado: ahora },
      ...[...idsItems].map((id) => ({ entidad: "item" as const, id, eliminado: ahora })),
    ],
  };
};
