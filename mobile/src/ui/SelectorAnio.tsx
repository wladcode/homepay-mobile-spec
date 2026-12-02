import { StyleSheet, View } from "react-native";

import { useDatos } from "../datos/contexto";
import { anioActual } from "../logica/fechas";
import { BotonIcono } from "./controles";
import { Texto } from "./Texto";
import { medidas } from "./tema";

const ANIO_MINIMO = 2000;

/** "‹ 2026 ›" a la derecha de la cabecera (FR-016); no permite años futuros (FR-002 de 001). */
export const SelectorAnio = () => {
  const { anioSeleccionado, cambiarAnio } = useDatos();
  return (
    <View style={estilos.selector}>
      <BotonIcono icono="anterior" etiqueta="Año anterior" deshabilitado={anioSeleccionado <= ANIO_MINIMO} onPress={() => cambiarAnio(anioSeleccionado - 1)} />
      <Texto nivel="tituloSeccion" style={estilos.anio} accessibilityLabel={`Año seleccionado ${anioSeleccionado}`}>
        {anioSeleccionado}
      </Texto>
      <BotonIcono icono="siguiente" etiqueta="Año siguiente" deshabilitado={anioSeleccionado >= anioActual()} onPress={() => cambiarAnio(anioSeleccionado + 1)} />
    </View>
  );
};

const estilos = StyleSheet.create({
  selector: { flexDirection: "row", alignItems: "center", marginRight: medidas.margenPantalla - 12 },
  anio: { fontVariant: ["tabular-nums"] },
});
