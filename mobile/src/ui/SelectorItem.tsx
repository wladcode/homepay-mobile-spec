import { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";

import type { ItemCatalogo, TipoGasto } from "../datos/modelo";
import { buscarItems, itemsDeTipo, tiposSinItemsBuscados } from "../logica/calculos";
import { ERROR_SIN_ITEMS } from "../logica/validaciones";
import { Campo, MensajeError } from "./controles";
import { FilaTabla } from "./Tabla";
import { Texto } from "./Texto";
import { espacio } from "./tema";

type Props = {
  tipos: readonly TipoGasto[];
  items: readonly ItemCatalogo[];
  tipoId: string;
  itemId: string;
  onCambiar: (tipoId: string, itemId: string) => void;
  error?: string;
};

/**
 * "Categoría e ítem" del formulario de gasto: solo buscador, sin chips (FR-014..FR-016, FR-018).
 * Escribir el nombre de una categoría lista todos sus ítems; categoría e ítem cambian siempre juntos.
 */
export const SelectorItem = ({ tipos, items, tipoId, itemId, onCambiar, error }: Props) => {
  const [busqueda, setBusqueda] = useState("");
  const resultados = useMemo(() => buscarItems(tipos, items, busqueda), [tipos, items, busqueda]);
  const vaciosBuscados = useMemo(() => tiposSinItemsBuscados(tipos, items, busqueda), [tipos, items, busqueda]);

  const tipo = tipos.find((t) => t.id === tipoId);
  const item = items.find((i) => i.id === itemId);
  const tipoSinItems = tipo !== undefined && itemsDeTipo(items, tipo.id).length === 0;
  const buscando = busqueda.trim() !== "";

  const elegirResultado = (nuevoTipoId: string, nuevoItemId: string) => {
    onCambiar(nuevoTipoId, nuevoItemId);
    setBusqueda("");
  };

  return (
    <View style={estilos.contenedor}>
      <Campo
        etiqueta="Categoría e ítem"
        value={busqueda}
        onChangeText={setBusqueda}
        placeholder="Busca por categoría o ítem"
        ayuda="Busca por categoría o ítem"
        autoCorrect={false}
      />

      {buscando ? (
        resultados.length > 0 ? (
          <View>
            {resultados.map((r, i) => (
              <FilaTabla
                key={r.item.id}
                ultima={i === resultados.length - 1}
                onPress={() => elegirResultado(r.tipo.id, r.item.id)}
                accessibilityLabel={`${r.tipo.nombre}, ${r.item.nombre}`}
              >
                <View style={[estilos.punto, { backgroundColor: r.tipo.color }]} />
                <Texto style={estilos.flex}>{`${r.tipo.nombre} › ${r.item.nombre}`}</Texto>
              </FilaTabla>
            ))}
          </View>
        ) : (
          <Texto nivel="secundario">{vaciosBuscados.length > 0 ? ERROR_SIN_ITEMS : "Sin resultados"}</Texto>
        )
      ) : tipo ? (
        <View style={estilos.contenedor}>
          <Texto accessibilityLiveRegion="polite">
            <Texto nivel="secundario">Selección: </Texto>
            <Texto style={estilos.seleccion}>{`${tipo.nombre} › ${item?.nombre ?? "—"}`}</Texto>
          </Texto>
          {tipoSinItems ? <Texto nivel="secundario">{ERROR_SIN_ITEMS}</Texto> : null}
        </View>
      ) : null}
      {error ? <MensajeError texto={error} /> : null}
    </View>
  );
};

const estilos = StyleSheet.create({
  contenedor: { gap: espacio.s },
  flex: { flex: 1 },
  seleccion: { fontWeight: "600" },
  punto: { width: espacio.m, height: espacio.m, borderRadius: espacio.m / 2 },
});
