import { Redirect, router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { useDatos } from "../src/datos/contexto";
import { centavosATexto } from "../src/logica/dinero";
import { anioActual, esFechaValida, hoy, sumarDias } from "../src/logica/fechas";
import { validarGasto, type ErroresGasto } from "../src/logica/validaciones";
import { Boton, BotonIcono, Campo, Fila, Interruptor, Pantalla } from "../src/ui/controles";
import { SelectorItem } from "../src/ui/SelectorItem";
import { Tarjeta } from "../src/ui/Tarjeta";
import { espacio } from "../src/ui/tema";

const primerValor = (v: string | string[] | undefined): string | undefined => (Array.isArray(v) ? v[0] : v);

export default function PantallaGasto() {
  const { datos, anioSeleccionado, agregarGasto, editarGasto } = useDatos();
  const params = useLocalSearchParams<{ id?: string; fecha?: string }>();
  const id = primerValor(params.id);
  const existente = id ? datos.gastos.find((g) => g.id === id) : undefined;
  const fechaParam = primerValor(params.fecha);

  const [fecha, setFecha] = useState(
    existente?.fecha ?? (fechaParam && esFechaValida(fechaParam) ? fechaParam : anioSeleccionado === anioActual() ? hoy() : `${anioSeleccionado}-12-31`),
  );
  const [montoTexto, setMontoTexto] = useState(existente ? centavosATexto(existente.monto) : "");
  const [tipoId, setTipoId] = useState(existente?.tipoId ?? "");
  // Un gasto antiguo sin ítem abre con su categoría y el ítem vacío (FR-020).
  const [itemId, setItemId] = useState(existente?.itemId ?? "");
  const [descripcion, setDescripcion] = useState(existente?.descripcion ?? "");
  const [reposicion, setReposicion] = useState(existente?.reposicion ?? false);
  const [errores, setErrores] = useState<ErroresGasto>({});

  if (!datos.catalogoConfirmado) return <Redirect href="/confirmar-catalogo" />;

  const guardar = () => {
    const r = validarGasto(
      { montoTexto, fecha, tipoId, itemId },
      { anioSeleccionado, hoy: hoy(), tipos: datos.tipos, items: datos.items },
    );
    if (!r.ok) {
      setErrores(r.errores);
      return;
    }
    const gasto = { fecha, monto: r.monto, tipoId, itemId, descripcion: descripcion.trim() || undefined, reposicion };
    if (existente) editarGasto(existente.id, gasto);
    else agregarGasto(gasto);
    router.back();
  };

  const moverFecha = (dias: number) => {
    if (esFechaValida(fecha)) setFecha(sumarDias(fecha, dias));
  };

  return (
    <Pantalla>
      <Stack.Screen options={{ title: existente ? "Editar gasto" : "Nuevo gasto" }} />
      <Tarjeta style={{ gap: espacio[4] }}>
        <View style={{ gap: espacio[2] }}>
          <Campo etiqueta="Fecha (AAAA-MM-DD)" value={fecha} onChangeText={setFecha} error={errores.fecha} autoCorrect={false} maxLength={10} />
          <Fila>
            <BotonIcono icono="anterior" etiqueta="Día anterior" onPress={() => moverFecha(-1)} />
            <BotonIcono icono="siguiente" etiqueta="Día siguiente" onPress={() => moverFecha(1)} />
            <Boton titulo="Hoy" variante="secundario" compacto onPress={() => setFecha(hoy())} />
          </Fila>
        </View>
        <Campo etiqueta="Monto ($)" value={montoTexto} onChangeText={setMontoTexto} keyboardType="decimal-pad" placeholder="0,00" error={errores.monto} />
        <SelectorItem
          tipos={datos.tipos}
          items={datos.items}
          tipoId={tipoId}
          itemId={itemId}
          onCambiar={(nuevoTipoId, nuevoItemId) => {
            setTipoId(nuevoTipoId);
            setItemId(nuevoItemId);
          }}
          error={errores.tipo}
        />
        <Campo etiqueta="Descripción (opcional)" value={descripcion} onChangeText={setDescripcion} />
        <Interruptor etiqueta="Es una reposición" valor={reposicion} onCambio={setReposicion} />
      </Tarjeta>
      <Boton titulo="Guardar" onPress={guardar} />
      <Boton titulo="Cancelar" variante="secundario" onPress={() => router.back()} />
    </Pantalla>
  );
}
