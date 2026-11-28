import { StyleSheet, View } from "react-native";

import { formatearMonto } from "../logica/dinero";
import { Monto } from "./Monto";
import { Texto } from "./Texto";
import { borde, colores, espacio, radio, rampaSeries } from "./tema";

export type FilaBarras = { etiqueta: string; color?: string; valores: number[] };

type Props = { series: string[]; filas: FilaBarras[] };

/** Etiqueta corta del periodo: un año se deja completo; un mes pasa a sus 3 primeras letras (D12). */
const etiquetaCorta = (nombre: string): string => (/^\d+$/.test(nombre) ? nombre : nombre.slice(0, 3));

/**
 * Barras horizontales hechas con View (sin librerías). Con una serie, cada barra usa el color
 * del tipo; con varias, la gama del azul marino de claro (antiguo) a oscuro (reciente).
 */
export const Barras = ({ series, filas }: Props) => {
  const maximo = Math.max(1, ...filas.flatMap((f) => f.valores));
  const varias = series.length > 1;
  const tonos = rampaSeries(series.length);
  const conEtiqueta = series.length > 3;

  return (
    <View style={estilos.contenedor}>
      {varias ? (
        <View style={estilos.leyenda}>
          {series.map((s, i) => (
            <View key={s} style={estilos.itemLeyenda}>
              <View style={[estilos.muestra, { backgroundColor: tonos[i] }]} />
              <Texto nivel="secundario">{s}</Texto>
            </View>
          ))}
        </View>
      ) : null}
      {filas.map((fila) => (
        <View key={fila.etiqueta} style={estilos.grupo}>
          <Texto nivel="secundario" numberOfLines={1} ellipsizeMode="tail" style={estilos.nombre}>
            {fila.etiqueta}
          </Texto>
          {fila.valores.map((valor, i) => (
            <View
              key={series[i] ?? i}
              accessible
              accessibilityLabel={`${fila.etiqueta}${varias ? `, ${series[i]}` : ""}: ${formatearMonto(valor)}`}
              style={estilos.linea}
            >
              {conEtiqueta ? (
                <Texto nivel="secundario" style={estilos.periodo}>
                  {etiquetaCorta(series[i] ?? "")}
                </Texto>
              ) : null}
              <View style={estilos.pista}>
                <View
                  style={[
                    estilos.barra,
                    { width: `${(valor / maximo) * 100}%`, backgroundColor: varias ? tonos[i] : (fila.color ?? colores.primario) },
                  ]}
                />
              </View>
              <Monto centavos={valor} nivel="secundario" style={estilos.valor} />
            </View>
          ))}
        </View>
      ))}
    </View>
  );
};

const estilos = StyleSheet.create({
  contenedor: { gap: espacio.m },
  leyenda: { flexDirection: "row", flexWrap: "wrap", gap: espacio.m },
  itemLeyenda: { flexDirection: "row", alignItems: "center", gap: espacio.xs },
  muestra: { width: espacio.m, height: espacio.m, borderRadius: radio.s / 2 },
  grupo: { gap: espacio.xs },
  nombre: { color: colores.texto, fontWeight: "600" },
  linea: { flexDirection: "row", alignItems: "center", gap: espacio.s },
  periodo: { width: 36 },
  pista: { flex: 1, height: espacio.m, backgroundColor: borde, borderRadius: radio.s / 2, overflow: "hidden" },
  barra: { height: "100%", borderRadius: radio.s / 2, minWidth: 2 },
  valor: { color: colores.texto },
});
