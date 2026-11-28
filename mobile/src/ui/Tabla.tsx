import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { Texto } from "./Texto";
import { borde, espacio, tactil } from "./tema";

/** Celdas: la primera ocupa el espacio libre; las demás se alinean a la derecha. */
export const EncabezadoTabla = ({ columnas }: { columnas: string[] }) => (
  <View style={[estilos.fila, estilos.encabezado]}>
    {columnas.map((c, i) => (
      <Texto key={c} nivel="secundario" style={[estilos.textoEncabezado, i === 0 ? estilos.primera : estilos.otra]}>
        {c}
      </Texto>
    ))}
  </View>
);

type PropsFila = {
  children: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  ultima?: boolean;
};

export const FilaTabla = ({ children, onPress, accessibilityLabel, ultima }: PropsFila) => {
  const estilo = [estilos.fila, estilos.datos, ultima && estilos.sinLinea];
  if (!onPress) return <View style={estilo}>{children}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [...estilo, estilos.tocable, pressed && estilos.presionado]}
    >
      {children}
    </Pressable>
  );
};

/** Celda de texto principal de una fila (ocupa el espacio libre y pasa a varias líneas). */
export const CeldaPrincipal = ({ children }: { children: ReactNode }) => <View style={estilos.primera}>{children}</View>;

/** Celda numérica alineada a la derecha. */
export const CeldaNumero = ({ children }: { children: ReactNode }) => <View style={estilos.otra}>{children}</View>;

const estilos = StyleSheet.create({
  fila: { flexDirection: "row", alignItems: "center", gap: espacio.s },
  encabezado: { borderBottomWidth: 1, borderBottomColor: borde, paddingBottom: espacio.s },
  textoEncabezado: { fontWeight: "600" },
  datos: { paddingVertical: espacio.m, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: borde },
  sinLinea: { borderBottomWidth: 0 },
  tocable: { minHeight: tactil },
  presionado: { opacity: 0.75 },
  primera: { flex: 1, flexShrink: 1 },
  otra: { flexShrink: 0, alignItems: "flex-end", textAlign: "right", minWidth: tactil },
});
