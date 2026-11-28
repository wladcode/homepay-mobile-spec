import { StyleSheet, Text, type TextProps } from "react-native";

import { colores, escalaMaximaTexto, texto, type NivelTexto } from "./tema";

type Props = TextProps & { nivel?: NivelTexto };

/** Único punto donde se usa Text: aplica el nivel tipográfico y el tope de 130% (FR-007). */
export const Texto = ({ nivel = "normal", style, ...props }: Props) => (
  <Text maxFontSizeMultiplier={escalaMaximaTexto} style={[estilos[nivel], style]} {...props} />
);

const estilos = StyleSheet.create({
  tituloPantalla: { fontSize: texto.tituloPantalla.tamano, fontWeight: texto.tituloPantalla.peso, color: colores.texto },
  tituloSeccion: { fontSize: texto.tituloSeccion.tamano, fontWeight: texto.tituloSeccion.peso, color: colores.primario },
  total: { fontSize: texto.total.tamano, fontWeight: texto.total.peso, color: colores.primario, fontVariant: ["tabular-nums"] },
  normal: { fontSize: texto.normal.tamano, fontWeight: texto.normal.peso, color: colores.texto },
  secundario: { fontSize: texto.secundario.tamano, fontWeight: texto.secundario.peso, color: colores.textoSecundario },
});
