import * as XLSX from "xlsx-js-style";

import { archivoTemporal, compartirArchivo } from "../datos/almacen";
import type { Celda, FormatoColumna, Reporte } from "../logica/reportes";
import { argb, colores, texto } from "../ui/tema";
import { signoCelda, textoCelda } from "./formato";

type Estilo = {
  font?: { name?: string; sz?: number; bold?: boolean; color?: { rgb: string } };
  fill?: { patternType: "solid"; fgColor: { rgb: string } };
  border?: { top?: { style: "thin" | "medium"; color: { rgb: string } }; bottom?: { style: "thin" | "medium"; color: { rgb: string } } };
  alignment?: { horizontal?: "left" | "right"; vertical?: "center" | "top"; wrapText?: boolean };
  numFmt?: string;
};
type CeldaExcel = XLSX.CellObject & { s?: Estilo };

const FUENTE = "Calibri";
const FORMATO_MONEDA = '"$"#,##0.00';
const FORMATO_PORCENTAJE = '0.0"%"';
const MIME_XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

const fuente = (sz: number, extra: Estilo["font"] = {}): Estilo["font"] => ({ name: FUENTE, sz, ...extra });

const esMonto = (f: FormatoColumna) => f === "monto" || f === "diferencia-monto";
const esPorcentaje = (f: FormatoColumna) => f === "porcentaje" || f === "diferencia-porcentaje";

const celdaDato = (valor: Celda, formato: FormatoColumna, esTotal: boolean): CeldaExcel => {
  const signo = signoCelda(valor, formato);
  const color = signo === "baja" ? colores.exito : signo ? colores.error : esTotal ? colores.primario : colores.texto;
  const s: Estilo = {
    font: fuente(texto.normal.tamanoPdf, { bold: esTotal, color: { rgb: argb(color) } }),
    alignment: { vertical: "top", horizontal: formato === "texto" ? "left" : "right" },
    ...(esTotal ? { border: { top: { style: "medium", color: { rgb: argb(colores.primario) } } } } : {}),
  };
  if (valor === null) return { t: "s", v: "—", s };
  if (typeof valor === "string") return { t: "s", v: valor, s };
  if (esMonto(formato)) return { t: "n", v: valor / 100, z: FORMATO_MONEDA, s: { ...s, numFmt: FORMATO_MONEDA } };
  if (esPorcentaje(formato)) return { t: "n", v: valor, z: FORMATO_PORCENTAJE, s: { ...s, numFmt: FORMATO_PORCENTAJE } };
  return { t: "n", v: valor, s };
};

/** Arma la hoja con los mismos valores que antes, ahora con estilos (FR-015). */
export const hojaReporte = (reporte: Reporte): XLSX.WorkSheet => {
  const ancho = reporte.columnas.length;
  const [titulo = "", ...meta] = reporte.encabezado;
  const filas: CeldaExcel[][] = [];

  filas.push([{ t: "s", v: titulo, s: { font: fuente(texto.tituloSeccion.tamanoPdf, { bold: true, color: { rgb: argb(colores.texto) } }) } }]);
  for (const linea of meta) {
    filas.push([{ t: "s", v: linea, s: { font: fuente(texto.secundario.tamanoPdf, { color: { rgb: argb(colores.textoSecundario) } }) } }]);
  }
  filas.push([]);
  const filaEncabezados = filas.length;
  filas.push(
    reporte.columnas.map((c, i) => ({
      t: "s",
      v: c,
      s: {
        font: fuente(texto.normal.tamanoPdf, { bold: true, color: { rgb: argb(colores.superficie) } }),
        fill: { patternType: "solid", fgColor: { rgb: argb(colores.primario) } },
        border: { bottom: { style: "thin", color: { rgb: argb(colores.primario) } } },
        alignment: { horizontal: (reporte.formatos[i] ?? "texto") === "texto" ? "left" : "right", vertical: "center" },
      },
    })),
  );
  for (const fila of reporte.filas) filas.push(fila.map((v, i) => celdaDato(v, reporte.formatos[i] ?? "texto", false)));
  if (reporte.filaTotal) filas.push(reporte.filaTotal.map((v, i) => celdaDato(v, reporte.formatos[i] ?? "texto", true)));

  const hoja = XLSX.utils.aoa_to_sheet([]);
  XLSX.utils.sheet_add_aoa(hoja, filas);
  hoja["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: Math.max(0, ancho - 1) } }];
  const ultimaFilaDatos = filaEncabezados + reporte.filas.length;
  hoja["!autofilter"] = { ref: XLSX.utils.encode_range({ s: { r: filaEncabezados, c: 0 }, e: { r: ultimaFilaDatos, c: ancho - 1 } }) };

  const datosTabla = [reporte.columnas, ...reporte.filas, ...(reporte.filaTotal ? [reporte.filaTotal] : [])];
  hoja["!cols"] = reporte.columnas.map((_, i) => {
    const largo = Math.max(...datosTabla.map((f) => textoCelda(f[i] ?? "", reporte.formatos[i] ?? "texto").length));
    return { wch: Math.max(10, Math.min(50, largo + 2)) };
  });
  return hoja;
};

export const libroReporte = (reporte: Reporte): XLSX.WorkBook => {
  const libro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(libro, hojaReporte(reporte), "Reporte");
  return libro;
};

export const exportarExcel = async (reporte: Reporte): Promise<void> => {
  const base64: string = XLSX.write(libroReporte(reporte), { type: "base64", bookType: "xlsx" });
  const archivo = archivoTemporal(`${reporte.nombreArchivoBase}.xlsx`);
  await archivo.write(base64, { encoding: "base64" });
  await compartirArchivo(archivo, MIME_XLSX, "Compartir reporte Excel");
};
