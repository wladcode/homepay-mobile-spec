import { useEffect, useState } from "react";
import { Modal, StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeOut, ReduceMotion } from "react-native-reanimated";

import { Boton, type VarianteBoton } from "./controles";
import { Texto } from "./Texto";
import { colores, espacio, movimiento, radio, sombra, velo } from "./tema";

export type BotonDialogo = { text: string; style?: "default" | "cancel" | "destructive"; onPress?: () => void };
export type Dialogo = { titulo: string; mensaje?: string; botones: BotonDialogo[] };

// Cola en memoria (no se guarda). Si un onPress abre otro diálogo, se muestra a continuación.
let cola: Dialogo[] = [];
const oyentes = new Set<(d: Dialogo | null) => void>();
const avisar = () => oyentes.forEach((o) => o(cola[0] ?? null));

/** Misma firma que Alert.alert, con el estilo de la app (FR-030). Sin botones muestra "OK". */
export const mostrarDialogo = (titulo: string, mensaje?: string, botones?: BotonDialogo[]): void => {
  cola = [...cola, { titulo, mensaje, botones: botones && botones.length > 0 ? botones : [{ text: "OK" }] }];
  avisar();
};

/** Cierra el diálogo visible y luego ejecuta la acción del botón elegido. */
export const pulsarBoton = (boton: BotonDialogo): void => {
  cola = cola.slice(1);
  avisar();
  boton.onPress?.();
};

export const dialogoActual = (): Dialogo | null => cola[0] ?? null;

/** cancel → contorno; destructive → texto error con contorno error; default → enlace si acompaña a otros, principal si va solo. */
const variante = (b: BotonDialogo, total: number): VarianteBoton => {
  if (b.style === "cancel") return "secundario";
  if (b.style === "destructive") return "destructivo";
  return total === 1 ? "principal" : "enlace";
};

const entrada = FadeIn.duration(movimiento.normal).reduceMotion(ReduceMotion.System);
const salida = FadeOut.duration(movimiento.normal).reduceMotion(ReduceMotion.System);

/** Se monta una vez en app/_layout.tsx. Atrás o tocar fuera no cierran ni ejecutan nada. */
export const DialogoHost = () => {
  const [dialogo, setDialogo] = useState<Dialogo | null>(dialogoActual);

  useEffect(() => {
    oyentes.add(setDialogo);
    return () => {
      oyentes.delete(setDialogo);
    };
  }, []);

  const total = dialogo?.botones.length ?? 0;
  const apilados = total > 2;

  return (
    <Modal visible={dialogo !== null} transparent animationType="none" statusBarTranslucent onRequestClose={() => {}}>
      {dialogo ? (
        <Animated.View entering={entrada} exiting={salida} style={estilos.fondo}>
          <View style={estilos.tarjeta} accessibilityViewIsModal>
            <Texto nivel="tituloSeccion" accessibilityRole="header">
              {dialogo.titulo}
            </Texto>
            {dialogo.mensaje ? <Texto>{dialogo.mensaje}</Texto> : null}
            <View style={apilados ? estilos.botonesApilados : estilos.botonesFila}>
              {dialogo.botones.map((b, i) => (
                <Boton key={`${b.text}-${i}`} titulo={b.text} variante={variante(b, total)} contorno={b.style === "destructive"} compacto onPress={() => pulsarBoton(b)} />
              ))}
            </View>
          </View>
        </Animated.View>
      ) : null}
    </Modal>
  );
};

const estilos = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: velo, justifyContent: "center", padding: espacio[6] },
  tarjeta: { backgroundColor: colores.superficie, borderRadius: radio.tarjeta, padding: espacio[6], gap: espacio[3], ...sombra },
  botonesFila: { flexDirection: "row", justifyContent: "flex-end", flexWrap: "wrap", gap: espacio[2], marginTop: espacio[2] },
  botonesApilados: { gap: espacio[2], marginTop: espacio[2] },
});
