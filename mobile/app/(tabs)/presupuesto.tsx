import { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";

import { useDatos } from "../../src/datos/contexto";
import type { PresupuestoMensual } from "../../src/datos/modelo";
import { avancePresupuesto, ordenarTipos, proyectadoVsReal } from "../../src/logica/calculos";
import { centavosATexto, formatearMonto } from "../../src/logica/dinero";
import { anioActual, conMayuscula, mesId, NOMBRES_MES, nombreMes } from "../../src/logica/fechas";
import { TiraMeses } from "../../src/ui/TiraMeses";
import { validarPresupuesto, type ErrorPartida, type ErroresPresupuesto, type FormularioPresupuesto, type PartidaTexto } from "../../src/logica/validaciones";
import { Aviso, AvisoPresupuesto } from "../../src/ui/Aviso";
import { BarraAvance } from "../../src/ui/BarraAvance";
import { CifraProtagonista } from "../../src/ui/CifraProtagonista";
import { Boton, BotonIcono, Campo, MensajeError, Pantalla, Seccion } from "../../src/ui/controles";
import { mostrarDialogo } from "../../src/ui/dialogo";
import { EstadoVacio, MENSAJE_SIN_DATOS } from "../../src/ui/EstadoVacio";
import { Monto } from "../../src/ui/Monto";
import { CeldaNumero, CeldaPrincipal, EncabezadoTabla, FilaTabla } from "../../src/ui/Tabla";
import { Tarjeta } from "../../src/ui/Tarjeta";
import { Texto } from "../../src/ui/Texto";
import { colorSaldoLibre, espacio } from "../../src/ui/tema";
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
    <Tarjeta style={estilos.formulario}>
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
            <BotonIcono icono="cerrar" etiqueta={`Quitar ${p.nombre || "partida"}`} onPress={() => onCambio(partidas.filter((_, j) => j !== i))} />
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

  // Al cambiar de año se reinicia la selección (se ajusta durante el render, sin efecto).
  const [anioPrevio, setAnioPrevio] = useState(anioSeleccionado);
  if (anioPrevio !== anioSeleccionado) {
    setAnioPrevio(anioSeleccionado);
    setMesNumero(mesInicial(anioSeleccionado));
    setForm(null);
  }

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
      <TiraMeses anio={anioSeleccionado} seleccion={mes} etiqueta="Mes" onCambio={(m) => cambiarMes(Number(m.slice(5, 7)))} />
      <Texto nivel="tituloSeccion" accessibilityRole="header">
        {conMayuscula(nombreMes(mes))}
      </Texto>

      {form ? (
        <>
          <EditorPartidas titulo="Fuentes de ingreso" partidas={form.ingresos} errores={errores.ingresos} onCambio={cambiarLista("ingresos")} nombreNuevo="" />
          <Seccion titulo="Gastos proyectados por tipo">
            <Tarjeta style={estilos.formulario}>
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
          <CifraProtagonista rotulo="Total real" centavos={resumen.totales.real}>
            <BarraAvance
              avance={resumen.sinPresupuesto ? null : avancePresupuesto(resumen.totales.real, resumen.totales.proyectado)}
              nombreMes={NOMBRES_MES[mesNumero - 1] ?? ""}
            />
          </CifraProtagonista>
          {resumen.sinPresupuesto ? (
            <>
              <Aviso tipo="informativo" texto="Este mes está sin presupuesto: se muestran solo los gastos reales." />
              <Boton titulo="Crear presupuesto" onPress={editar} />
            </>
          ) : (
            <Boton titulo="Editar presupuesto" onPress={editar} />
          )}

          {resumen.filas.some((f) => f.aviso) ? (
            <Seccion titulo="Avisos">
              {resumen.filas.map((f) => (f.aviso ? <AvisoPresupuesto key={f.tipo.id} aviso={f.aviso} nombreTipo={f.tipo.nombre} /> : null))}
            </Seccion>
          ) : null}

          <Seccion titulo={resumen.sinPresupuesto ? "Gasto real por tipo" : "Proyectado frente a real"}>
            <Tarjeta>
              {resumen.filas.length === 0 ? (
                <EstadoVacio texto={MENSAJE_SIN_DATOS} icono="vacio-grafico" />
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
                    detalle={`Diferencia ${formatearMonto(resumen.totales.diferencia)}`}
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
              <Boton titulo="Eliminar presupuesto" variante="destructivo" onPress={confirmarEliminar} />
            </Seccion>
          ) : null}
        </>
      )}
    </Pantalla>
  );
}

const ANCHO_MONTO = 120;

const estilos = StyleSheet.create({
  flex: { flex: 1, minWidth: ANCHO_MONTO },
  formulario: { gap: espacio[4] },
  partida: { flexDirection: "row", alignItems: "flex-start", gap: espacio[2], flexWrap: "wrap" },
  monto: { width: ANCHO_MONTO },
  quitar: { paddingTop: espacio[6] },
});
