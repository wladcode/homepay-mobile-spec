import { Redirect, router, Stack, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { View } from "react-native";

import { useDatos } from "../src/datos/contexto";
import { ordenarTipos } from "../src/logica/calculos";
import { centavosATexto } from "../src/logica/dinero";
import { anioActual, esFechaValida, hoy, sumarDias } from "../src/logica/fechas";
import { validarGasto, type ErroresGasto } from "../src/logica/validaciones";
import { Boton, BotonIcono, Campo, Chip, Etiqueta, Fila, FilaChips, Interruptor, MensajeError, Pantalla } from "../src/ui/controles";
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
  const [descripcion, setDescripcion] = useState(existente?.descripcion ?? "");
  const [reposicion, setReposicion] = useState(existente?.reposicion ?? false);
  const [errores, setErrores] = useState<ErroresGasto>({});

  const tipos = useMemo(() => ordenarTipos(datos.tipos), [datos.tipos]);

  if (!datos.catalogoConfirmado) return <Redirect href="/confirmar-catalogo" />;

  const guardar = () => {
    const r = validarGasto({ montoTexto, fecha, tipoId }, { anioSeleccionado, hoy: hoy(), tipos: datos.tipos });
    if (!r.ok) {
      setErrores(r.errores);
      return;
    }
    const gasto = { fecha, monto: r.monto, tipoId, descripcion: descripcion.trim() || undefined, reposicion };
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
      <Tarjeta style={{ gap: espacio.l }}>
        <View style={{ gap: espacio.xs }}>
          <Campo etiqueta="Fecha (AAAA-MM-DD)" value={fecha} onChangeText={setFecha} error={errores.fecha} autoCorrect={false} maxLength={10} />
          <Fila>
            <BotonIcono icono="◀" etiqueta="Día anterior" onPress={() => moverFecha(-1)} />
            <BotonIcono icono="▶" etiqueta="Día siguiente" onPress={() => moverFecha(1)} />
            <Boton titulo="Hoy" variante="secundario" compacto onPress={() => setFecha(hoy())} />
          </Fila>
        </View>
        <Campo etiqueta="Monto ($)" value={montoTexto} onChangeText={setMontoTexto} keyboardType="decimal-pad" placeholder="0,00" error={errores.monto} />
        <View style={{ gap: espacio.xs }}>
          <Etiqueta>Tipo</Etiqueta>
          <FilaChips>
            {tipos.map((t) => (
              <Chip key={t.id} titulo={t.nombre} color={t.color} activo={tipoId === t.id} onPress={() => setTipoId(t.id)} />
            ))}
          </FilaChips>
          {errores.tipo ? <MensajeError texto={errores.tipo} /> : null}
        </View>
        <Campo etiqueta="Descripción (opcional)" value={descripcion} onChangeText={setDescripcion} />
        <Interruptor etiqueta="Es una reposición" valor={reposicion} onCambio={setReposicion} />
      </Tarjeta>
      <Boton titulo="Guardar" onPress={guardar} />
      <Boton titulo="Cancelar" variante="secundario" onPress={() => router.back()} />
    </Pantalla>
  );
}
