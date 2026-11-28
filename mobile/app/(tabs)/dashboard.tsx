import { useEffect, useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";

import { useDatos } from "../../src/datos/contexto";
import {
  avisosDelMes,
  comparativaAnual,
  comparativaMeses,
  filtrarGastos,
  rangoPeriodo,
  resumenPorTipo,
  totalizar,
  type Comparativa,
  type TipoPeriodoSimple,
} from "../../src/logica/calculos";
import { formatearMonto } from "../../src/logica/dinero";
import {
  anioActual,
  conMayuscula,
  formatearFechaCorta,
  formatearFechaLarga,
  hoy,
  mesDe,
  mesId,
  NOMBRES_MES,
  nombreMes,
  primerDiaMes,
  sumarDias,
} from "../../src/logica/fechas";
import { Aviso, Nota } from "../../src/ui/Aviso";
import { Barras } from "../../src/ui/Barras";
import { BotonIcono, Chip, Etiqueta, FilaChips, Pantalla, Seccion } from "../../src/ui/controles";
import { Monto } from "../../src/ui/Monto";
import { SinDatos } from "../../src/ui/SinDatos";
import { CeldaNumero, CeldaPrincipal, EncabezadoTabla, FilaTabla } from "../../src/ui/Tabla";
import { Tarjeta } from "../../src/ui/Tarjeta";
import { Texto } from "../../src/ui/Texto";
import { colorDiferencia, colores, espacio } from "../../src/ui/tema";
import { Total } from "../../src/ui/Total";

const PERIODOS: { valor: TipoPeriodoSimple; titulo: string }[] = [
  { valor: "dia", titulo: "Día" },
  { valor: "semana", titulo: "Semana" },
  { valor: "mes", titulo: "Mes" },
];

const fechaInicial = (anio: number) => (anio === anioActual() ? hoy() : `${anio}-12-31`);

const mesesIniciales = (anio: number): string[] => {
  const ultimo = anio === anioActual() ? new Date().getMonth() + 1 : 12;
  return ultimo === 1 ? [mesId(anio, 1)] : [mesId(anio, ultimo - 1), mesId(anio, ultimo)];
};

const textoPorcentaje = (p: number | null) => (p === null ? "—" : `${p.toFixed(1).replace(".", ",")}%`);

const TablaComparativa = ({ comparativa }: { comparativa: Comparativa }) => {
  const dos = comparativa.columnas.length === 2;
  return (
    <View>
      {comparativa.filas.map((f) => {
        const dif = comparativa.diferencia(f);
        return (
          <FilaTabla key={f.tipo?.id ?? ""}>
            <CeldaPrincipal>
              <Texto style={estilos.negrita}>{f.tipo?.nombre}</Texto>
              {f.valores.map((v, i) => (
                <View key={comparativa.columnas[i]} style={estilos.valorFila}>
                  <Texto nivel="secundario" style={estilos.flex}>
                    {comparativa.columnas[i]}
                  </Texto>
                  <Monto centavos={v} nivel="secundario" />
                </View>
              ))}
            </CeldaPrincipal>
            {dos && dif ? (
              <CeldaNumero>
                <Monto centavos={dif.monto} color={colorDiferencia(dif.monto)} />
                <Texto nivel="secundario" style={{ color: colorDiferencia(dif.monto), textAlign: "right" }}>
                  {textoPorcentaje(dif.porcentaje)}
                </Texto>
              </CeldaNumero>
            ) : null}
          </FilaTabla>
        );
      })}
      {comparativa.columnas.map((c, i) => (
        <Total key={c} etiqueta={`Total ${c}`} centavos={comparativa.total[i] ?? 0} />
      ))}
      {dos
        ? (() => {
            const dif = comparativa.diferencia({ valores: comparativa.total });
            return dif ? (
              <View accessible accessibilityLabel={`Diferencia: ${formatearMonto(dif.monto)}, ${textoPorcentaje(dif.porcentaje)}`} style={estilos.valorFila}>
                <Texto style={[estilos.flex, estilos.negrita]}>Diferencia</Texto>
                <Monto centavos={dif.monto} color={colorDiferencia(dif.monto)} negrita />
                <Texto style={{ color: colorDiferencia(dif.monto) }}>{textoPorcentaje(dif.porcentaje)}</Texto>
              </View>
            ) : null;
          })()
        : null}
    </View>
  );
};

export default function PantallaDashboard() {
  const { datos, anioSeleccionado } = useDatos();
  const [periodo, setPeriodo] = useState<TipoPeriodoSimple>("mes");
  const [fecha, setFecha] = useState(() => fechaInicial(anioSeleccionado));
  const [meses, setMeses] = useState(() => mesesIniciales(anioSeleccionado));

  useEffect(() => {
    setFecha(fechaInicial(anioSeleccionado));
    setMeses(mesesIniciales(anioSeleccionado));
  }, [anioSeleccionado]);

  const rango = rangoPeriodo(periodo, fecha, anioSeleccionado);
  const { desde: desdeRango, hasta: hastaRango } = rango;
  const filas = useMemo(
    () => resumenPorTipo(filtrarGastos(datos.gastos, { desde: desdeRango, hasta: hastaRango, reposicion: "todos" }), datos.tipos),
    [datos.gastos, datos.tipos, desdeRango, hastaRango],
  );
  const totales = totalizar(filas);
  const comparativa = useMemo(() => comparativaMeses(datos, meses), [datos, meses]);
  const anual = useMemo(() => comparativaAnual(datos, anioSeleccionado), [datos, anioSeleccionado]);
  const mesAvisos = mesDe(fecha);
  const avisos = useMemo(() => avisosDelMes(datos, mesAvisos), [datos, mesAvisos]);
  const tienePresupuesto = datos.presupuestos.some((p) => p.id === mesAvisos);

  const textoRango =
    periodo === "dia"
      ? conMayuscula(formatearFechaLarga(fecha))
      : periodo === "semana"
        ? `Semana del ${formatearFechaCorta(rango.desde)} al ${formatearFechaCorta(rango.hasta)}`
        : conMayuscula(nombreMes(mesDe(fecha)));

  const limiteFin = anioSeleccionado === anioActual() ? hoy() : `${anioSeleccionado}-12-31`;
  const mover = (direccion: 1 | -1) => {
    let nueva: string;
    if (periodo === "dia") nueva = sumarDias(fecha, direccion);
    else if (periodo === "semana") nueva = direccion < 0 ? sumarDias(rango.desde, -1) : sumarDias(rango.hasta, 1);
    else {
      const m = Number(fecha.slice(5, 7)) + direccion;
      nueva = primerDiaMes(mesId(anioSeleccionado, Math.min(12, Math.max(1, m))));
    }
    if (nueva < `${anioSeleccionado}-01-01`) nueva = `${anioSeleccionado}-01-01`;
    if (nueva > limiteFin) nueva = limiteFin;
    setFecha(nueva);
  };

  const alternarMes = (mes: string) =>
    setMeses((actual) => (actual.includes(mes) ? actual.filter((m) => m !== mes) : [...actual, mes].sort()));

  return (
    <Pantalla>
      <Seccion titulo="Total por tipo">
        <FilaChips>
          {PERIODOS.map((p) => (
            <Chip key={p.valor} titulo={p.titulo} activo={periodo === p.valor} onPress={() => setPeriodo(p.valor)} />
          ))}
        </FilaChips>
        <View style={estilos.navegacion}>
          <BotonIcono icono="◀" etiqueta="Periodo anterior" deshabilitado={rango.desde <= `${anioSeleccionado}-01-01`} onPress={() => mover(-1)} />
          <Texto style={estilos.rango}>{textoRango}</Texto>
          <BotonIcono icono="▶" etiqueta="Periodo siguiente" deshabilitado={rango.hasta >= limiteFin} onPress={() => mover(1)} />
        </View>
        <Tarjeta>
          {filas.length === 0 ? (
            <SinDatos />
          ) : (
            <>
              <Barras series={["Total"]} filas={filas.filter((f) => f.totalGastos > 0).map((f) => ({ etiqueta: f.tipo.nombre, color: f.tipo.color, valores: [f.totalGastos] }))} />
              <Total etiqueta="Total del periodo" centavos={totales.totalGastos} />
            </>
          )}
        </Tarjeta>
      </Seccion>

      <Seccion titulo="N.º de gastos y reposiciones por tipo">
        <Tarjeta>
          {filas.length === 0 ? (
            <SinDatos />
          ) : (
            <>
              <EncabezadoTabla columnas={["Tipo", "Gastos", "Reposiciones", "Monto repos."]} />
              {filas.map((f, i) => (
                <FilaTabla key={f.tipo.id} ultima={i === filas.length - 1}>
                  <CeldaPrincipal>
                    <Texto>{f.tipo.nombre}</Texto>
                  </CeldaPrincipal>
                  <CeldaNumero>
                    <Texto style={estilos.numero}>{f.numGastos}</Texto>
                  </CeldaNumero>
                  <CeldaNumero>
                    <Texto style={estilos.numero}>{f.numReposiciones}</Texto>
                  </CeldaNumero>
                  <CeldaNumero>
                    <Monto centavos={f.montoReposiciones} />
                  </CeldaNumero>
                </FilaTabla>
              ))}
            </>
          )}
        </Tarjeta>
      </Seccion>

      <Seccion titulo="Avisos de presupuesto">
        <Texto nivel="secundario">{conMayuscula(nombreMes(mesAvisos))}</Texto>
        {!tienePresupuesto ? (
          <Nota texto="Mes sin presupuesto" />
        ) : avisos.length === 0 ? (
          <Texto nivel="secundario">Sin avisos para este mes.</Texto>
        ) : (
          avisos.map((f) => (f.aviso ? <Aviso key={f.tipo.id} aviso={f.aviso} nombreTipo={f.tipo.nombre} /> : null))
        )}
      </Seccion>

      <Seccion titulo="Comparar meses">
        <Etiqueta>Elige dos o más meses</Etiqueta>
        <FilaChips>
          {NOMBRES_MES.map((nombre, i) => {
            const mes = mesId(anioSeleccionado, i + 1);
            return <Chip key={mes} titulo={conMayuscula(nombre.slice(0, 3))} activo={meses.includes(mes)} onPress={() => alternarMes(mes)} />;
          })}
        </FilaChips>
        <Tarjeta>
          {meses.length < 2 ? (
            <Texto nivel="secundario">Selecciona al menos dos meses para comparar.</Texto>
          ) : !comparativa.hayDatos ? (
            <SinDatos />
          ) : (
            <>
              <Barras
                series={comparativa.columnas.map((m) => conMayuscula(nombreMes(m)))}
                filas={comparativa.filas.map((f) => ({ etiqueta: f.tipo?.nombre ?? "", valores: f.valores }))}
              />
              <TablaComparativa comparativa={{ ...comparativa, columnas: comparativa.columnas.map((m) => conMayuscula(nombreMes(m))) }} />
            </>
          )}
        </Tarjeta>
      </Seccion>

      <Seccion titulo="Vista anual">
        <Tarjeta>
          {!anual.hayDatos ? (
            <SinDatos />
          ) : (
            <>
              {anual.columnas.length === 1 ? <Texto nivel="secundario">No hay años anteriores con datos para comparar.</Texto> : null}
              <Barras series={anual.columnas} filas={anual.filas.map((f) => ({ etiqueta: f.tipo?.nombre ?? "", color: f.tipo?.color, valores: f.valores }))} />
              <TablaComparativa comparativa={anual} />
            </>
          )}
        </Tarjeta>
      </Seccion>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  negrita: { fontWeight: "600" },
  navegacion: { flexDirection: "row", alignItems: "center", gap: espacio.s },
  rango: { flex: 1, textAlign: "center", fontWeight: "600", color: colores.texto },
  valorFila: { flexDirection: "row", alignItems: "center", gap: espacio.s },
  numero: { textAlign: "right", fontVariant: ["tabular-nums"] },
});
