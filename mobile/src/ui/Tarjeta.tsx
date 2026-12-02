import type { ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { colores, espacio, medidas, radio } from "./tema";

/** Tarjeta: superficie sobre fondo, borde 1 px, radio 16, sin sombra (FR-014). */
export const Tarjeta = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[estilos.tarjeta, style]}>{children}</View>;

const estilos = StyleSheet.create({
  tarjeta: {
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: radio.tarjeta,
    padding: medidas.rellenoTarjeta,
    gap: espacio[2],
  },
});
