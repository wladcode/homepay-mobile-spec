import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { useDatos } from "../src/datos/contexto";
import { PALETA_COLORES, type TipoGasto } from "../src/datos/modelo";
import { ordenarTipos } from "../src/logica/calculos";
import { validarEliminarTipo, validarTipo } from "../src/logica/validaciones";
import { Boton, BotonIcono, Campo, Etiqueta, Pantalla, Seccion } from "../src/ui/controles";
import { mostrarDialogo } from "../src/ui/dialogo";
import { FilaTabla } from "../src/ui/Tabla";
import { Tarjeta } from "../src/ui/Tarjeta";
import { Texto } from "../src/ui/Texto";
import { colores, espacio, radio, tactil, textoSobre, tono } from "../src/ui/tema";

type Formulario = { id?: string; nombre: string; color: string; descripcion: string };

const formularioVacio = (): Formulario => ({ nombre: "", color: PALETA_COLORES[0] ?? colores.primario, descripcion: "" });

export default function PantallaCatalogo() {
  const { datos, crearTipo, editarTipo, moverTipo, eliminarTipo } = useDatos();
  const [form, setForm] = useState<Formulario | null>(null);
  const [error, setError] = useState<string | undefined>();
  const tipos = ordenarTipos(datos.tipos);
  const editando = form?.id ? datos.tipos.find((t) => t.id === form.id) : undefined;

  const abrir = (f: Formulario) => {
    setForm(f);
    setError(undefined);
  };

  const guardar = () => {
    if (!form) return;
    const r = validarTipo(form, datos.tipos);
    if (!r.ok) {
      setError(r.errores.nombre);
      return;
    }
    const valores = { nombre: form.nombre.trim(), color: form.color, descripcion: form.descripcion.trim() || undefined };
    if (form.id) editarTipo(form.id, valores);
    else crearTipo(valores);
    setForm(null);
  };

  const eliminar = (tipo: TipoGasto) => {
    const permitido = validarEliminarTipo(tipo, datos);
    if (!permitido.ok) {
      mostrarDialogo("No se puede eliminar", permitido.error);
      return;
    }
    const numItems = datos.items.filter((i) => i.tipoId === tipo.id).length;
    const textoItems = numItems === 1 ? "1 ítem" : `${numItems} ítems`;
    mostrarDialogo("Eliminar tipo", `¿Eliminar el tipo "${tipo.nombre}" y sus ${textoItems}?`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Eliminar", style: "destructive", onPress: () => eliminarTipo(tipo.id) },
    ]);
  };

  return (
    <Pantalla>
      {form ? (
        <Seccion titulo={form.id ? "Editar tipo" : "Nuevo tipo"}>
          <Tarjeta style={{ gap: espacio.l }}>
            <Campo
              etiqueta="Nombre"
              value={form.nombre}
              onChangeText={(nombre) => setForm({ ...form, nombre })}
              editable={!editando?.predeterminado}
              maxLength={60}
              error={error}
              ayuda={editando?.predeterminado ? "El nombre de los tipos predeterminados no se puede cambiar" : undefined}
            />
            <View style={{ gap: espacio.xs }}>
              <Etiqueta>Color</Etiqueta>
              <View style={estilos.colores}>
                {PALETA_COLORES.map((c) => (
                  <Pressable
                    key={c}
                    onPress={() => setForm({ ...form, color: c })}
                    accessibilityRole="button"
                    accessibilityLabel={`Color ${c}`}
                    accessibilityState={{ selected: form.color === c }}
                    style={({ pressed }) => [estilos.color, { backgroundColor: c }, form.color === c && estilos.colorActivo, pressed && estilos.presionado]}
                  >
                    {form.color === c ? <Texto style={{ color: textoSobre(c), fontWeight: "700" }}>✓</Texto> : null}
                  </Pressable>
                ))}
              </View>
            </View>
            <Campo etiqueta="Descripción (opcional)" value={form.descripcion} onChangeText={(descripcion) => setForm({ ...form, descripcion })} />
          </Tarjeta>
          <Boton titulo="Guardar" onPress={guardar} />
          <Boton titulo="Cancelar" variante="secundario" onPress={() => setForm(null)} />
        </Seccion>
      ) : (
        <Boton titulo="Agregar tipo de gasto" onPress={() => abrir(formularioVacio())} />
      )}

      <Seccion titulo="Tipos de gasto">
        <Tarjeta>
          {tipos.map((t, i) => (
            <View key={t.id} style={[estilos.item, i < tipos.length - 1 && estilos.separador]}>
              <FilaTabla ultima>
                <View style={[estilos.punto, { backgroundColor: t.color }]} />
                <View style={estilos.flex}>
                  <View style={estilos.nombreFila}>
                    <Texto style={estilos.nombre}>{t.nombre}</Texto>
                    {t.predeterminado ? (
                      <View style={estilos.insignia}>
                        <Texto nivel="secundario" style={estilos.insigniaTexto}>
                          Predeterminado
                        </Texto>
                      </View>
                    ) : null}
                  </View>
                  {t.descripcion ? <Texto nivel="secundario">{t.descripcion}</Texto> : null}
                </View>
                <BotonIcono icono="↑" etiqueta={`Subir ${t.nombre}`} deshabilitado={i === 0} onPress={() => moverTipo(t.id, "arriba")} />
                <BotonIcono icono="↓" etiqueta={`Bajar ${t.nombre}`} deshabilitado={i === tipos.length - 1} onPress={() => moverTipo(t.id, "abajo")} />
              </FilaTabla>
              <View style={estilos.acciones}>
                <Boton
                  titulo={`Ítems (${datos.items.filter((x) => x.tipoId === t.id).length})`}
                  variante="secundario"
                  compacto
                  accessibilityLabel={`Ítems de ${t.nombre}`}
                  onPress={() => router.push({ pathname: "/items", params: { tipoId: t.id } })}
                />
                <Boton
                  titulo="Editar"
                  variante="secundario"
                  compacto
                  onPress={() => abrir({ id: t.id, nombre: t.nombre, color: t.color, descripcion: t.descripcion ?? "" })}
                />
                <Boton titulo="Eliminar" variante="peligro" compacto onPress={() => eliminar(t)} />
              </View>
            </View>
          ))}
        </Tarjeta>
      </Seccion>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  item: { paddingBottom: espacio.s },
  separador: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: tono(colores.texto, 0.18) },
  nombreFila: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: espacio.s },
  nombre: { fontWeight: "600" },
  insignia: { backgroundColor: tono(colores.primario, 0.12), borderRadius: radio.s, paddingHorizontal: espacio.s },
  insigniaTexto: { color: colores.primario, fontWeight: "600" },
  punto: { width: espacio.m, height: espacio.m, borderRadius: espacio.m / 2 },
  acciones: { flexDirection: "row", justifyContent: "flex-end", gap: espacio.s },
  colores: { flexDirection: "row", flexWrap: "wrap", gap: espacio.s },
  color: { width: tactil, height: tactil, borderRadius: radio.m, alignItems: "center", justifyContent: "center" },
  colorActivo: { borderWidth: 3, borderColor: colores.texto },
  presionado: { opacity: 0.75 },
});
