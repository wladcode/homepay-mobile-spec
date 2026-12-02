import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import { useEscalaPresionado } from "./controles";
import { Texto } from "./Texto";
import { colores, espacio, radio, tactil } from "./tema";

type Props<T extends string> = {
  opciones: readonly { valor: T; titulo: string }[];
  valor: T;
  onCambio: (valor: T) => void;
  /** Nombre accesible del grupo ("Periodo", "Tipo de reporte"). */
  etiqueta: string;
};

/**
 * Control segmentado (FR-018): fondo superficieHundida, segmento activo en tinta. Si las opciones no
 * caben con su texto completo, la fila se desplaza horizontalmente; nunca abrevia ni corta.
 */
export const Segmentado = <T extends string>({ opciones, valor, onCambio, etiqueta }: Props<T>) => {
  const escala = useEscalaPresionado();
  const [anchoDisponible, setAnchoDisponible] = useState(0);
  const [anchoContenido, setAnchoContenido] = useState(0);
  const desborda = anchoDisponible > 0 && anchoContenido > anchoDisponible;

  return (
    <View onLayout={(e) => setAnchoDisponible(e.nativeEvent.layout.width)} accessibilityRole="tablist" accessibilityLabel={etiqueta}>
      <ScrollView
        horizontal
        scrollEnabled={desborda}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[estilos.contenido, !desborda && estilos.lleno]}
        style={estilos.fondo}
      >
        <View style={[estilos.fila, !desborda && estilos.lleno]} onLayout={(e) => setAnchoContenido(e.nativeEvent.layout.width)}>
          {opciones.map((o) => {
            const activo = o.valor === valor;
            return (
              <Pressable
                key={o.valor}
                onPress={() => onCambio(o.valor)}
                accessibilityRole="tab"
                accessibilityState={{ selected: activo }}
                hitSlop={{ top: espacio[1], bottom: espacio[1] }}
                style={({ pressed }) => [estilos.segmento, !desborda && estilos.repartido, activo && estilos.activo, escala(pressed)]}
              >
                <Texto peso={activo ? "fuerte" : "medio"} numberOfLines={1} style={{ color: activo ? colores.fondo : colores.tinta }}>
                  {o.titulo}
                </Texto>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};

const estilos = StyleSheet.create({
  fondo: { backgroundColor: colores.superficieHundida, borderRadius: radio.control, flexGrow: 0 },
  contenido: { padding: espacio[1] },
  lleno: { flexGrow: 1 },
  fila: { flexDirection: "row", gap: espacio[1] },
  segmento: {
    minHeight: tactil - espacio[2],
    paddingHorizontal: espacio[4],
    borderRadius: radio.control - espacio[1],
    alignItems: "center",
    justifyContent: "center",
  },
  repartido: { flexGrow: 1 },
  activo: { backgroundColor: colores.tinta },
});
