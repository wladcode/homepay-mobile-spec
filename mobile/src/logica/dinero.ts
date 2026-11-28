import type { Centavos } from "../datos/modelo";

export const ERROR_MONTO_INVALIDO = "Ingresa un monto válido";
export const ERROR_MAX_DECIMALES = "El monto debe tener como máximo dos decimales";

export type ResultadoMonto = { ok: true; centavos: Centavos } | { ok: false; error: string };

/**
 * Lee un monto escrito por el usuario. Acepta coma o punto decimal y punto de miles
 * ("1.234,56"). Nunca redondea: más de dos decimales es un error (FR-011).
 * Trabaja solo con enteros para no arrastrar errores de coma flotante.
 */
export const leerMonto = (texto: string): ResultadoMonto => {
  let limpio = texto.trim().replace(/\s/g, "").replace(/^\$/, "");
  let negativo = false;
  if (limpio.startsWith("-")) {
    negativo = true;
    limpio = limpio.slice(1).replace(/^\$/, "");
  }
  if (limpio === "" || !/^[\d.,]+$/.test(limpio)) return { ok: false, error: ERROR_MONTO_INVALIDO };

  const separadorDecimal = buscarSeparadorDecimal(limpio);
  const [parteEntera, parteDecimal = ""] =
    separadorDecimal === null
      ? [limpio.replace(/[.,]/g, "")]
      : [
          limpio.slice(0, limpio.lastIndexOf(separadorDecimal)).replace(/[.,]/g, ""),
          limpio.slice(limpio.lastIndexOf(separadorDecimal) + 1),
        ];

  if (!/^\d*$/.test(parteDecimal) || (parteEntera === "" && parteDecimal === "")) {
    return { ok: false, error: ERROR_MONTO_INVALIDO };
  }
  if (parteDecimal.length > 2) return { ok: false, error: ERROR_MAX_DECIMALES };

  const entero = parteEntera === "" ? 0 : Number(parteEntera);
  const decimales = Number(parteDecimal.padEnd(2, "0"));
  if (!Number.isSafeInteger(entero * 100 + decimales)) return { ok: false, error: ERROR_MONTO_INVALIDO };
  const centavos = entero * 100 + decimales;
  return { ok: true, centavos: negativo ? -centavos : centavos };
};

/**
 * Decide qué carácter es el separador decimal:
 * - con coma y punto, el último que aparece;
 * - solo comas: la última, si no es un patrón de miles ("1,234,567");
 * - solo puntos: un único punto es decimal ("25.50"); varios puntos son de miles.
 */
const buscarSeparadorDecimal = (texto: string): "," | "." | null => {
  const ultimaComa = texto.lastIndexOf(",");
  const ultimoPunto = texto.lastIndexOf(".");
  if (ultimaComa >= 0 && ultimoPunto >= 0) return ultimaComa > ultimoPunto ? "," : ".";
  if (ultimaComa >= 0) return texto.split(",").length === 2 ? "," : null;
  if (ultimoPunto >= 0) return texto.split(".").length === 2 ? "." : null;
  return null;
};

const agruparMiles = (entero: number): string =>
  String(entero).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

/** $1.234,56 — formateador propio, igual en todos los teléfonos (no usa Intl). */
export const formatearMonto = (centavos: Centavos): string => {
  const signo = centavos < 0 ? "-" : "";
  const absoluto = Math.abs(Math.trunc(centavos));
  const entero = Math.floor(absoluto / 100);
  const decimales = String(absoluto % 100).padStart(2, "0");
  return `${signo}$${agruparMiles(entero)},${decimales}`;
};

/** Texto para precargar un campo: 2550 → "25,50". */
export const centavosATexto = (centavos: Centavos): string => {
  const signo = centavos < 0 ? "-" : "";
  const absoluto = Math.abs(Math.trunc(centavos));
  return `${signo}${Math.floor(absoluto / 100)},${String(absoluto % 100).padStart(2, "0")}`;
};

export const sumarCentavos = (montos: readonly Centavos[]): Centavos =>
  montos.reduce((total, monto) => total + monto, 0);
