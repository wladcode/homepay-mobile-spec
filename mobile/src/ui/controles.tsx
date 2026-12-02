import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
  type PressableStateCallbackType,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from "react-native";
import { useReducedMotion } from "react-native-reanimated";

import { Icono, type NombreIcono } from "./Icono";
import { estiloNivel, Texto } from "./Texto";
import { BLANCO, colores, escalaMaximaTexto, espacio, icono, medidas, movimiento, radio, tactil, textoSobre } from "./tema";

// ---------- Respuesta al toque (Tabla 4, FR-024, FR-026) ----------

/** Escala de presionado, salvo que el sistema pida reducir movimiento. */
export const useEscalaPresionado = () => {
  const reducir = useReducedMotion();
  return (pressed: boolean): ViewStyle | null => (pressed && !reducir ? { transform: [{ scale: movimiento.escalaPresionado }] } : null);
};

// ---------- Pantalla ----------

type PropsPantalla = { children: ReactNode; pie?: ReactNode; contenidoStyle?: StyleProp<ViewStyle> };

/** Pantalla desplazable sobre `fondo` con margen lateral 20. `pie` queda anclado fuera del desplazamiento. */
export const Pantalla = ({ children, pie, contenidoStyle }: PropsPantalla) => (
  <View style={estilos.pantalla}>
    <ScrollView style={estilos.pantalla} contentContainerStyle={[estilos.contenido, contenidoStyle]} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
    {pie ? <View style={estilos.pie}>{pie}</View> : null}
  </View>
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

export type VarianteBoton = "principal" | "secundario" | "destructivo" | "enlace";

type PropsBoton = {
  titulo: string;
  onPress: () => void;
  variante?: VarianteBoton;
  deshabilitado?: boolean;
  cargando?: boolean;
  compacto?: boolean;
  icono?: NombreIcono;
  /** Botón destructivo con contorno `error` (solo dentro de diálogos de confirmación). */
  contorno?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const ASPECTO: Record<VarianteBoton, { fondo: string; texto: string; borde: string; presionado: string }> = {
  principal: { fondo: colores.acento, texto: BLANCO, borde: colores.acento, presionado: colores.acentoOscuro },
  secundario: { fondo: "transparent", texto: colores.tinta, borde: colores.bordeControl, presionado: colores.superficieHundida },
  destructivo: { fondo: "transparent", texto: colores.error, borde: "transparent", presionado: colores.superficieHundida },
  enlace: { fondo: "transparent", texto: colores.acento, borde: "transparent", presionado: colores.superficieHundida },
};

export const Boton = ({
  titulo,
  onPress,
  variante = "principal",
  deshabilitado,
  cargando,
  compacto,
  icono: nombreIcono,
  contorno,
  accessibilityLabel,
  style,
}: PropsBoton) => {
  const escala = useEscalaPresionado();
  const inactivo = Boolean(deshabilitado || cargando);
  const a = ASPECTO[variante];
  const colorTexto = inactivo ? colores.tintaTenue : a.texto;
  const fondo = inactivo ? colores.superficieHundida : a.fondo;
  const borde = inactivo ? colores.superficieHundida : variante === "destructivo" && contorno ? colores.error : a.borde;
  return (
    <Pressable
      onPress={onPress}
      disabled={inactivo}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: inactivo, busy: Boolean(cargando) }}
      style={({ pressed }: PressableStateCallbackType) => [
        estilos.boton,
        compacto && estilos.botonCompacto,
        { backgroundColor: pressed ? a.presionado : fondo, borderColor: borde },
        escala(pressed),
        style,
      ]}
    >
      {cargando ? <ActivityIndicator size="small" color={colores.acento} /> : null}
      {nombreIcono && !cargando ? <Icono nombre={nombreIcono} tamano={icono.boton} color={colorTexto} /> : null}
      <Texto peso="fuerte" style={[estilos.botonTexto, { color: colorTexto }]}>
        {titulo}
      </Texto>
    </Pressable>
  );
};

type PropsBotonIcono = { icono: NombreIcono; onPress: () => void; deshabilitado?: boolean; etiqueta: string; color?: string };

/** Botón de ícono con área de 48 × 48 y nombre accesible obligatorio (FR-015, FR-025). */
export const BotonIcono = ({ icono: nombre, onPress, deshabilitado, etiqueta, color = colores.tinta }: PropsBotonIcono) => {
  const escala = useEscalaPresionado();
  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitado}
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      accessibilityState={{ disabled: Boolean(deshabilitado) }}
      style={({ pressed }) => [estilos.icono, (pressed || deshabilitado) && { backgroundColor: colores.superficieHundida }, escala(pressed)]}
    >
      <Icono nombre={nombre} color={deshabilitado ? colores.tintaTenue : color} />
    </Pressable>
  );
};

// ---------- Chip ----------

type PropsChip = { titulo: string; activo: boolean; onPress: () => void; color?: string; deshabilitado?: boolean };

export const Chip = ({ titulo, activo, onPress, color, deshabilitado }: PropsChip) => {
  const escala = useEscalaPresionado();
  const fondoActivo = color ?? colores.tinta;
  const colorTexto = deshabilitado ? colores.tintaTenue : activo ? (color ? textoSobre(color) : colores.fondo) : colores.tinta;
  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitado}
      accessibilityRole="button"
      accessibilityState={{ selected: activo, disabled: Boolean(deshabilitado) }}
      hitSlop={{ top: espacio[1], bottom: espacio[1] }}
      style={({ pressed }) => [estilos.chip, activo && !deshabilitado && { backgroundColor: fondoActivo }, escala(pressed)]}
    >
      {color && !activo ? <View style={[estilos.punto, { backgroundColor: color }]} /> : null}
      <Texto style={{ color: colorTexto }}>{titulo}</Texto>
    </Pressable>
  );
};

export const FilaChips = ({ children }: { children: ReactNode }) => <View style={estilos.filaChips}>{children}</View>;

// ---------- Campo (FR-032) ----------

type PropsCampo = TextInputProps & { etiqueta: string; error?: string; ayuda?: string; icono?: NombreIcono };

export const Campo = ({ etiqueta, error, ayuda, style, editable = true, icono: nombreIcono, ...props }: PropsCampo) => (
  <View style={estilos.campo}>
    <Texto nivel="secundario" peso="medio">
      {etiqueta}
    </Texto>
    <View style={[estilos.caja, !editable && estilos.cajaBloqueada, error ? estilos.cajaError : null]}>
      {nombreIcono ? <Icono nombre={nombreIcono} tamano={icono.boton} /> : null}
      <TextInput
        accessibilityLabel={etiqueta}
        placeholderTextColor={colores.tintaSecundaria}
        maxFontSizeMultiplier={escalaMaximaTexto}
        editable={editable}
        style={[estilos.input, estiloNivel("cuerpo"), { lineHeight: undefined, color: editable ? colores.tinta : colores.tintaTenue }, style]}
        {...props}
      />
    </View>
    {ayuda ? <Texto nivel="secundario">{ayuda}</Texto> : null}
    {error ? <MensajeError texto={error} /> : null}
  </View>
);

export const MensajeError = ({ texto: mensaje }: { texto: string }) => (
  <View style={estilos.error} accessible accessibilityLabel={mensaje} accessibilityLiveRegion="polite">
    <Icono nombre="error" tamano={icono.boton} color={colores.error} />
    <Texto nivel="secundario" style={[estilos.flex, { color: colores.error }]}>
      {mensaje}
    </Texto>
  </View>
);

/** Rótulo de grupo ("TIPO", "REPOSICIÓN", "PERIODO") en `etiqueta`. */
export const Etiqueta = ({ children }: { children: string }) => <Texto nivel="etiqueta">{children}</Texto>;

export const Interruptor = ({ etiqueta, valor, onCambio }: { etiqueta: string; valor: boolean; onCambio: (v: boolean) => void }) => (
  <View style={estilos.interruptor}>
    <Texto style={estilos.flex}>{etiqueta}</Texto>
    <Switch
      value={valor}
      onValueChange={onCambio}
      accessibilityLabel={etiqueta}
      trackColor={{ true: colores.acento, false: colores.bordeControl }}
      thumbColor={colores.superficie}
    />
  </View>
);

export const Fila = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[estilos.fila, style]}>{children}</View>;

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  pantalla: { flex: 1, backgroundColor: colores.fondo },
  contenido: { paddingHorizontal: medidas.margenPantalla, paddingTop: espacio[5], paddingBottom: espacio[7], gap: espacio[4] },
  pie: {
    paddingHorizontal: medidas.margenPantalla,
    paddingVertical: espacio[3],
    backgroundColor: colores.fondo,
    borderTopWidth: 1,
    borderTopColor: colores.borde,
  },
  seccion: { marginTop: medidas.entreSecciones - espacio[4], gap: medidas.tituloAContenido },
  seccionCabecera: { flexDirection: "row", alignItems: "center", gap: espacio[2] },
  boton: {
    minHeight: tactil,
    paddingHorizontal: espacio[5],
    borderRadius: radio.control,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: espacio[2],
  },
  botonCompacto: { paddingHorizontal: espacio[3] },
  botonTexto: { textAlign: "center", flexShrink: 1 },
  icono: { width: tactil, height: tactil, borderRadius: radio.control, alignItems: "center", justifyContent: "center" },
  chip: {
    minHeight: tactil - espacio[2],
    paddingHorizontal: espacio[4],
    paddingVertical: espacio[1],
    borderRadius: radio.completo,
    backgroundColor: colores.superficieHundida,
    flexDirection: "row",
    alignItems: "center",
    gap: espacio[2],
    maxWidth: "100%",
  },
  punto: { width: espacio[3], height: espacio[3], borderRadius: radio.completo },
  filaChips: { flexDirection: "row", flexWrap: "wrap", gap: medidas.entreChips },
  campo: { gap: espacio[2] },
  caja: {
    minHeight: medidas.altoCampo,
    flexDirection: "row",
    alignItems: "center",
    gap: espacio[2],
    borderWidth: 1,
    borderColor: colores.bordeControl,
    borderRadius: radio.control,
    paddingHorizontal: espacio[3],
    backgroundColor: colores.superficie,
  },
  cajaBloqueada: { backgroundColor: colores.superficieHundida, borderColor: colores.superficieHundida },
  cajaError: { borderColor: colores.error },
  input: { flex: 1, minHeight: medidas.altoCampo - 2, paddingVertical: espacio[2] },
  error: { flexDirection: "row", alignItems: "flex-start", gap: espacio[1] },
  interruptor: { flexDirection: "row", alignItems: "center", minHeight: tactil, gap: espacio[3] },
  fila: { flexDirection: "row", alignItems: "center", gap: espacio[2], flexWrap: "wrap" },
});
