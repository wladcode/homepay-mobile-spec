import { StyleSheet } from "react-native";

import { Texto } from "./Texto";
import { colores, espacio } from "./tema";

export const MENSAJE_SIN_DATOS = "No hay datos disponibles para este periodo";

export const SinDatos = ({ texto }: { texto?: string }) => (
  <Texto nivel="normal" style={estilos.sinDatos}>
    {texto ?? MENSAJE_SIN_DATOS}
  </Texto>
);

const estilos = StyleSheet.create({
  sinDatos: { textAlign: "center", padding: espacio.xl, color: colores.textoSecundario },
});
