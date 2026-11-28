import { useEffect, useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";

import { useDatos } from "../../src/datos/contexto";
import { exportarExcel } from "../../src/exportar/excel";
import { esNumerica, signoCelda, textoCelda } from "../../src/exportar/formato";
import { exportarPdf } from "../../src/exportar/pdf";
import { ordenarTipos, type FiltroReposicion } from "../../src/logica/calculos";
import { anioActual, conMayuscula, formatearFechaLarga, hoy, mesId, NOMBRES_MES, sumarDias } from "../../src/logica/fechas";
import { generarReporte, TITULOS_REPORTE, type Celda, type FormatoColumna, type Periodo, type TipoReporte } from "../../src/logica/reportes";
import { Boton, BotonIcono, Chip, Etiqueta, FilaChips, Pantalla, Seccion } from "../../src/ui/controles";
import { mostrarDialogo } from "../../src/ui/dialogo";
import { MENSAJE_SIN_DATOS, SinDatos } from "../../src/ui/SinDatos";
import { FilaTabla } from "../../src/ui/Tabla";
import { Tarjeta } from "../../src/ui/Tarjeta";
import { Texto } from "../../src/ui/Texto";
import { colores, espacio } from "../../src/ui/tema";

type TipoPeriodo = Periodo["tipo"];

const PERIODOS: { valor: TipoPeriodo; titulo: string }[] = [
  { valor: "dia", titulo: "Día" },
  { valor: "semana", titulo: "Semana" },
  { valor: "mes", titulo: "Mes" },
  { valor: "rango", titulo: "Rango de meses" },
  { valor: "anio", titulo: "Año" },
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
  return total ? colores.primario : colores.texto;
};

const SelectorMes = ({ etiqueta, valor, onCambio }: { etiqueta: string; valor: number; onCambio: (m: number) => void }) => (
  <View style={{ gap: espacio.xs }}>
    <Etiqueta>{etiqueta}</Etiqueta>
    <FilaChips>
      {NOMBRES_MES.map((n, i) => (
        <Chip key={n} titulo={conMayuscula(n.slice(0, 3))} activo={valor === i + 1} onPress={() => onCambio(i + 1)} />
      ))}
    </FilaChips>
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

  useEffect(() => {
    setFecha(ultimaFecha(anioSeleccionado));
    setMes(mesActual(anioSeleccionado));
    setDesde(1);
    setHasta(mesActual(anioSeleccionado));
  }, [anioSeleccionado]);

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

  const [titulo, ...meta] = reporte.encabezado;
  const filasVista = reporte.filaTotal ? [...reporte.filas, reporte.filaTotal] : reporte.filas;

  return (
    <Pantalla>
      <Seccion titulo="Reporte">
        <FilaChips>
          {(Object.keys(TITULOS_REPORTE) as TipoReporte[]).map((t) => (
            <Chip key={t} titulo={TITULOS_REPORTE[t]} activo={tipoReporte === t} onPress={() => setTipoReporte(t)} />
          ))}
        </FilaChips>
      </Seccion>

      <Seccion titulo="Filtros">
        <Etiqueta>Periodo</Etiqueta>
        <FilaChips>
          {PERIODOS.map((p) => (
            <Chip key={p.valor} titulo={p.titulo} activo={tipoPeriodo === p.valor} onPress={() => setTipoPeriodo(p.valor)} />
          ))}
        </FilaChips>
        {tipoPeriodo === "dia" || tipoPeriodo === "semana" ? (
          <View style={estilos.navegacion}>
            <BotonIcono icono="◀" etiqueta={tipoPeriodo === "dia" ? "Día anterior" : "Semana anterior"} onPress={() => moverFecha(tipoPeriodo === "dia" ? -1 : -7)} />
            <Texto style={estilos.fecha}>{conMayuscula(formatearFechaLarga(fecha))}</Texto>
            <BotonIcono icono="▶" etiqueta={tipoPeriodo === "dia" ? "Día siguiente" : "Semana siguiente"} onPress={() => moverFecha(tipoPeriodo === "dia" ? 1 : 7)} />
          </View>
        ) : null}
        {tipoPeriodo === "mes" ? <SelectorMes etiqueta="Mes" valor={mes} onCambio={setMes} /> : null}
        {tipoPeriodo === "rango" ? (
          <>
            <SelectorMes etiqueta="Desde" valor={desde} onCambio={setDesde} />
            <SelectorMes etiqueta="Hasta" valor={hasta} onCambio={setHasta} />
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
      </Seccion>

      <Seccion titulo="Vista previa">
        <Tarjeta>
          <Texto style={estilos.titulo}>{titulo}</Texto>
          <Texto nivel="secundario">{meta.join(" · ")}</Texto>
          {reporte.vacio ? (
            <SinDatos />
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
                          <Texto key={c} style={[estilos.principal, esTotal && { color: colores.primario }]}>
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
                            style={[
                              esNumerica(formato) && estilos.numero,
                              esTotal && estilos.negrita,
                              { color: colorCelda(valor, formato, esTotal), flexShrink: 1 },
                            ]}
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

      <Boton titulo="Exportar PDF" onPress={() => exportar("pdf")} deshabilitado={exportando !== null} cargando={exportando === "pdf"} />
      <Boton
        titulo="Exportar Excel"
        variante="secundario"
        onPress={() => exportar("xlsx")}
        deshabilitado={exportando !== null}
        cargando={exportando === "xlsx"}
      />
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  navegacion: { flexDirection: "row", alignItems: "center", gap: espacio.s },
  fecha: { flex: 1, textAlign: "center", fontWeight: "600" },
  titulo: { fontWeight: "700", color: colores.primario },
  principal: { fontWeight: "600" },
  total: { borderTopWidth: 1.5, borderTopColor: colores.primario, paddingTop: espacio.s },
  linea: { flexDirection: "row", alignItems: "center", gap: espacio.s },
  numero: { fontVariant: ["tabular-nums"], textAlign: "right" },
  negrita: { fontWeight: "700" },
});
