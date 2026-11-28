import { StyleSheet, View } from "react-native";

import { useDatos } from "../datos/contexto";
import { anioActual } from "../logica/fechas";
import { BotonIcono } from "./controles";
import { Texto } from "./Texto";
import { colores } from "./tema";

const ANIO_MINIMO = 2000;

/** ◀ año ▶ visible en todas las pestañas (FR-001); no permite años futuros (FR-002). */
export const SelectorAnio = () => {
  const { anioSeleccionado, cambiarAnio } = useDatos();
  return (
    <View style={estilos.selector}>
      <BotonIcono icono="◀" etiqueta="Año anterior" deshabilitado={anioSeleccionado <= ANIO_MINIMO} onPress={() => cambiarAnio(anioSeleccionado - 1)} />
      <Texto style={estilos.anio} accessibilityLabel={`Año seleccionado ${anioSeleccionado}`}>
        {anioSeleccionado}
      </Texto>
      <BotonIcono icono="▶" etiqueta="Año siguiente" deshabilitado={anioSeleccionado >= anioActual()} onPress={() => cambiarAnio(anioSeleccionado + 1)} />
    </View>
  );
};

const estilos = StyleSheet.create({
  selector: { flexDirection: "row", alignItems: "center" },
  anio: { fontWeight: "700", color: colores.primario, fontVariant: ["tabular-nums"] },
});
