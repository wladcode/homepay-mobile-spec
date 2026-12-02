import { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";

import { useDatos } from "../../src/datos/contexto";
import { exportarExcel } from "../../src/exportar/excel";
import { esNumerica, signoCelda, textoCelda } from "../../src/exportar/formato";
import { exportarPdf } from "../../src/exportar/pdf";
import { ordenarTipos, type FiltroReposicion } from "../../src/logica/calculos";
import { anioActual, conMayuscula, formatearFechaLarga, hoy, mesId, sumarDias } from "../../src/logica/fechas";
import { resumenFiltros } from "../../src/logica/filtros";
import { generarReporte, type Celda, type FormatoColumna, type Periodo, type TipoReporte } from "../../src/logica/reportes";
import { Boton, BotonIcono, Chip, Etiqueta, FilaChips, Pantalla, Seccion } from "../../src/ui/controles";
import { mostrarDialogo } from "../../src/ui/dialogo";
import { EstadoVacio, MENSAJE_SIN_DATOS } from "../../src/ui/EstadoVacio";
import { FiltrosPlegables } from "../../src/ui/FiltrosPlegables";
import { Segmentado } from "../../src/ui/Segmentado";
import { FilaTabla } from "../../src/ui/Tabla";
import { Tarjeta } from "../../src/ui/Tarjeta";
import { Texto } from "../../src/ui/Texto";
import { colores, espacio } from "../../src/ui/tema";
import { TiraMeses } from "../../src/ui/TiraMeses";

type TipoPeriodo = Periodo["tipo"];

const PERIODOS: { valor: TipoPeriodo; titulo: string }[] = [
  { valor: "dia", titulo: "Día" },
  { valor: "semana", titulo: "Semana" },
  { valor: "mes", titulo: "Mes" },
  { valor: "rango", titulo: "Rango de meses" },
  { valor: "anio", titulo: "Año" },
];

/** Nombres cortos del segmentado (FR-036); el título completo sigue en la vista previa y los exportados. */
const TIPOS_REPORTE: { valor: TipoReporte; titulo: string }[] = [
  { valor: "resumen", titulo: "Resumen" },
  { valor: "comparativa", titulo: "Comparativa" },
  { valor: "detalle", titulo: "Detalle" },
];

const REPOSICION: { valor: FiltroReposicion; titulo: string }[] = [
  { valor: "todos", titulo: "Todos" },
  { valor: "solo-gastos", titulo: "Solo gastos" },
  { valor: "solo-reposiciones", titulo: "Solo reposiciones" },
];

const ultimaFecha = (anio: number) => (anio === anioActual() ? hoy() : `${anio}-12-31`);
const mesActual = (anio: number) => (anio === anioActual() ? new Date().getMonth() + 1 : 12);

const colorCelda = (valor: Celda, formato: FormatoColumna, total: boolean): string => {
  const signo = signoCelda(valor, formato);
  if (signo === "baja") return colores.exito;
  if (signo) return colores.error;
  return colores.tinta;
};

const SelectorMes = ({ etiqueta, anio, valor, onCambio }: { etiqueta: string; anio: number; valor: number; onCambio: (m: number) => void }) => (
  <View style={estilos.grupo}>
    <Etiqueta>{etiqueta}</Etiqueta>
    <TiraMeses anio={anio} seleccion={mesId(anio, valor)} etiqueta={etiqueta} onCambio={(m) => onCambio(Number(m.slice(5, 7)))} />
  </View>
);

export default function PantallaReportes() {
  const { datos, anioSeleccionado } = useDatos();
  const [tipoReporte, setTipoReporte] = useState<TipoReporte>("resumen");
  const [tipoPeriodo, setTipoPeriodo] = useState<TipoPeriodo>("mes");
  const [fecha, setFecha] = useState(() => ultimaFecha(anioSeleccionado));
  const [mes, setMes] = useState(() => mesActual(anioSeleccionado));
  const [desde, setDesde] = useState(1);
  const [hasta, setHasta] = useState(() => mesActual(anioSeleccionado));
  const [tipoIds, setTipoIds] = useState<string[] | "todos">("todos");
  const [reposicion, setReposicion] = useState<FiltroReposicion>("todos");
  const [exportando, setExportando] = useState<"pdf" | "xlsx" | null>(null);

  // Al cambiar de año se reinicia la selección (se ajusta durante el render, sin efecto).
  const [anioPrevio, setAnioPrevio] = useState(anioSeleccionado);
  if (anioPrevio !== anioSeleccionado) {
    setAnioPrevio(anioSeleccionado);
    setFecha(ultimaFecha(anioSeleccionado));
    setMes(mesActual(anioSeleccionado));
    setDesde(1);
    setHasta(mesActual(anioSeleccionado));
  }

  const periodo: Periodo = useMemo(() => {
    switch (tipoPeriodo) {
      case "dia":
        return { tipo: "dia", fecha };
      case "semana":
        return { tipo: "semana", fecha };
      case "mes":
        return { tipo: "mes", mes: mesId(anioSeleccionado, mes) };
      case "rango":
        return { tipo: "rango", desde: mesId(anioSeleccionado, desde), hasta: mesId(anioSeleccionado, hasta) };
      case "anio":
        return { tipo: "anio" };
    }
  }, [tipoPeriodo, fecha, mes, desde, hasta, anioSeleccionado]);

  const reporte = useMemo(
    () => generarReporte(tipoReporte, datos, { anio: anioSeleccionado, periodo, tipoIds, reposicion }),
    [tipoReporte, datos, anioSeleccionado, periodo, tipoIds, reposicion],
  );

  const tipos = ordenarTipos(datos.tipos);
  const alternarTipo = (id: string) =>
    setTipoIds((actual) => {
      const lista = actual === "todos" ? [] : actual;
      const nueva = lista.includes(id) ? lista.filter((x) => x !== id) : [...lista, id];
      return nueva.length === 0 ? "todos" : nueva;
    });

  const moverFecha = (dias: number) => {
    const nueva = sumarDias(fecha, dias);
    if (nueva >= `${anioSeleccionado}-01-01` && nueva <= ultimaFecha(anioSeleccionado)) setFecha(nueva);
  };

  const exportar = async (formato: "pdf" | "xlsx") => {
    if (reporte.vacio) {
      mostrarDialogo("Sin datos", MENSAJE_SIN_DATOS);
      return;
    }
    setExportando(formato);
    try {
      if (formato === "pdf") await exportarPdf(reporte);
      else await exportarExcel(reporte);
    } catch {
      mostrarDialogo("No se pudo exportar", "Ocurrió un problema al generar el archivo. Intenta de nuevo.");
    } finally {
      setExportando(null);
    }
  };

  const filtros = resumenFiltros({ periodo, anio: anioSeleccionado, tipoIds, reposicion }, datos.tipos);
  const [titulo, ...meta] = reporte.encabezado;
  const filasVista = reporte.filaTotal ? [...reporte.filas, reporte.filaTotal] : reporte.filas;

  return (
    <Pantalla>
      <Segmentado opciones={TIPOS_REPORTE} valor={tipoReporte} onCambio={setTipoReporte} etiqueta="Tipo de reporte" />

      <FiltrosPlegables resumen={filtros.texto} hayFiltroActivo={filtros.hayFiltroActivo}>
        <Etiqueta>Periodo</Etiqueta>
        <Segmentado opciones={PERIODOS} valor={tipoPeriodo} onCambio={setTipoPeriodo} etiqueta="Periodo" />
        {tipoPeriodo === "dia" || tipoPeriodo === "semana" ? (
          <View style={estilos.navegacion}>
            <BotonIcono
              icono="anterior"
              etiqueta={tipoPeriodo === "dia" ? "Día anterior" : "Semana anterior"}
              onPress={() => moverFecha(tipoPeriodo === "dia" ? -1 : -7)}
            />
            <Texto peso="medio" style={estilos.fecha}>
              {conMayuscula(formatearFechaLarga(fecha))}
            </Texto>
            <BotonIcono
              icono="siguiente"
              etiqueta={tipoPeriodo === "dia" ? "Día siguiente" : "Semana siguiente"}
              onPress={() => moverFecha(tipoPeriodo === "dia" ? 1 : 7)}
            />
          </View>
        ) : null}
        {tipoPeriodo === "mes" ? <SelectorMes etiqueta="Mes" anio={anioSeleccionado} valor={mes} onCambio={setMes} /> : null}
        {tipoPeriodo === "rango" ? (
          <>
            <SelectorMes etiqueta="Desde" anio={anioSeleccionado} valor={desde} onCambio={setDesde} />
            <SelectorMes etiqueta="Hasta" anio={anioSeleccionado} valor={hasta} onCambio={setHasta} />
          </>
        ) : null}

        <Etiqueta>Tipo</Etiqueta>
        <FilaChips>
          <Chip titulo="Todos" activo={tipoIds === "todos"} onPress={() => setTipoIds("todos")} />
          {tipos.map((t) => (
            <Chip key={t.id} titulo={t.nombre} color={t.color} activo={tipoIds !== "todos" && tipoIds.includes(t.id)} onPress={() => alternarTipo(t.id)} />
          ))}
        </FilaChips>

        <Etiqueta>Reposición</Etiqueta>
        <FilaChips>
          {REPOSICION.map((r) => (
            <Chip key={r.valor} titulo={r.titulo} activo={reposicion === r.valor} onPress={() => setReposicion(r.valor)} />
          ))}
        </FilaChips>
      </FiltrosPlegables>

      <Seccion titulo="Vista previa">
        <Tarjeta>
          <Texto nivel="tituloSeccion">{titulo}</Texto>
          <Texto nivel="secundario">{meta.join(" · ")}</Texto>
          {reporte.vacio ? (
            <EstadoVacio texto={MENSAJE_SIN_DATOS} icono="vacio-lista" />
          ) : (
            filasVista.map((fila, i) => {
              const esTotal = reporte.filaTotal !== null && i === filasVista.length - 1;
              return (
                <FilaTabla key={i} ultima={i === filasVista.length - 1}>
                  <View style={[estilos.flex, esTotal && estilos.total]}>
                    {fila.map((valor, c) => {
                      const formato = reporte.formatos[c] ?? "texto";
                      const textoValor = textoCelda(valor, formato);
                      if (c === 0) {
                        return (
                          <Texto key={c} peso="medio">
                            {textoValor}
                          </Texto>
                        );
                      }
                      return (
                        <View key={c} style={estilos.linea}>
                          <Texto nivel="secundario" style={estilos.flex}>
                            {reporte.columnas[c]}
                          </Texto>
                          <Texto
                            cifras={esNumerica(formato)}
                            peso={esTotal ? "fuerte" : undefined}
                            style={[esNumerica(formato) && estilos.numero, { color: colorCelda(valor, formato, esTotal), flexShrink: 1 }]}
                          >
                            {textoValor}
                          </Texto>
                        </View>
                      );
                    })}
                  </View>
                </FilaTabla>
              );
            })
          )}
        </Tarjeta>
      </Seccion>

      <Boton titulo="Exportar PDF" onPress={() => exportar("pdf")} deshabilitado={exportando !== null && exportando !== "pdf"} cargando={exportando === "pdf"} />
      <Boton
        titulo="Exportar Excel"
        variante="secundario"
        onPress={() => exportar("xlsx")}
        deshabilitado={exportando !== null && exportando !== "xlsx"}
        cargando={exportando === "xlsx"}
      />
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  grupo: { gap: espacio[2] },
  navegacion: { flexDirection: "row", alignItems: "center", gap: espacio[1] },
  fecha: { flex: 1, textAlign: "center" },
  total: { borderTopWidth: 1, borderTopColor: colores.borde, paddingTop: espacio[2] },
  linea: { flexDirection: "row", alignItems: "center", gap: espacio[2] },
  numero: { textAlign: "right" },
});
