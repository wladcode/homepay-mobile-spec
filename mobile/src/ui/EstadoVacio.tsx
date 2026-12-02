import { StyleSheet, View } from "react-native";

import { Icono, type NombreIcono } from "./Icono";
import { Texto } from "./Texto";
import { colores, espacio, icono as tamanosIcono } from "./tema";

// Textos de la Tabla 5 (spec 002, FR-028).
export const MENSAJE_SIN_DATOS = "No hay datos disponibles para este periodo";
export const MENSAJE_DIA_VACIO = "Aún no registras gastos este día.";
export const MENSAJE_PERIODO_VACIO = "Sin movimientos en este periodo.";
export const MENSAJE_ANIO_VACIO = "Sin movimientos en este año.";

type Props = { texto: string; icono: NombreIcono };

/** Estado vacío: ícono de línea de 48 en tintaTenue y frase propia, centrados; un solo elemento accesible. */
export const EstadoVacio = ({ texto, icono }: Props) => (
  <View style={estilos.vacio} accessible accessibilityLabel={texto}>
    <Icono nombre={icono} tamano={tamanosIcono.vacio} color={colores.tintaTenue} />
    <Texto nivel="secundario" style={estilos.texto}>
      {texto}
    </Texto>
  </View>
);

const estilos = StyleSheet.create({
  vacio: { alignItems: "center", gap: espacio[3], paddingVertical: espacio[6], paddingHorizontal: espacio[4] },
  texto: { textAlign: "center" },
});
