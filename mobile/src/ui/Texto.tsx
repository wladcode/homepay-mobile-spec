import { Text, type TextProps, type TextStyle } from "react-native";

import { fuentesListas } from "./fuentes";
import { colores, escalaMaximaTexto, tipografia, type FamiliaFuente, type NivelTexto } from "./tema";

/** Peso de Inter distinto al del nivel: 500 (cifras de filas, nombres, etiquetas de campo) o 600 (botones). */
export type PesoTexto = "medio" | "fuerte";

type Props = TextProps & {
  nivel?: NivelTexto;
  /** `etiqueta` sin mayúsculas (barra inferior). */
  sinMayusculas?: boolean;
  /** Cifras de filas: Inter 500 con dígitos tabulares, alineadas a la derecha por quien las usa. */
  cifras?: boolean;
  peso?: PesoTexto;
};

const TITULOS: ReadonlySet<NivelTexto> = new Set(["tituloPantalla", "tituloSeccion"]);
const TABULARES: ReadonlySet<NivelTexto> = new Set(["cifraProtagonista", "total"]);
const PESOS: Record<PesoTexto, { familia: FamiliaFuente; peso: "500" | "600" }> = {
  medio: { familia: "Inter-Medium", peso: "500" },
  fuerte: { familia: "Inter-SemiBold", peso: "600" },
};

/** Familia o peso de respaldo: con las fuentes cargadas usa `fontFamily` y nunca `fontWeight` (research R2). */
export const estiloFuente = (familia: FamiliaFuente, pesoRespaldo: string): TextStyle =>
  fuentesListas() ? { fontFamily: familia } : { fontWeight: pesoRespaldo as TextStyle["fontWeight"] };

/** Estilo base de un nivel tipográfico. */
export const estiloNivel = (nivel: NivelTexto, opciones: { cifras?: boolean; peso?: PesoTexto } = {}): TextStyle => {
  const t = tipografia[nivel];
  const peso = opciones.cifras ? PESOS.medio : opciones.peso ? PESOS[opciones.peso] : { familia: t.familia, peso: t.pesoRespaldo };
  return {
    ...estiloFuente(peso.familia, peso.peso),
    fontSize: t.tamano,
    lineHeight: t.interlineado,
    color: nivel === "secundario" || nivel === "etiqueta" ? colores.tintaSecundaria : colores.tinta,
    ...(opciones.cifras || TABULARES.has(nivel) ? { fontVariant: ["tabular-nums"] } : null),
  };
};

/** Único punto donde se usa Text: aplica el nivel tipográfico y el tope de 130 % (FR-012). */
export const Texto = ({ nivel = "cuerpo", sinMayusculas, cifras, peso, style, ...props }: Props) => {
  const mayusculas = tipografia[nivel].mayusculas && !sinMayusculas;
  const titulo = TITULOS.has(nivel);
  return (
    <Text
      maxFontSizeMultiplier={escalaMaximaTexto}
      textBreakStrategy={titulo ? "balanced" : undefined}
      lineBreakStrategyIOS={titulo ? "push-out" : undefined}
      style={[estiloNivel(nivel, { cifras, peso }), mayusculas && { textTransform: "uppercase", letterSpacing: 0.6 }, style]}
      {...props}
    />
  );
};
