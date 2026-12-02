import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { formatearMonto } from "../logica/dinero";
import { Tarjeta } from "./Tarjeta";
import { Texto } from "./Texto";
import { espacio, medidas, tipografia } from "./tema";

type Props = { rotulo: string; centavos: number; detalle?: string; children?: ReactNode };

/**
 * Cifra protagonista de Día, Presupuesto y Dashboard (FR-017): rótulo en `etiqueta` y cifra en
 * `cifraProtagonista` que se reduce hasta el tamaño de `total` en una línea; un solo elemento accesible.
 */
export const CifraProtagonista = ({ rotulo, centavos, detalle, children }: Props) => (
  <Tarjeta style={estilos.tarjeta}>
    <View accessible accessibilityLabel={`${rotulo}: ${formatearMonto(centavos)}${detalle ? `. ${detalle}` : ""}`} style={estilos.textos}>
      <Texto nivel="etiqueta">{rotulo}</Texto>
      <Texto nivel="cifraProtagonista" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={tipografia.total.tamano / tipografia.cifraProtagonista.tamano}>
        {formatearMonto(centavos)}
      </Texto>
      {detalle ? <Texto nivel="secundario">{detalle}</Texto> : null}
    </View>
    {children}
  </Tarjeta>
);

const estilos = StyleSheet.create({
  tarjeta: { padding: medidas.rellenoCifra, gap: espacio[3] },
  textos: { gap: espacio[1] },
});
