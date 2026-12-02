import { StyleSheet, View } from "react-native";

import type { Avance } from "../logica/calculos";
import { Texto } from "./Texto";
import { colorAvance, colores, espacio, medidas, radio } from "./tema";

type Props = { avance: Avance | null; nombreMes: string };

/** Barra fina de avance del presupuesto del mes y "NN % del presupuesto de <mes>" (FR-017). Solo en Presupuesto. */
export const BarraAvance = ({ avance, nombreMes }: Props) => {
  if (!avance) return null;
  const texto = `${avance.porcentaje} % del presupuesto de ${nombreMes}`;
  return (
    <View style={estilos.contenedor} accessible accessibilityLabel={texto}>
      <View style={estilos.pista}>
        <View style={[estilos.relleno, { width: `${Math.min(avance.porcentaje, 100)}%`, backgroundColor: colorAvance(avance.estado) }]} />
      </View>
      <Texto nivel="secundario">{texto}</Texto>
    </View>
  );
};

const estilos = StyleSheet.create({
  contenedor: { gap: espacio[2] },
  pista: { height: medidas.altoBarraAvance, borderRadius: radio.completo, backgroundColor: colores.superficieHundida, overflow: "hidden" },
  relleno: { height: "100%", borderRadius: radio.completo },
});
