import { formatearMonto } from "../logica/dinero";
import type { Celda, FormatoColumna } from "../logica/reportes";

/** Texto visible de una celda (pantalla y PDF); los montos llegan en centavos. */
export const textoCelda = (valor: Celda, formato: FormatoColumna): string => {
  if (valor === null) return "—";
  if (typeof valor === "string") return valor;
  switch (formato) {
    case "monto":
    case "diferencia-monto":
      return formatearMonto(valor);
    case "porcentaje":
    case "diferencia-porcentaje":
      return `${valor.toFixed(1).replace(".", ",")}%`;
    default:
      return String(valor);
  }
};

export type Signo = "sube" | "baja" | "negativo" | null;

/** Regla de color de FR-010: diferencias de la comparativa (sube/baja) y montos negativos. */
export const signoCelda = (valor: Celda, formato: FormatoColumna): Signo => {
  if (typeof valor !== "number" || valor === 0) return null;
  if (formato === "diferencia-monto" || formato === "diferencia-porcentaje") return valor > 0 ? "sube" : "baja";
  if (formato === "monto" && valor < 0) return "negativo";
  return null;
};

export const esNumerica = (formato: FormatoColumna): boolean => formato !== "texto";
