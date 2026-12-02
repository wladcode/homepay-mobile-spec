import type { TipoGasto } from "../datos/modelo";
import type { FiltroReposicion } from "./calculos";
import { conMayuscula, NOMBRES_MES } from "./fechas";
import { textoPeriodo, type Periodo } from "./reportes";

/** Filtros de Día (sin periodo) y de Reportes (con periodo y año). */
export type FiltroResumible = {
  periodo?: Periodo;
  anio?: number;
  tipoIds: readonly string[] | "todos";
  reposicion: FiltroReposicion;
};

const TITULO_PERIODO: Record<Periodo["tipo"], string> = {
  dia: "Día",
  semana: "Semana",
  mes: "Mes",
  rango: "Rango de meses",
  anio: "Año",
};

const TEXTO_REPOSICION: Record<FiltroReposicion, string> = {
  todos: "Gastos y reposiciones",
  "solo-gastos": "Solo gastos",
  "solo-reposiciones": "Solo reposiciones",
};

const partesPeriodo = (periodo: Periodo, anio: number): string[] => {
  switch (periodo.tipo) {
    case "mes":
      return [TITULO_PERIODO.mes, conMayuscula(NOMBRES_MES[Number(periodo.mes.slice(5, 7)) - 1] ?? "")];
    case "anio":
      return [TITULO_PERIODO.anio, String(anio)];
    case "semana":
      return [textoPeriodo(periodo, anio)];
    default:
      return [TITULO_PERIODO[periodo.tipo], textoPeriodo(periodo, anio)];
  }
};

const textoTipos = (tipoIds: readonly string[] | "todos", tipos: readonly TipoGasto[]): string => {
  if (tipoIds === "todos" || tipoIds.length === 0) return "Todos los tipos";
  if (tipoIds.length === 1) {
    const tipo = tipos.find((t) => t.id === tipoIds[0]);
    if (tipo) return tipo.nombre;
  }
  return tipoIds.length === 1 ? "1 tipo" : `${tipoIds.length} tipos`;
};

/**
 * Resumen en una línea de la fila "Filtros" (spec 002, FR-019): periodo (solo Reportes), categoría y
 * reposición separados por " · ". El periodo no cuenta como filtro activo.
 */
export const resumenFiltros = (filtro: FiltroResumible, tipos: readonly TipoGasto[]): { texto: string; hayFiltroActivo: boolean } => {
  const partes = [
    ...(filtro.periodo ? partesPeriodo(filtro.periodo, filtro.anio ?? 0) : []),
    textoTipos(filtro.tipoIds, tipos),
    TEXTO_REPOSICION[filtro.reposicion],
  ];
  const hayFiltroActivo = (filtro.tipoIds !== "todos" && filtro.tipoIds.length > 0) || filtro.reposicion !== "todos";
  return { texto: partes.join(" · "), hayFiltroActivo };
};
