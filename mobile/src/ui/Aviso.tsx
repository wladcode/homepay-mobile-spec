import { StyleSheet, View } from "react-native";

import { textoAviso, type Aviso as TipoAviso } from "../logica/calculos";
import { Texto } from "./Texto";
import { colores, espacio, radio, tono } from "./tema";

type Props = { aviso: Exclude<TipoAviso, null>; nombreTipo: string };

/** Aviso de presupuesto: color + ícono + texto (FR-018), un solo elemento accesible (FR-019). */
export const Aviso = ({ aviso, nombreTipo }: Props) => {
  const color = aviso === "ochenta" ? colores.advertencia : colores.error;
  const icono = aviso === "ochenta" ? "⚠" : "⛔";
  const mensaje = textoAviso(aviso, nombreTipo);
  return (
    <View accessible accessibilityLabel={mensaje} style={[estilos.aviso, { backgroundColor: tono(color, 0.12), borderLeftColor: color }]}>
      <Texto style={[estilos.icono, { color }]}>{icono}</Texto>
      <Texto style={[estilos.texto, { color }]}>{mensaje}</Texto>
    </View>
  );
};

/** Indicaciones informativas como "sin presupuesto". */
export const Nota = ({ texto: mensaje }: { texto: string }) => (
  <View style={[estilos.aviso, { backgroundColor: tono(colores.acento, 0.12), borderLeftColor: colores.acento }]}>
    <Texto style={[estilos.icono, { color: colores.acento }]}>ℹ</Texto>
    <Texto style={estilos.texto}>{mensaje}</Texto>
  </View>
);

const estilos = StyleSheet.create({
  aviso: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: espacio.s,
    padding: espacio.m,
    borderRadius: radio.s,
    borderLeftWidth: 4,
  },
  icono: { fontWeight: "700" },
  texto: { flex: 1, fontWeight: "600" },
});
