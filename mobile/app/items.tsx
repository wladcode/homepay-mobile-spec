import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";

import { useDatos } from "../src/datos/contexto";
import type { ItemCatalogo } from "../src/datos/modelo";
import { itemsDeTipo, ordenarTipos, usoItem } from "../src/logica/calculos";
import { textoGastos, validarEliminarItem, validarItem } from "../src/logica/validaciones";
import { Boton, Campo, Chip, Etiqueta, FilaChips, Pantalla, Seccion } from "../src/ui/controles";
import { mostrarDialogo } from "../src/ui/dialogo";
import { SinDatos } from "../src/ui/SinDatos";
import { FilaTabla } from "../src/ui/Tabla";
import { Tarjeta } from "../src/ui/Tarjeta";
import { Texto } from "../src/ui/Texto";
import { colores, espacio, tono } from "../src/ui/tema";

type Formulario = { id?: string; nombre: string; tipoId: string };

const primerValor = (v: string | string[] | undefined): string | undefined => (Array.isArray(v) ? v[0] : v);

/** Ítems de una categoría: agregar, renombrar, mover y eliminar (spec 003, US2). */
export default function PantallaItems() {
  const { datos, crearItem, editarItem, eliminarItem } = useDatos();
  const tipoId = primerValor(useLocalSearchParams<{ tipoId?: string }>().tipoId) ?? "";
  const tipo = datos.tipos.find((t) => t.id === tipoId);
  const [form, setForm] = useState<Formulario | null>(null);
  const [error, setError] = useState<string | undefined>();

  // Si la categoría ya no existe (p. ej. se eliminó con la pantalla abierta), vuelve atrás.
  useEffect(() => {
    if (!tipo && router.canGoBack()) router.back();
  }, [tipo]);

  if (!tipo) return null;

  const items = itemsDeTipo(datos.items, tipo.id);
  const editando = form?.id ? datos.items.find((i) => i.id === form.id) : undefined;
  const usoEditando = editando ? usoItem(datos, editando.id) : 0;

  const abrir = (f: Formulario) => {
    setForm(f);
    setError(undefined);
  };

  const guardar = () => {
    if (!form) return;
    const r = validarItem(form, datos.items);
    if (!r.ok) {
      setError(r.error);
      return;
    }
    if (form.id) editarItem(form.id, { nombre: form.nombre, tipoId: form.tipoId });
    else crearItem(form.tipoId, form.nombre);
    setForm(null);
  };

  const eliminar = (item: ItemCatalogo) => {
    const permitido = validarEliminarItem(item, datos);
    if (!permitido.ok) {
      mostrarDialogo("No se puede eliminar", permitido.error);
      return;
    }
    mostrarDialogo("Eliminar ítem", `¿Eliminar el ítem "${item.nombre}"?`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Eliminar", style: "destructive", onPress: () => eliminarItem(item.id) },
    ]);
  };

  return (
    <Pantalla>
      <Stack.Screen options={{ title: tipo.nombre }} />
      {form ? (
        <Seccion titulo={form.id ? "Editar ítem" : "Nuevo ítem"}>
          <Tarjeta style={{ gap: espacio.l }}>
            <Campo etiqueta="Nombre" value={form.nombre} onChangeText={(nombre) => setForm({ ...form, nombre })} maxLength={60} error={error} />
            {form.id ? (
              <View style={{ gap: espacio.xs }}>
                <Etiqueta>Categoría</Etiqueta>
                <FilaChips>
                  {ordenarTipos(datos.tipos).map((t) => (
                    <Chip key={t.id} titulo={t.nombre} color={t.color} activo={form.tipoId === t.id} onPress={() => setForm({ ...form, tipoId: t.id })} />
                  ))}
                </FilaChips>
                {editando && usoEditando > 0 && form.tipoId !== editando.tipoId ? (
                  <Texto nivel="secundario" accessibilityLiveRegion="polite">{`Sus ${textoGastos(usoEditando)} pasarán a la nueva categoría.`}</Texto>
                ) : null}
              </View>
            ) : null}
          </Tarjeta>
          <Boton titulo="Guardar" onPress={guardar} />
          <Boton titulo="Cancelar" variante="secundario" onPress={() => setForm(null)} />
        </Seccion>
      ) : (
        <Boton titulo="Agregar ítem" onPress={() => abrir({ nombre: "", tipoId: tipo.id })} />
      )}

      <Seccion titulo="Ítems">
        <Tarjeta>
          {items.length === 0 ? (
            <SinDatos texto="No hay ítems disponibles" />
          ) : (
            items.map((item, i) => (
              <View key={item.id} style={[estilos.item, i < items.length - 1 && estilos.separador]}>
                <FilaTabla ultima>
                  <Texto style={estilos.flex}>{item.nombre}</Texto>
                  <Boton
                    titulo="Editar"
                    variante="secundario"
                    compacto
                    accessibilityLabel={`Editar ${item.nombre}`}
                    onPress={() => abrir({ id: item.id, nombre: item.nombre, tipoId: item.tipoId })}
                  />
                  <Boton titulo="Eliminar" variante="peligro" compacto accessibilityLabel={`Eliminar ${item.nombre}`} onPress={() => eliminar(item)} />
                </FilaTabla>
              </View>
            ))
          )}
        </Tarjeta>
      </Seccion>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  item: { paddingBottom: espacio.xs },
  separador: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: tono(colores.texto, 0.18) },
});
