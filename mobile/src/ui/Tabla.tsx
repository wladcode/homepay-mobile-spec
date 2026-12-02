import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { useEscalaPresionado } from "./controles";
import { Texto } from "./Texto";
import { colores, espacio, medidas, tactil } from "./tema";

/** Encabezados en `etiqueta`: la primera columna ocupa el espacio libre; las demás a la derecha (FR-022). */
export const EncabezadoTabla = ({ columnas }: { columnas: string[] }) => (
  <View style={[estilos.fila, estilos.encabezado]}>
    {columnas.map((c, i) => (
      <Texto key={c} nivel="etiqueta" style={i === 0 ? estilos.primera : [estilos.otra, estilos.derecha]}>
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

/** Fila de al menos 56 pt con separador 1 px `borde` (FR-013). Tocable: presionado en superficieHundida + escala. */
export const FilaTabla = ({ children, onPress, accessibilityLabel, ultima }: PropsFila) => {
  const escala = useEscalaPresionado();
  const estilo = [estilos.fila, estilos.datos, ultima && estilos.sinLinea];
  if (!onPress) return <View style={estilo}>{children}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [...estilo, pressed && estilos.presionado, escala(pressed)]}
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
  fila: { flexDirection: "row", alignItems: "center", gap: espacio[2] },
  encabezado: { borderBottomWidth: 1, borderBottomColor: colores.borde, paddingBottom: espacio[2] },
  datos: { minHeight: medidas.altoFila, paddingVertical: espacio[2], borderBottomWidth: 1, borderBottomColor: colores.borde },
  sinLinea: { borderBottomWidth: 0 },
  presionado: { backgroundColor: colores.superficieHundida },
  primera: { flex: 1, flexShrink: 1 },
  otra: { flexShrink: 0, alignItems: "flex-end", minWidth: tactil },
  derecha: { textAlign: "right" },
});
