import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from "react-native";

import { Texto } from "./Texto";
import { bordeCampo, colores, escalaMaximaTexto, espacio, fondoDeshabilitado, radio, tactil, texto, textoSobre } from "./tema";

// ---------- Pantalla ----------

export const Pantalla = ({ children }: { children: ReactNode }) => (
  <ScrollView style={estilos.pantalla} contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
    {children}
  </ScrollView>
);

// ---------- Sección ----------

export const Seccion = ({ titulo, children, accion }: { titulo: string; children?: ReactNode; accion?: ReactNode }) => (
  <View style={estilos.seccion}>
    <View style={estilos.seccionCabecera}>
      <Texto nivel="tituloSeccion" accessibilityRole="header" style={estilos.flex}>
        {titulo}
      </Texto>
      {accion}
    </View>
    {children}
  </View>
);

// ---------- Botón ----------

type VarianteBoton = "principal" | "secundario" | "peligro";

type PropsBoton = {
  titulo: string;
  onPress: () => void;
  variante?: VarianteBoton;
  deshabilitado?: boolean;
  cargando?: boolean;
  compacto?: boolean;
  accessibilityLabel?: string;
  style?: ViewStyle;
};

const COLORES_BOTON: Record<VarianteBoton, { fondo: string; texto: string; borde: string }> = {
  principal: { fondo: colores.primario, texto: colores.superficie, borde: colores.primario },
  secundario: { fondo: colores.superficie, texto: colores.primario, borde: colores.primario },
  peligro: { fondo: colores.superficie, texto: colores.error, borde: colores.error },
};

export const Boton = ({ titulo, onPress, variante = "principal", deshabilitado, cargando, compacto, accessibilityLabel, style }: PropsBoton) => {
  const inactivo = Boolean(deshabilitado || cargando);
  const c = inactivo ? { fondo: fondoDeshabilitado, texto: colores.textoSecundario, borde: fondoDeshabilitado } : COLORES_BOTON[variante];
  return (
    <Pressable
      onPress={onPress}
      disabled={inactivo}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: inactivo, busy: Boolean(cargando) }}
      style={({ pressed }) => [
        estilos.boton,
        compacto && estilos.botonCompacto,
        { backgroundColor: c.fondo, borderColor: c.borde },
        pressed && estilos.presionado,
        style,
      ]}
    >
      {cargando ? <ActivityIndicator size="small" color={c.texto} /> : null}
      <Texto style={[estilos.botonTexto, { color: c.texto }]}>{titulo}</Texto>
    </Pressable>
  );
};

/** Botón pequeño de icono (◀ ▶ ↑ ↓ ✕) con área tocable de 44 pt. */
export const BotonIcono = ({ icono, onPress, deshabilitado, etiqueta }: { icono: string; onPress: () => void; deshabilitado?: boolean; etiqueta: string }) => (
  <Pressable
    onPress={onPress}
    disabled={deshabilitado}
    accessibilityRole="button"
    accessibilityLabel={etiqueta}
    accessibilityState={{ disabled: Boolean(deshabilitado) }}
    style={({ pressed }) => [estilos.icono, deshabilitado && { backgroundColor: fondoDeshabilitado }, pressed && estilos.presionado]}
  >
    <Texto style={[estilos.iconoTexto, { color: deshabilitado ? colores.textoSecundario : colores.primario }]}>{icono}</Texto>
  </Pressable>
);

// ---------- Chip ----------

type PropsChip = { titulo: string; activo: boolean; onPress: () => void; color?: string };

export const Chip = ({ titulo, activo, onPress, color }: PropsChip) => {
  const fondoActivo = color ?? colores.acento;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: activo }}
      hitSlop={espacio.xs}
      style={({ pressed }) => [
        estilos.chip,
        activo ? { backgroundColor: fondoActivo, borderColor: fondoActivo } : null,
        pressed && estilos.presionado,
      ]}
    >
      {color && !activo ? <View style={[estilos.punto, { backgroundColor: color }]} /> : null}
      <Texto style={{ color: activo ? textoSobre(fondoActivo) : colores.texto }}>{titulo}</Texto>
    </Pressable>
  );
};

export const FilaChips = ({ children }: { children: ReactNode }) => <View style={estilos.filaChips}>{children}</View>;

// ---------- Campo ----------

type PropsCampo = TextInputProps & { etiqueta: string; error?: string; ayuda?: string };

export const Campo = ({ etiqueta, error, ayuda, style, editable = true, ...props }: PropsCampo) => (
  <View style={estilos.campo}>
    <Texto nivel="secundario" style={estilos.etiqueta}>
      {etiqueta}
    </Texto>
    <TextInput
      accessibilityLabel={etiqueta}
      placeholderTextColor={colores.textoSecundario}
      maxFontSizeMultiplier={escalaMaximaTexto}
      editable={editable}
      style={[estilos.input, !editable && estilos.inputBloqueado, error ? estilos.inputError : null, style]}
      {...props}
    />
    {ayuda ? <Texto nivel="secundario">{ayuda}</Texto> : null}
    {error ? <MensajeError texto={error} /> : null}
  </View>
);

export const MensajeError = ({ texto: mensaje }: { texto: string }) => (
  <Texto nivel="secundario" style={estilos.error} accessibilityLiveRegion="polite">
    {mensaje}
  </Texto>
);

export const Etiqueta = ({ children }: { children: string }) => (
  <Texto nivel="secundario" style={estilos.etiqueta}>
    {children}
  </Texto>
);

export const Interruptor = ({ etiqueta, valor, onCambio }: { etiqueta: string; valor: boolean; onCambio: (v: boolean) => void }) => (
  <View style={estilos.interruptor}>
    <Texto style={estilos.flex}>{etiqueta}</Texto>
    <Switch
      value={valor}
      onValueChange={onCambio}
      accessibilityLabel={etiqueta}
      trackColor={{ true: colores.acento, false: bordeCampo }}
      thumbColor={colores.superficie}
    />
  </View>
);

export const Fila = ({ children, style }: { children: ReactNode; style?: ViewStyle }) => <View style={[estilos.fila, style]}>{children}</View>;

export const estilos = StyleSheet.create({
  flex: { flex: 1 },
  pantalla: { flex: 1, backgroundColor: colores.fondo },
  contenido: { padding: espacio.l, paddingBottom: espacio.xxl, gap: espacio.m },
  seccion: { marginTop: espacio.xl, gap: espacio.s },
  seccionCabecera: { flexDirection: "row", alignItems: "center", gap: espacio.s },
  boton: {
    minHeight: tactil,
    paddingHorizontal: espacio.l,
    borderRadius: radio.s,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: espacio.s,
  },
  botonCompacto: { paddingHorizontal: espacio.m },
  botonTexto: { fontWeight: "600", textAlign: "center" },
  presionado: { opacity: 0.75 },
  icono: { minWidth: tactil, minHeight: tactil, borderRadius: radio.s, alignItems: "center", justifyContent: "center" },
  iconoTexto: { fontSize: texto.tituloSeccion.tamano, fontWeight: "600" },
  chip: {
    minHeight: tactil - espacio.s,
    paddingHorizontal: espacio.m,
    paddingVertical: espacio.xs,
    borderRadius: radio.m,
    borderWidth: 1,
    borderColor: bordeCampo,
    backgroundColor: colores.superficie,
    flexDirection: "row",
    alignItems: "center",
    gap: espacio.s,
    maxWidth: "100%",
  },
  punto: { width: espacio.m, height: espacio.m, borderRadius: espacio.m / 2 },
  filaChips: { flexDirection: "row", flexWrap: "wrap", gap: espacio.s },
  campo: { gap: espacio.xs },
  etiqueta: { fontWeight: "600" },
  input: {
    minHeight: tactil,
    borderWidth: 1,
    borderColor: bordeCampo,
    borderRadius: radio.s,
    paddingHorizontal: espacio.m,
    backgroundColor: colores.superficie,
    fontSize: texto.normal.tamano,
    color: colores.texto,
  },
  inputBloqueado: { backgroundColor: fondoDeshabilitado, color: colores.textoSecundario },
  inputError: { borderColor: colores.error },
  error: { color: colores.error },
  interruptor: { flexDirection: "row", alignItems: "center", minHeight: tactil, gap: espacio.m },
  fila: { flexDirection: "row", alignItems: "center", gap: espacio.s, flexWrap: "wrap" },
});
