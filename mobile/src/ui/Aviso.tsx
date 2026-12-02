import { StyleSheet, View } from "react-native";

import { textoAviso, type Aviso as TipoAvisoPresupuesto } from "../logica/calculos";
import { Icono, type NombreIcono } from "./Icono";
import { Texto } from "./Texto";
import { colores, espacio, radio } from "./tema";

export type TipoAviso = "advertencia" | "error" | "informativo";

const ASPECTO: Record<TipoAviso, { fondo: string; texto: string; icono: string; nombre: NombreIcono }> = {
  advertencia: { fondo: colores.advertenciaSuave, texto: colores.advertencia, icono: colores.advertencia, nombre: "advertencia" },
  error: { fondo: colores.errorSuave, texto: colores.error, icono: colores.error, nombre: "error" },
  informativo: { fondo: colores.acentoSuave, texto: colores.tinta, icono: colores.acentoOscuro, nombre: "info" },
};

/** Aviso con fondo suave, ícono de línea y texto del estado; radio 12; un solo elemento accesible (FR-027). */
export const Aviso = ({ tipo, texto }: { tipo: TipoAviso; texto: string }) => {
  const a = ASPECTO[tipo];
  return (
    <View accessible accessibilityLabel={texto} style={[estilos.aviso, { backgroundColor: a.fondo }]}>
      <Icono nombre={a.nombre} color={a.icono} />
      <Texto peso="medio" style={[estilos.texto, { color: a.texto }]}>
        {texto}
      </Texto>
    </View>
  );
};

/** Aviso por categoría: "80% alcanzado en X" en advertencia; "Presupuesto superado en X" (y "— sin proyectado") en error. */
export const AvisoPresupuesto = ({ aviso, nombreTipo }: { aviso: Exclude<TipoAvisoPresupuesto, null>; nombreTipo: string }) => (
  <Aviso tipo={aviso === "ochenta" ? "advertencia" : "error"} texto={textoAviso(aviso, nombreTipo)} />
);

const estilos = StyleSheet.create({
  aviso: { flexDirection: "row", alignItems: "flex-start", gap: espacio[3], padding: espacio[3], borderRadius: radio.control },
  texto: { flex: 1 },
});
