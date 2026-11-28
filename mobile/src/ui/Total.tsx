import { StyleSheet, View } from "react-native";

import { formatearMonto } from "../logica/dinero";
import { Monto } from "./Monto";
import { Texto } from "./Texto";
import { colores, colorMonto, espacio } from "./tema";

type Props = { etiqueta: string; centavos: number; color?: string; detalle?: string };

/** Total destacado: un solo elemento accesible "Etiqueta: $X" (FR-011, FR-019). */
export const Total = ({ etiqueta, centavos, color, detalle }: Props) => (
  <View
    accessible
    accessibilityLabel={`${etiqueta}: ${formatearMonto(centavos)}${detalle ? `. ${detalle}` : ""}`}
    style={estilos.total}
  >
    <View style={estilos.textos}>
      <Texto style={estilos.etiqueta}>{etiqueta}</Texto>
      {detalle ? <Texto nivel="secundario">{detalle}</Texto> : null}
    </View>
    <Monto centavos={centavos} nivel="total" color={color ?? colorMonto(centavos, colores.primario)} />
  </View>
);

const estilos = StyleSheet.create({
  total: {
    flexDirection: "row",
    alignItems: "center",
    gap: espacio.m,
    borderTopWidth: 1.5,
    borderTopColor: colores.primario,
    paddingTop: espacio.s,
    marginTop: espacio.s,
  },
  textos: { flex: 1 },
  etiqueta: { fontWeight: "700", color: colores.primario },
});
