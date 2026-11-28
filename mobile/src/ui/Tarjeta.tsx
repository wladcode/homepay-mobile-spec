import type { ReactNode } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";

import { borde, colores, espacio, radio } from "./tema";

export const Tarjeta = ({ children, style }: { children: ReactNode; style?: ViewStyle }) => (
  <View style={[estilos.tarjeta, style]}>{children}</View>
);

const estilos = StyleSheet.create({
  tarjeta: {
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: borde,
    borderRadius: radio.m,
    padding: espacio.l,
    gap: espacio.s,
  },
});
