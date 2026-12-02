import { useRef } from "react";
import { ScrollView, StyleSheet, View, type ScrollViewInstance } from "react-native";

import { conMayuscula, mesId, NOMBRES_MES } from "../logica/fechas";
import { Chip } from "./controles";
import { espacio, medidas } from "./tema";

type Props = {
  anio: number;
  /** "AAAA-MM", o lista en modo múltiple. */
  seleccion: string | readonly string[];
  onCambio: (mes: string) => void;
  deshabilitado?: (mes: string) => boolean;
  /** Nombre accesible del grupo ("Mes", "Desde"…). */
  etiqueta?: string;
};

/**
 * Ene … Dic en una línea desplazable (FR-018). Al abrir centra el mes elegido (o el más reciente de
 * los elegidos). La regla de selección (simple o múltiple) la decide la pantalla en onCambio.
 */
export const TiraMeses = ({ anio, seleccion, onCambio, deshabilitado, etiqueta }: Props) => {
  const vista = useRef<ScrollViewInstance>(null);
  const ancho = useRef(0);
  const posiciones = useRef<Record<string, { x: number; w: number }>>({});
  const centrado = useRef(false);
  const elegidos = typeof seleccion === "string" ? [seleccion] : seleccion;
  const objetivo = [...elegidos].sort().at(-1);

  const centrar = () => {
    if (centrado.current || !objetivo || ancho.current === 0) return;
    const p = posiciones.current[objetivo];
    if (!p) return;
    centrado.current = true;
    vista.current?.scrollTo({ x: Math.max(0, p.x + p.w / 2 - ancho.current / 2), animated: false });
  };

  return (
    <ScrollView
      ref={vista}
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityLabel={etiqueta}
      onLayout={(e) => {
        ancho.current = e.nativeEvent.layout.width;
        centrar();
      }}
      contentContainerStyle={estilos.fila}
    >
      {NOMBRES_MES.map((nombre, i) => {
        const mes = mesId(anio, i + 1);
        return (
          <View
            key={mes}
            onLayout={(e) => {
              posiciones.current[mes] = { x: e.nativeEvent.layout.x, w: e.nativeEvent.layout.width };
              centrar();
            }}
          >
            <Chip titulo={conMayuscula(nombre.slice(0, 3))} activo={elegidos.includes(mes)} deshabilitado={deshabilitado?.(mes)} onPress={() => onCambio(mes)} />
          </View>
        );
      })}
    </ScrollView>
  );
};

const estilos = StyleSheet.create({
  fila: { gap: medidas.entreChips, paddingVertical: espacio[1] },
});
