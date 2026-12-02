import { StyleSheet, View } from "react-native";

import { formatearMonto } from "../logica/dinero";
import { Monto } from "./Monto";
import { Texto } from "./Texto";
import { colores, espacio, radio, rampaSeries } from "./tema";

export type FilaBarras = { etiqueta: string; color?: string; valores: number[] };

type Props = { series: string[]; filas: FilaBarras[] };

/** Etiqueta corta del periodo: un año se deja completo; un mes pasa a sus 3 primeras letras (D12). */
const etiquetaCorta = (nombre: string): string => (/^\d+$/.test(nombre) ? nombre : nombre.slice(0, 3));

/**
 * Barras horizontales hechas con View (sin librerías). Con una serie, cada barra usa el color
 * de la categoría; con varias, la rampa de tinta de claro (antiguo) a oscuro (reciente) (FR-008e).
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
          <Texto numberOfLines={1} ellipsizeMode="tail" peso="medio">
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
                    { width: `${(valor / maximo) * 100}%`, backgroundColor: varias ? tonos[i] : (fila.color ?? colores.tinta) },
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
  contenedor: { gap: espacio[3] },
  leyenda: { flexDirection: "row", flexWrap: "wrap", gap: espacio[3] },
  itemLeyenda: { flexDirection: "row", alignItems: "center", gap: espacio[1] },
  muestra: { width: espacio[3], height: espacio[3], borderRadius: radio.completo },
  grupo: { gap: espacio[1] },
  linea: { flexDirection: "row", alignItems: "center", gap: espacio[2] },
  periodo: { width: espacio[8] },
  pista: { flex: 1, height: espacio[3], backgroundColor: colores.superficieHundida, borderRadius: radio.completo, overflow: "hidden" },
  barra: { height: "100%", borderRadius: radio.completo, minWidth: 2 },
  valor: { color: colores.tinta },
});
