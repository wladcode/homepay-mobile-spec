import { StyleSheet, View } from "react-native";

import { formatearMonto } from "../logica/dinero";
import { Monto } from "./Monto";
import { Texto } from "./Texto";
import { colores, colorMonto, espacio } from "./tema";

type Props = { etiqueta: string; centavos: number; color?: string; detalle?: string };

/** Total: rótulo en `etiqueta`, monto en `total` (Fraunces), línea superior `borde`; un solo elemento accesible (FR-020, FR-045). */
export const Total = ({ etiqueta, centavos, color, detalle }: Props) => (
  <View accessible accessibilityLabel={`${etiqueta}: ${formatearMonto(centavos)}${detalle ? `. ${detalle}` : ""}`} style={estilos.total}>
    <View style={estilos.textos}>
      <Texto nivel="etiqueta">{etiqueta}</Texto>
      {detalle ? <Texto nivel="secundario">{detalle}</Texto> : null}
    </View>
    <Monto centavos={centavos} nivel="total" color={color ?? colorMonto(centavos)} />
  </View>
);

const estilos = StyleSheet.create({
  total: {
    flexDirection: "row",
    alignItems: "center",
    gap: espacio[3],
    borderTopWidth: 1,
    borderTopColor: colores.borde,
    paddingTop: espacio[3],
    marginTop: espacio[2],
  },
  textos: { flex: 1, gap: espacio[1] },
});
