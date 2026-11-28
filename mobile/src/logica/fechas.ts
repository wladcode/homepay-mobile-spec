import type { Fecha, MarcaTiempo } from "../datos/modelo";

export const NOMBRES_MES: readonly string[] = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

const NOMBRES_DIA: readonly string[] = [
  "domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado",
];

const dosDigitos = (n: number): string => String(n).padStart(2, "0");

const aFecha = (d: Date): Fecha =>
  `${d.getFullYear()}-${dosDigitos(d.getMonth() + 1)}-${dosDigitos(d.getDate())}`;

/** Convierte AAAA-MM-DD a Date local a mediodía (evita saltos por horario de verano). */
const aDate = (fecha: Fecha): Date => {
  const [a, m, d] = fecha.split("-").map(Number);
  return new Date(a ?? 0, (m ?? 1) - 1, d ?? 1, 12);
};

export const hoy = (ahora: Date = new Date()): Fecha => aFecha(ahora);

export const ahoraISO = (): MarcaTiempo => new Date().toISOString();

export const anioActual = (ahora: Date = new Date()): number => ahora.getFullYear();

export const esFechaValida = (fecha: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  return aFecha(aDate(fecha)) === fecha;
};

export const esFutura = (fecha: Fecha, referencia: Fecha = hoy()): boolean => fecha > referencia;

export const anioDe = (fecha: Fecha): number => Number(fecha.slice(0, 4));

/** AAAA-MM */
export const mesDe = (fecha: Fecha): string => fecha.slice(0, 7);

export const mesId = (anio: number, mes1a12: number): string => `${anio}-${dosDigitos(mes1a12)}`;

export const sumarDias = (fecha: Fecha, dias: number): Fecha => {
  const d = aDate(fecha);
  d.setDate(d.getDate() + dias);
  return aFecha(d);
};

export const diasDelMes = (mes: string): number => {
  const [a, m] = mes.split("-").map(Number);
  return new Date(a ?? 0, m ?? 1, 0).getDate();
};

export const primerDiaMes = (mes: string): Fecha => `${mes}-01`;
export const ultimoDiaMes = (mes: string): Fecha => `${mes}-${dosDigitos(diasDelMes(mes))}`;

/** Semana lunes–domingo que contiene la fecha, recortada a los días del año indicado. */
export const semanaDe = (fecha: Fecha, anio: number = anioDe(fecha)): { desde: Fecha; hasta: Fecha } => {
  const diaSemana = aDate(fecha).getDay();
  const desdeLunes = diaSemana === 0 ? 6 : diaSemana - 1;
  let desde = sumarDias(fecha, -desdeLunes);
  let hasta = sumarDias(desde, 6);
  if (desde < `${anio}-01-01`) desde = `${anio}-01-01`;
  if (hasta > `${anio}-12-31`) hasta = `${anio}-12-31`;
  return { desde, hasta };
};

/** "05/03/2026" */
export const formatearFechaCorta = (fecha: Fecha): string => {
  const [a, m, d] = fecha.split("-");
  return `${d}/${m}/${a}`;
};

/** "miércoles 18 de noviembre de 2026" */
export const formatearFechaLarga = (fecha: Fecha): string => {
  const d = aDate(fecha);
  return `${NOMBRES_DIA[d.getDay()]} ${d.getDate()} de ${NOMBRES_MES[d.getMonth()]} de ${d.getFullYear()}`;
};

/** "marzo 2026" */
export const nombreMes = (mes: string): string => {
  const [a, m] = mes.split("-").map(Number);
  return `${NOMBRES_MES[(m ?? 1) - 1]} ${a}`;
};

export const conMayuscula = (texto: string): string =>
  texto.length === 0 ? texto : texto[0]!.toLocaleUpperCase("es") + texto.slice(1);

/** "27/11/2026 14:03" */
export const formatearFechaHora = (ahora: Date): string =>
  `${dosDigitos(ahora.getDate())}/${dosDigitos(ahora.getMonth() + 1)}/${ahora.getFullYear()} ${dosDigitos(ahora.getHours())}:${dosDigitos(ahora.getMinutes())}`;
