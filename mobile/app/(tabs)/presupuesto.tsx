import { useEffect, useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";

import { useDatos } from "../../src/datos/contexto";
import type { PresupuestoMensual } from "../../src/datos/modelo";
import { ordenarTipos, proyectadoVsReal } from "../../src/logica/calculos";
import { centavosATexto, formatearMonto } from "../../src/logica/dinero";
import { anioActual, conMayuscula, mesId, NOMBRES_MES, nombreMes } from "../../src/logica/fechas";
import { validarPresupuesto, type ErrorPartida, type ErroresPresupuesto, type FormularioPresupuesto, type PartidaTexto } from "../../src/logica/validaciones";
import { Aviso, Nota } from "../../src/ui/Aviso";
import { Boton, BotonIcono, Campo, Chip, FilaChips, MensajeError, Pantalla, Seccion } from "../../src/ui/controles";
import { mostrarDialogo } from "../../src/ui/dialogo";
import { Monto } from "../../src/ui/Monto";
import { SinDatos } from "../../src/ui/SinDatos";
import { CeldaNumero, CeldaPrincipal, EncabezadoTabla, FilaTabla } from "../../src/ui/Tabla";
import { Tarjeta } from "../../src/ui/Tarjeta";
import { Texto } from "../../src/ui/Texto";
import { colores, colorSaldoLibre, espacio } from "../../src/ui/tema";
import { Total } from "../../src/ui/Total";

const mesInicial = (anio: number) => (anio === anioActual() ? new Date().getMonth() + 1 : 1);

const aTexto = (partidas: PresupuestoMensual["ingresos"]): PartidaTexto[] =>
  partidas.map((p) => ({ nombre: p.nombre, montoTexto: centavosATexto(p.monto) }));

const formularioDesde = (mes: string, p: PresupuestoMensual | undefined): FormularioPresupuesto => ({
  mes,
  ingresos: p ? aTexto(p.ingresos) : [{ nombre: "Sueldo", montoTexto: "" }],
  proyectados: p ? Object.fromEntries(Object.entries(p.proyectados).map(([k, v]) => [k, centavosATexto(v)])) : {},
  ahorros: p ? aTexto(p.ahorros) : [],
  inversiones: p ? aTexto(p.inversiones) : [],
});

type ListaPartidas = "ingresos" | "ahorros" | "inversiones";

const EditorPartidas = ({
  titulo,
  partidas,
  errores,
  onCambio,
  nombreNuevo,
}: {
  titulo: string;
  partidas: PartidaTexto[];
  errores?: ErrorPartida[];
  onCambio: (p: PartidaTexto[]) => void;
  nombreNuevo: string;
}) => (
  <Seccion titulo={titulo}>
    <Tarjeta style={{ gap: espacio.m }}>
      {partidas.length === 0 ? <Texto nivel="secundario">Sin partidas</Texto> : null}
      {partidas.map((p, i) => (
        <View key={i} style={estilos.partida}>
          <View style={estilos.flex}>
            <Campo
              etiqueta="Nombre"
              value={p.nombre}
              onChangeText={(nombre) => onCambio(partidas.map((x, j) => (j === i ? { ...x, nombre } : x)))}
              error={errores?.[i]?.nombre}
            />
          </View>
          <View style={estilos.monto}>
            <Campo
              etiqueta="Monto ($)"
              value={p.montoTexto}
              keyboardType="decimal-pad"
              placeholder="0,00"
              onChangeText={(montoTexto) => onCambio(partidas.map((x, j) => (j === i ? { ...x, montoTexto } : x)))}
              error={errores?.[i]?.monto}
            />
          </View>
          <View style={estilos.quitar}>
            <BotonIcono icono="✕" etiqueta={`Quitar ${p.nombre || "partida"}`} onPress={() => onCambio(partidas.filter((_, j) => j !== i))} />
          </View>
        </View>
      ))}
      <Boton titulo="Agregar" variante="secundario" compacto onPress={() => onCambio([...partidas, { nombre: nombreNuevo, montoTexto: "" }])} />
    </Tarjeta>
  </Seccion>
);

export default function PantallaPresupuesto() {
  const { datos, anioSeleccionado, guardarPresupuesto, eliminarPresupuesto } = useDatos();
  const [mesNumero, setMesNumero] = useState(() => mesInicial(anioSeleccionado));
  const [form, setForm] = useState<FormularioPresupuesto | null>(null);
  const [errores, setErrores] = useState<ErroresPresupuesto>({});

  useEffect(() => {
    setMesNumero(mesInicial(anioSeleccionado));
    setForm(null);
  }, [anioSeleccionado]);

  const mes = mesId(anioSeleccionado, mesNumero);
  const resumen = useMemo(() => proyectadoVsReal(datos, mes), [datos, mes]);
  const tipos = useMemo(() => ordenarTipos(datos.tipos), [datos.tipos]);
  const saldoEnVivo = form ? validarPresupuesto(form, anioSeleccionado).saldoLibre : 0;

  const cambiarMes = (n: number) => {
    setMesNumero(n);
    setForm(null);
    setErrores({});
  };

  const editar = () => {
    setForm(formularioDesde(mes, resumen.presupuesto));
    setErrores({});
  };

  const guardar = () => {
    if (!form) return;
    const r = validarPresupuesto(form, anioSeleccionado);
    if (!r.ok) {
      setErrores(r.errores);
      return;
    }
    guardarPresupuesto(r.presupuesto);
    setForm(null);
    setErrores({});
  };

  const cambiarLista = (lista: ListaPartidas) => (partidas: PartidaTexto[]) => form && setForm({ ...form, [lista]: partidas });

  const confirmarEliminar = () =>
    mostrarDialogo("Eliminar presupuesto", `¿Eliminar el presupuesto de ${nombreMes(mes)}?`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Eliminar", style: "destructive", onPress: () => eliminarPresupuesto(mes) },
    ]);

  return (
    <Pantalla>
      <FilaChips>
        {NOMBRES_MES.map((nombre, i) => (
          <Chip key={nombre} titulo={conMayuscula(nombre.slice(0, 3))} activo={mesNumero === i + 1} onPress={() => cambiarMes(i + 1)} />
        ))}
      </FilaChips>
      <Texto nivel="tituloSeccion" accessibilityRole="header" style={estilos.mes}>
        {conMayuscula(nombreMes(mes))}
      </Texto>

      {form ? (
        <>
          <EditorPartidas titulo="Fuentes de ingreso" partidas={form.ingresos} errores={errores.ingresos} onCambio={cambiarLista("ingresos")} nombreNuevo="" />
          <Seccion titulo="Gastos proyectados por tipo">
            <Tarjeta style={{ gap: espacio.m }}>
              {tipos.map((t) => (
                <Campo
                  key={t.id}
                  etiqueta={t.nombre}
                  value={form.proyectados[t.id] ?? ""}
                  keyboardType="decimal-pad"
                  placeholder="0,00"
                  onChangeText={(v) => setForm({ ...form, proyectados: { ...form.proyectados, [t.id]: v } })}
                  error={errores.proyectados?.[t.id]}
                />
              ))}
            </Tarjeta>
          </Seccion>
          <EditorPartidas titulo="Partidas de ahorro" partidas={form.ahorros} errores={errores.ahorros} onCambio={cambiarLista("ahorros")} nombreNuevo="" />
          <EditorPartidas titulo="Partidas de inversión" partidas={form.inversiones} errores={errores.inversiones} onCambio={cambiarLista("inversiones")} nombreNuevo="" />
          <Tarjeta>
            <Total etiqueta="Saldo libre" centavos={saldoEnVivo} color={colorSaldoLibre(saldoEnVivo)} />
            {errores.general ? <MensajeError texto={errores.general} /> : null}
          </Tarjeta>
          <Boton titulo="Guardar presupuesto" onPress={guardar} />
          <Boton titulo="Cancelar" variante="secundario" onPress={() => setForm(null)} />
        </>
      ) : (
        <>
          {resumen.sinPresupuesto ? (
            <>
              <Nota texto="Este mes está sin presupuesto: se muestran solo los gastos reales." />
              <Boton titulo="Crear presupuesto" onPress={editar} />
            </>
          ) : (
            <Boton titulo="Editar presupuesto" onPress={editar} />
          )}

          {resumen.filas.some((f) => f.aviso) ? (
            <Seccion titulo="Avisos">
              {resumen.filas.map((f) => (f.aviso ? <Aviso key={f.tipo.id} aviso={f.aviso} nombreTipo={f.tipo.nombre} /> : null))}
            </Seccion>
          ) : null}

          <Seccion titulo={resumen.sinPresupuesto ? "Gasto real por tipo" : "Proyectado frente a real"}>
            <Tarjeta>
              {resumen.filas.length === 0 ? (
                <SinDatos />
              ) : resumen.sinPresupuesto ? (
                <>
                  <EncabezadoTabla columnas={["Tipo", "Real"]} />
                  {resumen.filas.map((f, i) => (
                    <FilaTabla key={f.tipo.id} ultima={i === resumen.filas.length - 1}>
                      <CeldaPrincipal>
                        <Texto>{f.tipo.nombre}</Texto>
                      </CeldaPrincipal>
                      <CeldaNumero>
                        <Monto centavos={f.real} />
                      </CeldaNumero>
                    </FilaTabla>
                  ))}
                  <Total etiqueta="Total real" centavos={resumen.totales.real} />
                </>
              ) : (
                <>
                  <EncabezadoTabla columnas={["Tipo", "Proyectado", "Real", "Diferencia"]} />
                  {resumen.filas.map((f, i) => (
                    <FilaTabla key={f.tipo.id} ultima={i === resumen.filas.length - 1}>
                      <CeldaPrincipal>
                        <Texto>{f.tipo.nombre}</Texto>
                      </CeldaPrincipal>
                      <CeldaNumero>
                        <Monto centavos={f.proyectado ?? 0} />
                      </CeldaNumero>
                      <CeldaNumero>
                        <Monto centavos={f.real} />
                      </CeldaNumero>
                      <CeldaNumero>
                        <Monto centavos={f.diferencia} />
                      </CeldaNumero>
                    </FilaTabla>
                  ))}
                  <Total
                    etiqueta="Total proyectado"
                    centavos={resumen.totales.proyectado}
                    detalle={`Real ${formatearMonto(resumen.totales.real)} · Diferencia ${formatearMonto(resumen.totales.diferencia)}`}
                  />
                </>
              )}
            </Tarjeta>
          </Seccion>

          {resumen.presupuesto ? (
            <Seccion titulo="Ingresos, ahorros e inversiones">
              <Tarjeta>
                {(
                  [
                    ["Ingresos", resumen.presupuesto.ingresos],
                    ["Ahorros", resumen.presupuesto.ahorros],
                    ["Inversiones", resumen.presupuesto.inversiones],
                  ] as const
                ).map(([titulo, partidas]) =>
                  partidas.map((p, i) => (
                    <FilaTabla key={`${titulo}-${i}`}>
                      <CeldaPrincipal>
                        <Texto>{p.nombre}</Texto>
                        <Texto nivel="secundario">{titulo}</Texto>
                      </CeldaPrincipal>
                      <CeldaNumero>
                        <Monto centavos={p.monto} />
                      </CeldaNumero>
                    </FilaTabla>
                  )),
                )}
                <Total etiqueta="Saldo libre" centavos={resumen.saldoLibre ?? 0} color={colorSaldoLibre(resumen.saldoLibre ?? 0)} />
              </Tarjeta>
              <Boton titulo="Eliminar presupuesto" variante="peligro" onPress={confirmarEliminar} />
            </Seccion>
          ) : null}
        </>
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1, minWidth: 120 },
  mes: { color: colores.texto, marginTop: espacio.s },
  partida: { flexDirection: "row", alignItems: "flex-start", gap: espacio.s, flexWrap: "wrap" },
  monto: { width: 120 },
  quitar: { paddingTop: espacio.l },
});
