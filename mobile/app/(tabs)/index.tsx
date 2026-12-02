import { router } from "expo-router";
import { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";

import { useDatos } from "../../src/datos/contexto";
import { filtrarGastos, ordenarTipos, resumenDia, type FiltroReposicion } from "../../src/logica/calculos";
import { formatearMonto } from "../../src/logica/dinero";
import { anioActual, conMayuscula, formatearFechaLarga, hoy, sumarDias } from "../../src/logica/fechas";
import { resumenFiltros } from "../../src/logica/filtros";
import { CifraProtagonista } from "../../src/ui/CifraProtagonista";
import { Boton, BotonIcono, Chip, Etiqueta, FilaChips, Pantalla, Seccion } from "../../src/ui/controles";
import { mostrarDialogo } from "../../src/ui/dialogo";
import { EstadoVacio, MENSAJE_DIA_VACIO, MENSAJE_SIN_DATOS } from "../../src/ui/EstadoVacio";
import { FiltrosPlegables } from "../../src/ui/FiltrosPlegables";
import { Monto } from "../../src/ui/Monto";
import { CeldaNumero, CeldaPrincipal, EncabezadoTabla, FilaTabla } from "../../src/ui/Tabla";
import { Tarjeta } from "../../src/ui/Tarjeta";
import { Texto } from "../../src/ui/Texto";
import { colores, espacio, radio } from "../../src/ui/tema";

const MENSAJE_CONFIRMAR_CATALOGO = "Antes de registrar gastos debes revisar y confirmar el catálogo de tipos de gasto";

const fechaInicial = (anio: number): string => (anio === anioActual() ? hoy() : `${anio}-12-31`);

const OPCIONES_REPOSICION: { valor: FiltroReposicion; titulo: string }[] = [
  { valor: "todos", titulo: "Todos" },
  { valor: "solo-gastos", titulo: "Solo gastos" },
  { valor: "solo-reposiciones", titulo: "Solo reposiciones" },
];

export default function PantallaDia() {
  const { datos, anioSeleccionado, eliminarGasto } = useDatos();
  const [fecha, setFecha] = useState(() => fechaInicial(anioSeleccionado));
  const [tipoFiltro, setTipoFiltro] = useState<string | null>(null);
  const [reposicion, setReposicion] = useState<FiltroReposicion>("todos");

  // Al cambiar de año se reinicia la selección (se ajusta durante el render, sin efecto).
  const [anioPrevio, setAnioPrevio] = useState(anioSeleccionado);
  if (anioPrevio !== anioSeleccionado) {
    setAnioPrevio(anioSeleccionado);
    setFecha(fechaInicial(anioSeleccionado));
  }

  const tipos = useMemo(() => ordenarTipos(datos.tipos), [datos.tipos]);
  const nombres = useMemo(() => new Map(datos.tipos.map((t) => [t.id, t])), [datos.tipos]);
  const resumen = useMemo(() => resumenDia(datos.gastos, datos.tipos, fecha), [datos.gastos, datos.tipos, fecha]);
  const registros = useMemo(
    () =>
      filtrarGastos(datos.gastos, { desde: fecha, hasta: fecha, tipoIds: tipoFiltro ? [tipoFiltro] : undefined, reposicion }).sort((a, b) =>
        a.modificado.localeCompare(b.modificado),
      ),
    [datos.gastos, fecha, tipoFiltro, reposicion],
  );
  const filtros = resumenFiltros({ tipoIds: tipoFiltro ? [tipoFiltro] : "todos", reposicion }, datos.tipos);
  const diaVacio = resumen.filas.length === 0;

  const limiteFin = anioSeleccionado === anioActual() ? hoy() : `${anioSeleccionado}-12-31`;
  const puedeAtras = fecha > `${anioSeleccionado}-01-01`;
  const puedeAdelante = fecha < limiteFin;

  const agregar = () => {
    if (!datos.catalogoConfirmado) {
      mostrarDialogo("Confirma el catálogo", MENSAJE_CONFIRMAR_CATALOGO, [
        { text: "Cancelar", style: "cancel" },
        { text: "Revisar catálogo", onPress: () => router.push("/confirmar-catalogo") },
      ]);
      return;
    }
    router.push({ pathname: "/gasto", params: { fecha } });
  };

  const confirmarEliminar = (id: string, monto: number) =>
    mostrarDialogo("Eliminar gasto", `¿Eliminar este gasto de ${formatearMonto(monto)}?`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Eliminar", style: "destructive", onPress: () => eliminarGasto(id) },
    ]);

  return (
    <Pantalla pie={<Boton titulo="Agregar gasto" icono="agregar" onPress={agregar} />}>
      <View style={estilos.navegacion}>
        <BotonIcono icono="anterior" etiqueta="Día anterior" deshabilitado={!puedeAtras} onPress={() => setFecha(sumarDias(fecha, -1))} />
        <Texto nivel="tituloSeccion" style={estilos.fecha} accessibilityRole="header">
          {conMayuscula(formatearFechaLarga(fecha))}
        </Texto>
        <BotonIcono icono="siguiente" etiqueta="Día siguiente" deshabilitado={!puedeAdelante} onPress={() => setFecha(sumarDias(fecha, 1))} />
      </View>
      {anioSeleccionado === anioActual() && fecha !== hoy() ? <Boton titulo="Hoy" variante="secundario" onPress={() => setFecha(hoy())} /> : null}

      <CifraProtagonista
        rotulo="Total del día"
        centavos={resumen.totales.totalGastos}
        detalle={
          diaVacio
            ? undefined
            : `${resumen.totales.numGastos} gastos · ${resumen.totales.numReposiciones} reposiciones (${formatearMonto(resumen.totales.montoReposiciones)})`
        }
      />

      {diaVacio ? (
        <EstadoVacio texto={MENSAJE_DIA_VACIO} icono="vacio-dia" />
      ) : (
        <>
          <Seccion titulo="Resumen del día">
            <Tarjeta>
              <EncabezadoTabla columnas={["Tipo", "Total"]} />
              {resumen.filas.map((f, i) => (
                <FilaTabla key={f.tipo.id} ultima={i === resumen.filas.length - 1}>
                  <CeldaPrincipal>
                    <View style={estilos.tipo}>
                      <View style={[estilos.punto, { backgroundColor: f.tipo.color }]} />
                      <Texto style={estilos.flex}>{f.tipo.nombre}</Texto>
                    </View>
                    <Texto nivel="secundario">
                      {f.numGastos} {f.numGastos === 1 ? "gasto" : "gastos"} · {f.numReposiciones}{" "}
                      {f.numReposiciones === 1 ? "reposición" : "reposiciones"}
                      {f.numReposiciones > 0 ? ` (${formatearMonto(f.montoReposiciones)})` : ""}
                    </Texto>
                  </CeldaPrincipal>
                  <CeldaNumero>
                    <Monto centavos={f.totalGastos} />
                  </CeldaNumero>
                </FilaTabla>
              ))}
            </Tarjeta>
          </Seccion>

          <Seccion titulo="Registros">
            <FiltrosPlegables resumen={filtros.texto} hayFiltroActivo={filtros.hayFiltroActivo}>
              <Etiqueta>Tipo</Etiqueta>
              <FilaChips>
                <Chip titulo="Todos" activo={tipoFiltro === null} onPress={() => setTipoFiltro(null)} />
                {tipos.map((t) => (
                  <Chip key={t.id} titulo={t.nombre} color={t.color} activo={tipoFiltro === t.id} onPress={() => setTipoFiltro(t.id)} />
                ))}
              </FilaChips>
              <Etiqueta>Reposición</Etiqueta>
              <FilaChips>
                {OPCIONES_REPOSICION.map((o) => (
                  <Chip key={o.valor} titulo={o.titulo} activo={reposicion === o.valor} onPress={() => setReposicion(o.valor)} />
                ))}
              </FilaChips>
            </FiltrosPlegables>
            <Tarjeta>
              {registros.length === 0 ? (
                <EstadoVacio texto={MENSAJE_SIN_DATOS} icono="vacio-lista" />
              ) : (
                registros.map((g, i) => {
                  const tipo = nombres.get(g.tipoId);
                  return (
                    <View key={g.id} style={[estilos.registro, i < registros.length - 1 && estilos.separador]}>
                      <FilaTabla
                        ultima
                        onPress={() => router.push({ pathname: "/gasto", params: { id: g.id } })}
                        accessibilityLabel={`Editar gasto de ${formatearMonto(g.monto)}, ${tipo?.nombre ?? ""}${g.reposicion ? ", reposición" : ""}`}
                      >
                        <CeldaPrincipal>
                          <View style={estilos.tipo}>
                            <View style={[estilos.punto, { backgroundColor: tipo?.color ?? colores.tintaSecundaria }]} />
                            <Texto style={estilos.flex}>{tipo?.nombre ?? ""}</Texto>
                            {g.reposicion ? (
                              <View style={estilos.insignia}>
                                <Texto nivel="etiqueta">Reposición</Texto>
                              </View>
                            ) : null}
                          </View>
                          {g.descripcion ? <Texto nivel="secundario">{g.descripcion}</Texto> : null}
                        </CeldaPrincipal>
                        <CeldaNumero>
                          <Monto centavos={g.monto} />
                        </CeldaNumero>
                      </FilaTabla>
                      <Boton
                        titulo="Eliminar"
                        variante="destructivo"
                        compacto
                        accessibilityLabel={`Eliminar gasto de ${formatearMonto(g.monto)}`}
                        onPress={() => confirmarEliminar(g.id, g.monto)}
                        style={estilos.eliminar}
                      />
                    </View>
                  );
                })
              )}
            </Tarjeta>
          </Seccion>
        </>
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  navegacion: { flexDirection: "row", alignItems: "center", gap: espacio[1] },
  fecha: { flex: 1, textAlign: "center" },
  tipo: { flexDirection: "row", alignItems: "center", gap: espacio[2], flexWrap: "wrap" },
  punto: { width: espacio[3], height: espacio[3], borderRadius: radio.completo },
  registro: { paddingBottom: espacio[1] },
  separador: { borderBottomWidth: 1, borderBottomColor: colores.borde },
  eliminar: { alignSelf: "flex-end" },
  insignia: { backgroundColor: colores.superficieHundida, borderRadius: radio.insignia, paddingHorizontal: espacio[2], paddingVertical: espacio[1] },
});
