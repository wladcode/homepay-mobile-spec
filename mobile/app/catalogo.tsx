import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { useDatos } from "../src/datos/contexto";
import { PALETA_COLORES, type TipoGasto } from "../src/datos/modelo";
import { itemsDeTipo, ordenarTipos } from "../src/logica/calculos";
import { validarEliminarTipo, validarTipo } from "../src/logica/validaciones";
import { Boton, Campo, Etiqueta, Pantalla, Seccion, useEscalaPresionado } from "../src/ui/controles";
import { mostrarDialogo } from "../src/ui/dialogo";
import { Icono } from "../src/ui/Icono";
import { MenuOpciones } from "../src/ui/MenuOpciones";
import { FilaTabla } from "../src/ui/Tabla";
import { Tarjeta } from "../src/ui/Tarjeta";
import { Texto } from "../src/ui/Texto";
import { colores, espacio, radio, tactil, textoSobre } from "../src/ui/tema";

type Formulario = { id?: string; nombre: string; color: string; descripcion: string };

const formularioVacio = (): Formulario => ({ nombre: "", color: PALETA_COLORES[0] ?? colores.tinta, descripcion: "" });

const textoItems = (n: number) => (n === 1 ? "1 ítem" : `${n} ítems`);

/** Muestra de color tocable con la marca en el color de mayor contraste (FR-009). */
const MuestraColor = ({ color, activo, onPress }: { color: string; activo: boolean; onPress: () => void }) => {
  const escala = useEscalaPresionado();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Color ${color}`}
      accessibilityState={{ selected: activo }}
      style={({ pressed }) => [estilos.color, { backgroundColor: color }, activo && estilos.colorActivo, escala(pressed)]}
    >
      {activo ? <Icono nombre="marca" color={textoSobre(color)} /> : null}
    </Pressable>
  );
};

export default function PantallaCatalogo() {
  const { datos, crearTipo, editarTipo, moverTipo, eliminarTipo } = useDatos();
  const [form, setForm] = useState<Formulario | null>(null);
  const [error, setError] = useState<string | undefined>();
  const tipos = ordenarTipos(datos.tipos);
  const editando = form?.id ? datos.tipos.find((t) => t.id === form.id) : undefined;
  // Un color propio que no está en la paleta se muestra como muestra adicional al inicio (data-model §1.2).
  const colorFuera = editando && !PALETA_COLORES.some((c) => c.toUpperCase() === editando.color.toUpperCase()) ? editando.color : null;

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
    mostrarDialogo("Eliminar tipo", `¿Eliminar el tipo "${tipo.nombre}" y sus ${textoItems(numItems)}?`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Eliminar", style: "destructive", onPress: () => eliminarTipo(tipo.id) },
    ]);
  };

  return (
    <Pantalla>
      {form ? (
        <Seccion titulo={form.id ? "Editar tipo" : "Nuevo tipo"}>
          <Tarjeta style={estilos.formulario}>
            <Campo
              etiqueta="Nombre"
              value={form.nombre}
              onChangeText={(nombre) => setForm({ ...form, nombre })}
              editable={!editando?.predeterminado}
              maxLength={60}
              error={error}
              ayuda={editando?.predeterminado ? "El nombre de los tipos predeterminados no se puede cambiar" : undefined}
            />
            <View style={estilos.grupo}>
              <Etiqueta>Color</Etiqueta>
              <View style={estilos.colores}>
                {colorFuera ? <MuestraColor color={colorFuera} activo={form.color === colorFuera} onPress={() => setForm({ ...form, color: colorFuera })} /> : null}
                {PALETA_COLORES.map((c) => (
                  <MuestraColor key={c} color={c} activo={form.color.toUpperCase() === c.toUpperCase()} onPress={() => setForm({ ...form, color: c })} />
                ))}
              </View>
            </View>
            <Campo etiqueta="Descripción (opcional)" value={form.descripcion} onChangeText={(descripcion) => setForm({ ...form, descripcion })} />
          </Tarjeta>
          <Boton titulo="Guardar" onPress={guardar} />
          <Boton titulo="Cancelar" variante="secundario" onPress={() => setForm(null)} />
        </Seccion>
      ) : (
        <Boton titulo="Agregar tipo de gasto" icono="agregar" onPress={() => abrir(formularioVacio())} />
      )}

      <Seccion titulo="Tipos de gasto">
        <Tarjeta>
          {tipos.map((t, i) => {
            const numItems = itemsDeTipo(datos.items, t.id).length;
            return (
              <FilaTabla
                key={t.id}
                ultima={i === tipos.length - 1}
                accessibilityLabel={`${t.nombre}, ${textoItems(numItems)}. Abrir ítems`}
                onPress={() => router.push({ pathname: "/items", params: { tipoId: t.id } })}
              >
                <View style={[estilos.punto, { backgroundColor: t.color }]} />
                <View style={estilos.flex}>
                  <Texto peso="medio">{t.nombre}</Texto>
                  {t.predeterminado ? (
                    <View style={estilos.insignia}>
                      <Texto nivel="etiqueta">Predeterminado</Texto>
                    </View>
                  ) : null}
                  {t.descripcion ? <Texto nivel="secundario">{t.descripcion}</Texto> : null}
                </View>
                <Texto nivel="secundario" cifras>
                  {textoItems(numItems)}
                </Texto>
                <MenuOpciones
                  etiqueta={`Más opciones de ${t.nombre}`}
                  opciones={[
                    { titulo: "Editar", onPress: () => abrir({ id: t.id, nombre: t.nombre, color: t.color, descripcion: t.descripcion ?? "" }) },
                    { titulo: "Subir", deshabilitado: i === 0, onPress: () => moverTipo(t.id, "arriba") },
                    { titulo: "Bajar", deshabilitado: i === tipos.length - 1, onPress: () => moverTipo(t.id, "abajo") },
                    { titulo: "Eliminar", destructivo: true, onPress: () => eliminar(t) },
                  ]}
                />
              </FilaTabla>
            );
          })}
        </Tarjeta>
      </Seccion>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1, gap: espacio[1], alignItems: "flex-start" },
  formulario: { gap: espacio[4] },
  grupo: { gap: espacio[2] },
  insignia: { backgroundColor: colores.superficieHundida, borderRadius: radio.insignia, paddingHorizontal: espacio[2], paddingVertical: espacio[1] },
  punto: { width: espacio[3], height: espacio[3], borderRadius: radio.completo, alignSelf: "flex-start", marginTop: espacio[2] },
  colores: { flexDirection: "row", flexWrap: "wrap", gap: espacio[2] },
  color: { width: tactil, height: tactil, borderRadius: radio.control, alignItems: "center", justifyContent: "center" },
  colorActivo: { borderWidth: 2, borderColor: colores.tinta },
});
