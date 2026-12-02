// Genera src/exportar/fuentesPdf.ts: Fraunces 600, Inter 400 e Inter 600 en base64, recortadas al
// subconjunto latino, para que el PDF se vea igual sin conexión (spec 002, research R4).
//
// Uso (desde mobile/), solo cuando cambian las fuentes de assets/fonts/:
//   pip install fonttools          # herramienta local del desarrollador; no entra al proyecto
//   node scripts/fuentes-pdf.mjs
//
// Usa `pyftsubset`; si no está en el PATH, `python -m fontTools.subset` (o $PYTHON).

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const UNICODES = "U+0020-007E,U+00A0-00FF,U+2013,U+2014,U+2018,U+2019,U+201C,U+201D,U+2022,U+2026,U+2039,U+203A";

const FUENTES = [
  { archivo: "Fraunces_72pt-SemiBold.ttf", familia: "Fraunces", peso: 600 },
  { archivo: "Inter_18pt-Regular.ttf", familia: "Inter", peso: 400 },
  { archivo: "Inter_18pt-SemiBold.ttf", familia: "Inter", peso: 600 },
];

const recortar = (origen, destino) => {
  const args = [origen, `--unicodes=${UNICODES}`, "--layout-features=kern,liga,tnum,lnum", `--output-file=${destino}`];
  try {
    execFileSync("pyftsubset", args, { stdio: "pipe" });
  } catch {
    execFileSync(process.env.PYTHON ?? "python", ["-m", "fontTools.subset", ...args], { stdio: "pipe" });
  }
};

const temporal = mkdtempSync(join(tmpdir(), "fuentes-pdf-"));
try {
  const reglas = FUENTES.map(({ archivo, familia, peso }) => {
    const destino = join(temporal, archivo);
    recortar(join(raiz, "assets", "fonts", archivo), destino);
    const base64 = readFileSync(destino).toString("base64");
    return `@font-face{font-family:"${familia}";font-weight:${peso};font-style:normal;src:url(data:font/ttf;base64,${base64}) format("truetype");}`;
  });
  const salida = `// Generado por scripts/fuentes-pdf.mjs; no editar.
// Fraunces 600, Inter 400 e Inter 600 (SIL OFL 1.1), subconjunto latino, para el PDF (spec 002, R4).

export const FUENTES_PDF_CSS: string =
${reglas.map((r) => `  ${JSON.stringify(r)}`).join(" +\n")};
`;
  writeFileSync(join(raiz, "src", "exportar", "fuentesPdf.ts"), salida);
  console.log(`fuentesPdf.ts generado (${Math.round(salida.length / 1024)} KB)`);
} finally {
  rmSync(temporal, { recursive: true, force: true });
}
