import { useState } from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeOut, ReduceMotion, SlideInDown, SlideOutDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BotonIcono, useEscalaPresionado } from "./controles";
import { Texto } from "./Texto";
import { colores, espacio, medidas, movimiento, radio, sombra, velo } from "./tema";

export type OpcionMenu = { titulo: string; onPress: () => void; deshabilitado?: boolean; destructivo?: boolean };

type Props = { etiqueta: string; opciones: readonly OpcionMenu[] };

const duracion = movimiento.normal;
const veloEntra = FadeIn.duration(duracion).reduceMotion(ReduceMotion.System);
const veloSale = FadeOut.duration(duracion).reduceMotion(ReduceMotion.System);
const hojaEntra = SlideInDown.duration(duracion).reduceMotion(ReduceMotion.System);
const hojaSale = SlideOutDown.duration(duracion).reduceMotion(ReduceMotion.System);

const Opcion = ({ opcion, onElegir }: { opcion: OpcionMenu; onElegir: () => void }) => {
  const escala = useEscalaPresionado();
  const color = opcion.deshabilitado ? colores.tintaTenue : opcion.destructivo ? colores.error : colores.tinta;
  return (
    <Pressable
      onPress={onElegir}
      disabled={opcion.deshabilitado}
      accessibilityRole="menuitem"
      accessibilityState={{ disabled: Boolean(opcion.deshabilitado) }}
      style={({ pressed }) => [estilos.opcion, (pressed || opcion.deshabilitado) && estilos.hundida, escala(pressed)]}
    >
      <Texto peso="medio" style={{ color }}>
        {opcion.titulo}
      </Texto>
    </Pressable>
  );
};

/**
 * Botón "Más opciones" (⋯) que abre una hoja emergente (FR-031). Atrás o tocar fuera la cierran sin
 * ejecutar nada; al elegir una opción, primero se cierra y luego se ejecuta.
 */
export const MenuOpciones = ({ etiqueta, opciones }: Props) => {
  const [abierto, setAbierto] = useState(false);
  const margenes = useSafeAreaInsets();
  const cerrar = () => setAbierto(false);
  const elegir = (o: OpcionMenu) => {
    setAbierto(false);
    o.onPress();
  };

  return (
    <>
      <BotonIcono icono="mas" etiqueta={etiqueta} onPress={() => setAbierto(true)} color={colores.tintaSecundaria} />
      <Modal visible={abierto} transparent animationType="none" statusBarTranslucent onRequestClose={cerrar}>
        {abierto ? (
          <View style={estilos.raiz}>
            <Animated.View entering={veloEntra} exiting={veloSale} style={StyleSheet.absoluteFill}>
              <Pressable style={estilos.velo} onPress={cerrar} accessibilityRole="button" accessibilityLabel="Cerrar menú" />
            </Animated.View>
            <Animated.View entering={hojaEntra} exiting={hojaSale} style={[estilos.hoja, { paddingBottom: margenes.bottom + espacio[4] }]} accessibilityViewIsModal>
              <Texto nivel="etiqueta" style={estilos.titulo}>
                {etiqueta}
              </Texto>
              {opciones.map((o) => (
                <Opcion key={o.titulo} opcion={o} onElegir={() => elegir(o)} />
              ))}
            </Animated.View>
          </View>
        ) : null}
      </Modal>
    </>
  );
};

const estilos = StyleSheet.create({
  raiz: { flex: 1, justifyContent: "flex-end" },
  velo: { flex: 1, backgroundColor: velo },
  hoja: {
    backgroundColor: colores.superficie,
    borderTopLeftRadius: radio.tarjeta,
    borderTopRightRadius: radio.tarjeta,
    paddingTop: espacio[4],
    paddingHorizontal: espacio[3],
    gap: espacio[1],
    ...sombra,
  },
  titulo: { paddingHorizontal: espacio[3], paddingBottom: espacio[2] },
  opcion: { minHeight: medidas.altoFila, justifyContent: "center", paddingHorizontal: espacio[3], borderRadius: radio.control },
  hundida: { backgroundColor: colores.superficieHundida },
});
