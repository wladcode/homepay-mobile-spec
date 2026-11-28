import { StyleSheet, type TextStyle } from "react-native";

import { formatearMonto } from "../logica/dinero";
import { Texto } from "./Texto";
import { colorMonto, type NivelTexto } from "./tema";

type Props = { centavos: number; color?: string; nivel?: NivelTexto; negrita?: boolean; style?: TextStyle };

/** Monto con formato $1.234,56, alineado a la derecha y nunca acortado; negativos en color de error. */
export const Monto = ({ centavos, color, nivel = "normal", negrita, style }: Props) => (
  <Texto nivel={nivel} style={[estilos.monto, { color: color ?? colorMonto(centavos) }, negrita && estilos.negrita, style]}>
    {formatearMonto(centavos)}
  </Texto>
);

const estilos = StyleSheet.create({
  monto: { fontVariant: ["tabular-nums"], textAlign: "right", flexShrink: 0 },
  negrita: { fontWeight: "600" },
});
