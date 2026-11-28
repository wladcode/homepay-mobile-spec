import { File, Paths } from "expo-file-system";
import * as Print from "expo-print";

import { compartirArchivo } from "../datos/almacen";
import type { Celda, Reporte } from "../logica/reportes";
import { variablesCss } from "../ui/tema";
import { esNumerica, signoCelda, textoCelda } from "./formato";

const escapar = (texto: string): string =>
  texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const CSS = `
@page { size: A4; margin: 16mm 14mm 18mm; }
* { box-sizing: border-box; }
body { font-family: -apple-system, Roboto, "Helvetica Neue", Arial, sans-serif; color: var(--color-texto); font-size: var(--texto-normal); margin: 0; }
.app { text-transform: uppercase; letter-spacing: 0.08em; color: var(--color-primario); font-size: var(--texto-secundario); font-weight: var(--peso-tituloSeccion); }
h1 { font-size: var(--texto-tituloPantalla); font-weight: var(--peso-tituloPantalla); margin: var(--espacio-xs) 0; }
.meta { color: var(--color-textoSecundario); font-size: var(--texto-secundario); margin: 0; }
.separador { border: 0; border-top: 2px solid var(--color-primario); margin: var(--espacio-m) 0 var(--espacio-l); }
table { width: 100%; border-collapse: collapse; }
thead { display: table-header-group; }
th { background: var(--color-primario); color: var(--color-superficie); font-weight: var(--peso-tituloSeccion); text-align: left; padding: var(--espacio-s); font-size: var(--texto-secundario); }
td { padding: var(--espacio-s); border-bottom: 1px solid var(--borde); vertical-align: top; }
tr { break-inside: avoid; page-break-inside: avoid; }
tbody tr:nth-child(even) td { background: var(--fila-alterna); }
.num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
td.negativo, td.sube { color: var(--color-error); }
td.baja { color: var(--color-exito); }
tr.total td { font-weight: 700; color: var(--color-primario); border-top: 1.5px solid var(--color-primario); border-bottom: 0; background: var(--color-superficie); font-size: var(--texto-total); }
tr.total td.negativo, tr.total td.sube { color: var(--color-error); }
tr.total td.baja { color: var(--color-exito); }
.pie { margin-top: var(--espacio-xl); color: var(--color-textoSecundario); font-size: var(--texto-secundario); }
`;

const celdaHtml = (valor: Celda, reporte: Reporte, i: number, etiqueta: "td" | "th" = "td"): string => {
  const formato = reporte.formatos[i] ?? "texto";
  const clases = [esNumerica(formato) ? "num" : "", signoCelda(valor, formato) ?? ""].filter(Boolean).join(" ");
  return `<${etiqueta}${clases ? ` class="${clases}"` : ""}>${escapar(textoCelda(valor, formato))}</${etiqueta}>`;
};

export const htmlReporte = (reporte: Reporte): string => {
  const [titulo = "", ...lineas] = reporte.encabezado;
  const generado = lineas[lineas.length - 1] ?? "";
  const meta = lineas.slice(0, -1).map(escapar).join(" · ");
  const encabezados = reporte.columnas
    .map((c, i) => `<th${esNumerica(reporte.formatos[i] ?? "texto") ? ' class="num"' : ""}>${escapar(c)}</th>`)
    .join("");
  const filas = reporte.filas.map((f) => `<tr>${f.map((v, i) => celdaHtml(v, reporte, i)).join("")}</tr>`).join("");
  const total = reporte.filaTotal ? `<tr class="total">${reporte.filaTotal.map((v, i) => celdaHtml(v, reporte, i)).join("")}</tr>` : "";
  return `<!doctype html><html lang="es-EC"><head><meta charset="utf-8"><style>${variablesCss()}${CSS}</style></head><body>
<div class="app">HomePaymentControl</div>
<h1>${escapar(titulo)}</h1>
<p class="meta">${meta}</p>
<p class="meta">${escapar(generado)}</p>
<hr class="separador">
<table><thead><tr>${encabezados}</tr></thead><tbody>${filas}${total}</tbody></table>
<div class="pie">${escapar(generado)}</div>
</body></html>`;
};

// A4 en puntos (72 ppp).
const ANCHO_A4 = 595;
const ALTO_A4 = 842;

export const exportarPdf = async (reporte: Reporte): Promise<void> => {
  const { uri } = await Print.printToFileAsync({ html: htmlReporte(reporte), width: ANCHO_A4, height: ALTO_A4 });
  const destino = new File(Paths.cache, `${reporte.nombreArchivoBase}.pdf`);
  if (destino.exists) destino.delete();
  await new File(uri).move(destino);
  await compartirArchivo(destino, "application/pdf", "Compartir reporte PDF");
};
