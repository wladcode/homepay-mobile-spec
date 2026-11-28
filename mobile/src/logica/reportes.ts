import type { Datos, Fecha } from "../datos/modelo";
import { comparativaMeses, filtrarGastos, ordenarTipos, resumenPorTipo, totalizar, type FiltroReposicion } from "./calculos";
import {
  conMayuscula,
  formatearFechaCorta,
  formatearFechaHora,
  mesDe,
  mesId,
  NOMBRES_MES,
  nombreMes,
  primerDiaMes,
  semanaDe,
  ultimoDiaMes,
} from "./fechas";

export type Periodo =
  | { tipo: "dia"; fecha: Fecha }
  | { tipo: "semana"; fecha: Fecha }
  | { tipo: "mes"; mes: string }
  | { tipo: "rango"; desde: string; hasta: string }
  | { tipo: "anio" };

export type FiltroReporte = {
  anio: number;
  periodo: Periodo;
  tipoIds: string[] | "todos";
  reposicion: FiltroReposicion;
};

export type TipoReporte = "resumen" | "comparativa" | "detalle";

export const TITULOS_REPORTE: Record<TipoReporte, string> = {
  resumen: "Resumen por tipo y periodo",
  comparativa: "Comparativa entre meses",
  detalle: "Detalle de registros",
};

export type Celda = string | number | null;
/** Cómo se presenta cada columna; los montos van en centavos. */
export type FormatoColumna = "texto" | "entero" | "monto" | "porcentaje" | "diferencia-monto" | "diferencia-porcentaje";

export type Reporte = {
  tipo: TipoReporte;
  /** Primera línea = título; última = "Generado: …". */
  encabezado: string[];
  columnas: string[];
  formatos: FormatoColumna[];
  filas: Celda[][];
  filaTotal: Celda[] | null;
  vacio: boolean;
  nombreArchivoBase: string;
};

export const rangoDePeriodo = (periodo: Periodo, anio: number): { desde: Fecha; hasta: Fecha } => {
  switch (periodo.tipo) {
    case "dia":
      return { desde: periodo.fecha, hasta: periodo.fecha };
    case "semana":
      return semanaDe(periodo.fecha, anio);
    case "mes":
      return { desde: primerDiaMes(periodo.mes), hasta: ultimoDiaMes(periodo.mes) };
    case "rango": {
      const [a, b] = periodo.desde <= periodo.hasta ? [periodo.desde, periodo.hasta] : [periodo.hasta, periodo.desde];
      return { desde: primerDiaMes(a), hasta: ultimoDiaMes(b) };
    }
    case "anio":
      return { desde: `${anio}-01-01`, hasta: `${anio}-12-31` };
  }
};

export const textoPeriodo = (periodo: Periodo, anio: number): string => {
  switch (periodo.tipo) {
    case "dia":
      return formatearFechaCorta(periodo.fecha);
    case "semana": {
      const { desde, hasta } = semanaDe(periodo.fecha, anio);
      return `Semana del ${formatearFechaCorta(desde)} al ${formatearFechaCorta(hasta)}`;
    }
    case "mes":
      return conMayuscula(nombreMes(periodo.mes));
    case "rango": {
      const { desde, hasta } = rangoDePeriodo(periodo, anio);
      const mDesde = Number(desde.slice(5, 7));
      const mHasta = Number(hasta.slice(5, 7));
      if (mDesde === mHasta) return conMayuscula(nombreMes(mesDe(desde)));
      return `${conMayuscula(NOMBRES_MES[mDesde - 1] ?? "")} a ${NOMBRES_MES[mHasta - 1]} ${anio}`;
    }
    case "anio":
      return `Año ${anio}`;
  }
};

const textoFiltroTipo = (datos: Pick<Datos, "tipos">, tipoIds: string[] | "todos"): string => {
  if (tipoIds === "todos") return "Todos";
  return ordenarTipos(datos.tipos).filter((t) => tipoIds.includes(t.id)).map((t) => t.nombre).join(", ");
};

const TEXTO_REPOSICION: Record<FiltroReposicion, string> = {
  todos: "Todos",
  "solo-gastos": "Solo gastos",
  "solo-reposiciones": "Solo reposiciones",
};

export const encabezado = (tipo: TipoReporte, datos: Pick<Datos, "tipos">, filtro: FiltroReporte, generado: Date): string[] => [
  TITULOS_REPORTE[tipo],
  `Año: ${filtro.anio}`,
  `Periodo: ${textoPeriodo(filtro.periodo, filtro.anio)}`,
  `Tipo: ${textoFiltroTipo(datos, filtro.tipoIds)}`,
  `Reposición: ${TEXTO_REPOSICION[filtro.reposicion]}`,
  `Generado: ${formatearFechaHora(generado)}`,
];

const sufijoPeriodo = (periodo: Periodo, anio: number): string => {
  switch (periodo.tipo) {
    case "dia":
      return periodo.fecha;
    case "semana":
      return `semana-${semanaDe(periodo.fecha, anio).desde}`;
    case "mes":
      return periodo.mes;
    case "rango": {
      const { desde, hasta } = rangoDePeriodo(periodo, anio);
      return mesDe(desde) === mesDe(hasta) ? mesDe(desde) : `${mesDe(desde)}-a-${mesDe(hasta)}`;
    }
    case "anio":
      return String(anio);
  }
};

export const nombreArchivo = (tipo: TipoReporte, periodo: Periodo, anio: number, extension: "pdf" | "xlsx"): string =>
  `HomePaymentControl-${tipo}-${sufijoPeriodo(periodo, anio)}.${extension}`;

const gastosFiltrados = (datos: Pick<Datos, "gastos">, filtro: FiltroReporte) =>
  filtrarGastos(datos.gastos, {
    ...rangoDePeriodo(filtro.periodo, filtro.anio),
    tipoIds: filtro.tipoIds === "todos" ? undefined : filtro.tipoIds,
    reposicion: filtro.reposicion,
  });

const base = (tipo: TipoReporte, datos: Pick<Datos, "tipos">, filtro: FiltroReporte, generado: Date) => ({
  tipo,
  encabezado: encabezado(tipo, datos, filtro, generado),
  nombreArchivoBase: nombreArchivo(tipo, filtro.periodo, filtro.anio, "pdf").replace(/\.pdf$/, ""),
});

export const reporteResumen = (datos: Pick<Datos, "gastos" | "tipos">, filtro: FiltroReporte, generado: Date = new Date()): Reporte => {
  const filas = resumenPorTipo(gastosFiltrados(datos, filtro), datos.tipos);
  const t = totalizar(filas);
  return {
    ...base("resumen", datos, filtro, generado),
    columnas: ["Tipo", "N.º gastos", "Total gastos", "N.º reposiciones", "Monto reposiciones"],
    formatos: ["texto", "entero", "monto", "entero", "monto"],
    filas: filas.map((f) => [f.tipo.nombre, f.numGastos, f.totalGastos, f.numReposiciones, f.montoReposiciones]),
    filaTotal: filas.length ? ["Total", t.numGastos, t.totalGastos, t.numReposiciones, t.montoReposiciones] : null,
    vacio: filas.length === 0,
  };
};

const mesesDelRango = (desde: Fecha, hasta: Fecha): string[] => {
  const anio = Number(desde.slice(0, 4));
  const meses: string[] = [];
  for (let m = Number(desde.slice(5, 7)); m <= Number(hasta.slice(5, 7)); m++) meses.push(mesId(anio, m));
  return meses;
};

export const reporteComparativa = (datos: Pick<Datos, "gastos" | "tipos">, filtro: FiltroReporte, generado: Date = new Date()): Reporte => {
  const rango = rangoDePeriodo(filtro.periodo, filtro.anio);
  const meses = mesesDelRango(rango.desde, rango.hasta);
  const comparativa = comparativaMeses({ tipos: datos.tipos, gastos: gastosFiltrados(datos, filtro) }, meses);
  const conDiferencia = meses.length === 2;
  const columnas = ["Tipo", ...meses.map((m) => conMayuscula(nombreMes(m)))];
  const formatos: FormatoColumna[] = ["texto", ...meses.map((): FormatoColumna => "monto")];
  if (conDiferencia) {
    columnas.push("Diferencia $", "Diferencia %");
    formatos.push("diferencia-monto", "diferencia-porcentaje");
  }
  const conDif = (nombre: string, valores: number[]): Celda[] => {
    const fila: Celda[] = [nombre, ...valores];
    const d = comparativa.diferencia({ valores });
    if (conDiferencia) fila.push(d?.monto ?? 0, d?.porcentaje ?? null);
    return fila;
  };
  return {
    ...base("comparativa", datos, filtro, generado),
    columnas,
    formatos,
    filas: comparativa.filas.map((f) => conDif(f.tipo?.nombre ?? "", f.valores)),
    filaTotal: comparativa.hayDatos ? conDif("Total", comparativa.total) : null,
    vacio: !comparativa.hayDatos,
  };
};

export const reporteDetalle = (datos: Pick<Datos, "gastos" | "tipos">, filtro: FiltroReporte, generado: Date = new Date()): Reporte => {
  const nombres = new Map(datos.tipos.map((t) => [t.id, t.nombre]));
  const gastos = gastosFiltrados(datos, filtro).sort((a, b) => (a.fecha === b.fecha ? a.modificado.localeCompare(b.modificado) : a.fecha.localeCompare(b.fecha)));
  return {
    ...base("detalle", datos, filtro, generado),
    columnas: ["Fecha", "Monto", "Tipo", "Descripción", "Reposición"],
    formatos: ["texto", "monto", "texto", "texto", "texto"],
    filas: gastos.map((g) => [formatearFechaCorta(g.fecha), g.monto, nombres.get(g.tipoId) ?? "", g.descripcion ?? "", g.reposicion ? "Sí" : "No"]),
    filaTotal: null,
    vacio: gastos.length === 0,
  };
};

export const generarReporte = (tipo: TipoReporte, datos: Pick<Datos, "gastos" | "tipos">, filtro: FiltroReporte, generado: Date = new Date()): Reporte => {
  if (tipo === "resumen") return reporteResumen(datos, filtro, generado);
  if (tipo === "comparativa") return reporteComparativa(datos, filtro, generado);
  return reporteDetalle(datos, filtro, generado);
};
