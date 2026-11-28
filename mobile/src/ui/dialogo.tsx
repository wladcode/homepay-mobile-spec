import { useEffect, useState } from "react";
import { Modal, StyleSheet, View } from "react-native";

import { Boton } from "./controles";
import { Texto } from "./Texto";
import { colores, espacio, fondoDialogo, radio } from "./tema";

export type BotonDialogo = { text: string; style?: "default" | "cancel" | "destructive"; onPress?: () => void };
export type Dialogo = { titulo: string; mensaje?: string; botones: BotonDialogo[] };

// Cola en memoria (no se guarda). Si un onPress abre otro diálogo, se muestra a continuación.
let cola: Dialogo[] = [];
const oyentes = new Set<(d: Dialogo | null) => void>();
const avisar = () => oyentes.forEach((o) => o(cola[0] ?? null));

/** Misma firma que Alert.alert, con el estilo de la app (FR-021). Sin botones muestra "OK". */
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

const VARIANTE = { default: "principal", cancel: "secundario", destructive: "peligro" } as const;

/** Se monta una vez en app/_layout.tsx. Atrás o tocar fuera no cierran ni ejecutan nada. */
export const DialogoHost = () => {
  const [dialogo, setDialogo] = useState<Dialogo | null>(dialogoActual);

  useEffect(() => {
    oyentes.add(setDialogo);
    return () => {
      oyentes.delete(setDialogo);
    };
  }, []);

  const apilados = (dialogo?.botones.length ?? 0) > 2;

  return (
    <Modal visible={dialogo !== null} transparent animationType="fade" statusBarTranslucent onRequestClose={() => {}}>
      <View style={estilos.fondo}>
        {dialogo ? (
          <View style={estilos.tarjeta} accessibilityViewIsModal>
            <Texto nivel="tituloSeccion" accessibilityRole="header" style={estilos.titulo}>
              {dialogo.titulo}
            </Texto>
            {dialogo.mensaje ? <Texto>{dialogo.mensaje}</Texto> : null}
            <View style={apilados ? estilos.botonesApilados : estilos.botonesFila}>
              {dialogo.botones.map((b, i) => (
                <Boton key={`${b.text}-${i}`} titulo={b.text} variante={VARIANTE[b.style ?? "default"]} onPress={() => pulsarBoton(b)} />
              ))}
            </View>
          </View>
        ) : null}
      </View>
    </Modal>
  );
};

const estilos = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: fondoDialogo, justifyContent: "center", padding: espacio.xl },
  tarjeta: { backgroundColor: colores.superficie, borderRadius: radio.m, padding: espacio.xl, gap: espacio.m },
  titulo: { color: colores.texto },
  botonesFila: { flexDirection: "row", justifyContent: "flex-end", flexWrap: "wrap", gap: espacio.s, marginTop: espacio.s },
  botonesApilados: { gap: espacio.s, marginTop: espacio.s },
});
