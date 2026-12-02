import { StyleSheet, type StyleProp, type TextStyle } from "react-native";

import { formatearMonto } from "../logica/dinero";
import { Texto } from "./Texto";
import { colorMonto, type NivelTexto } from "./tema";

type Props = { centavos: number; color?: string; nivel?: NivelTexto; style?: StyleProp<TextStyle> };

/** Monto $1.234,56 con cifras tabulares, alineado a la derecha y nunca acortado; negativos en error (FR-012, FR-021). */
export const Monto = ({ centavos, color, nivel = "cuerpo", style }: Props) => (
  <Texto nivel={nivel} cifras={nivel === "cuerpo" || nivel === "secundario"} style={[estilos.monto, { color: color ?? colorMonto(centavos) }, style]}>
    {formatearMonto(centavos)}
  </Texto>
);

const estilos = StyleSheet.create({
  monto: { textAlign: "right", flexShrink: 0 },
});
