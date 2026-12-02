import { useState, type ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeOut, ReduceMotion } from "react-native-reanimated";

import { useEscalaPresionado } from "./controles";
import { Icono } from "./Icono";
import { Texto } from "./Texto";
import { colores, espacio, medidas, movimiento, radio } from "./tema";

type Props = { resumen: string; hayFiltroActivo: boolean; children: ReactNode };

const entrada = FadeIn.duration(movimiento.normal).reduceMotion(ReduceMotion.System);
const salida = FadeOut.duration(movimiento.normal).reduceMotion(ReduceMotion.System);

/**
 * Fila "Filtros" plegada al abrir la pantalla, con el resumen en una línea y un marcador cuando
 * algún filtro no está en "Todos" (FR-019). Al tocarla muestra los chips y selectores actuales.
 */
export const FiltrosPlegables = ({ resumen, hayFiltroActivo, children }: Props) => {
  const [abierto, setAbierto] = useState(false);
  const escala = useEscalaPresionado();
  return (
    <View style={estilos.contenedor}>
      <Pressable
        onPress={() => setAbierto((a) => !a)}
        accessibilityRole="button"
        accessibilityLabel={`Filtros: ${resumen}${hayFiltroActivo ? ". Hay filtros activos" : ""}`}
        accessibilityState={{ expanded: abierto }}
        style={({ pressed }) => [estilos.fila, pressed && estilos.presionado, escala(pressed)]}
      >
        <Icono nombre="filtro" color={colores.tinta} />
        <View style={estilos.textos}>
          <View style={estilos.titulo}>
            <Texto peso="medio">Filtros</Texto>
            {hayFiltroActivo ? <View style={estilos.marcador} /> : null}
          </View>
          <Texto nivel="secundario" numberOfLines={1} ellipsizeMode="tail">
            {resumen}
          </Texto>
        </View>
        <Icono nombre={abierto ? "cerrar-panel" : "abrir"} />
      </Pressable>
      {abierto ? (
        <Animated.View entering={entrada} exiting={salida} style={estilos.panel}>
          {children}
        </Animated.View>
      ) : null}
    </View>
  );
};

const estilos = StyleSheet.create({
  contenedor: { gap: espacio[3] },
  fila: {
    minHeight: medidas.altoFila,
    flexDirection: "row",
    alignItems: "center",
    gap: espacio[3],
    paddingHorizontal: espacio[3],
    borderRadius: radio.control,
    borderWidth: 1,
    borderColor: colores.borde,
    backgroundColor: colores.superficie,
  },
  presionado: { backgroundColor: colores.superficieHundida },
  textos: { flex: 1 },
  titulo: { flexDirection: "row", alignItems: "center", gap: espacio[2] },
  marcador: { width: espacio[2], height: espacio[2], borderRadius: radio.completo, backgroundColor: colores.acento },
  panel: { gap: medidas.rotuloAControles },
});
