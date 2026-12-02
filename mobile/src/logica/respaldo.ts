import {
  COLORES_FABRICA_ANTERIORES,
  ITEMS_SUGERIDOS,
  TIPOS_PREDETERMINADOS,
  VERSION_ESQUEMA,
  type Centavos,
  type Datos,
  type EntidadEliminada,
  type Gasto,
  type ItemCatalogo,
  type MarcaTiempo,
  type PresupuestoMensual,
  type RegistroEliminado,
  type TipoGasto,
} from "../datos/modelo";
import { esFechaValida } from "./fechas";
import { errorNombreItem, normalizarNombre, normalizarTexto, totalPresupuesto } from "./validaciones";

export type ContenidoRespaldo = Pick<Datos, "tipos" | "items" | "gastos" | "presupuestos" | "eliminados">;

export type Respaldo = {
  app: "HomePaymentControl";
  tipoArchivo: "respaldo";
  version: number;
  creado: MarcaTiempo;
  datos: ContenidoRespaldo;
};

export const MENSAJE_RESPALDO_INVALIDO = "El archivo seleccionado no es un respaldo válido de HomePaymentControl";
export const MENSAJE_ACTUALIZAR_APP = "Actualiza la aplicación para restaurar este respaldo";

export const crearRespaldo = (datos: Datos, ahora: MarcaTiempo): Respaldo => ({
  app: "HomePaymentControl",
  tipoArchivo: "respaldo",
  version: VERSION_ESQUEMA,
  creado: ahora,
  datos: { tipos: datos.tipos, items: datos.items, gastos: datos.gastos, presupuestos: datos.presupuestos, eliminados: datos.eliminados },
});

// ---------- Migración v1 → v2 (spec 003, research R3) ----------

type ContenidoVersionado = { version: number; tipos: readonly { id: string }[] };
type Migrado<T> = Omit<T, "version" | "items"> & { version: typeof VERSION_ESQUEMA; items: ItemCatalogo[] };

/**
 * Convierte en memoria un contenido v1 (datos.json o respaldo) a v2: agrega los ítems sugeridos
 * de los tipos predeterminados presentes y deja todo lo demás idéntico. Un contenido v2 se devuelve tal cual.
 */
export const migrarDatos = <T extends ContenidoVersionado>(contenido: T): Migrado<T> => {
  if (contenido.version >= VERSION_ESQUEMA) return contenido as unknown as Migrado<T>;
  const idsTipos = new Set(contenido.tipos.map((t) => t.id));
  return {
    ...contenido,
    version: VERSION_ESQUEMA,
    items: ITEMS_SUGERIDOS.filter((i) => idsTipos.has(i.tipoId)).map((i) => ({ ...i })),
  };
};

// ---------- Colores de fábrica (spec 002, FR-010) ----------

const COLORES_FABRICA_NUEVOS: ReadonlyMap<string, string> = new Map(TIPOS_PREDETERMINADOS.map((t) => [t.id, t.color]));

const mismoColor = (a: string, b: string | undefined): boolean => b !== undefined && a.toUpperCase() === b.toUpperCase();

/** Color de fábrica (anterior o nuevo) de un tipo predeterminado. */
const esColorFabrica = (t: TipoGasto): boolean =>
  t.predeterminado && (mismoColor(t.color, COLORES_FABRICA_ANTERIORES[t.id]) || mismoColor(t.color, COLORES_FABRICA_NUEVOS.get(t.id)));

/**
 * Pasa al color nuevo cada categoría predeterminada que conserva exactamente su color de fábrica anterior.
 * No cambia `modificado` ni otro campo; es idempotente. No es un cambio de esquema (sigue en v2).
 */
export const actualizarColoresFabrica = <T extends TipoGasto>(tipos: readonly T[]): T[] =>
  tipos.map((t) => {
    const nuevo = COLORES_FABRICA_NUEVOS.get(t.id);
    return t.predeterminado && nuevo && mismoColor(t.color, COLORES_FABRICA_ANTERIORES[t.id]) ? { ...t, color: nuevo } : t;
  });

/**
 * Al combinar, un color elegido por el usuario nunca se reemplaza por uno de fábrica: si el registro
 * ganador tiene color de fábrica y el perdedor uno propio, se conserva el del perdedor.
 */
const respetarColorUsuario = (combinados: TipoGasto[], locales: readonly TipoGasto[], externos: readonly TipoGasto[]): TipoGasto[] => {
  const mapaLocal = indexar(locales);
  const mapaExterno = indexar(externos);
  return combinados.map((ganador) => {
    const local = mapaLocal.get(ganador.id);
    const externo = mapaExterno.get(ganador.id);
    if (!ganador.predeterminado || !local || !externo || !esColorFabrica(ganador)) return ganador;
    const perdedor = ganador === externo ? local : externo;
    return esColorFabrica(perdedor) ? ganador : { ...ganador, color: perdedor.color };
  });
};

export const nombreRespaldo = (fecha: string): string => `HomePaymentControl-respaldo-${fecha}.json`;

// ---------- Validación (FR-034) ----------

const esObjeto = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const esTexto = (v: unknown): v is string => typeof v === "string";
const esMarca = (v: unknown): v is string => esTexto(v) && !Number.isNaN(Date.parse(v));
const esCentavos = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
const textoOpcional = (v: unknown): boolean => v === undefined || esTexto(v);

const esPartida = (v: unknown): boolean => esObjeto(v) && esTexto(v.nombre) && esCentavos(v.monto);

const esTipo = (v: unknown): v is TipoGasto =>
  esObjeto(v) &&
  esTexto(v.id) && v.id !== "" &&
  esTexto(v.nombre) && v.nombre.trim().length >= 1 && v.nombre.trim().length <= 40 &&
  esTexto(v.color) &&
  textoOpcional(v.descripcion) &&
  typeof v.orden === "number" && Number.isFinite(v.orden) &&
  typeof v.predeterminado === "boolean" &&
  esMarca(v.modificado);

const esGasto = (v: unknown): v is Gasto =>
  esObjeto(v) &&
  esTexto(v.id) && v.id !== "" &&
  esTexto(v.fecha) && esFechaValida(v.fecha) &&
  esCentavos(v.monto) && v.monto > 0 &&
  esTexto(v.tipoId) &&
  textoOpcional(v.itemId) &&
  textoOpcional(v.descripcion) &&
  typeof v.reposicion === "boolean" &&
  esMarca(v.modificado);

const esPresupuesto = (v: unknown): v is PresupuestoMensual => {
  if (!esObjeto(v)) return false;
  if (!esTexto(v.id) || !/^\d{4}-(0[1-9]|1[0-2])$/.test(v.id) || !esMarca(v.modificado)) return false;
  for (const lista of [v.ingresos, v.ahorros, v.inversiones]) {
    if (!Array.isArray(lista) || !lista.every(esPartida)) return false;
  }
  if (!esObjeto(v.proyectados) || !Object.values(v.proyectados).every(esCentavos)) return false;
  return totalPresupuesto(v as PresupuestoMensual).saldoLibre >= 0;
};

const esItem = (v: unknown): v is ItemCatalogo =>
  esObjeto(v) &&
  esTexto(v.id) && v.id !== "" &&
  esTexto(v.tipoId) &&
  esTexto(v.nombre) && errorNombreItem(v.nombre) === undefined &&
  esMarca(v.modificado);

const ENTIDADES: readonly EntidadEliminada[] = ["gasto", "tipo", "presupuesto", "item"];
const esEliminado = (v: unknown): v is RegistroEliminado =>
  esObjeto(v) && ENTIDADES.includes(v.entidad as EntidadEliminada) && esTexto(v.id) && esMarca(v.eliminado);

const idsUnicos = (lista: readonly { id: string }[]): boolean => new Set(lista.map((x) => x.id)).size === lista.length;

export const validarRespaldo = (
  texto: string,
  tiposLocales: readonly TipoGasto[],
): { ok: true; respaldo: Respaldo } | { ok: false; mensaje: string } => {
  const invalido = { ok: false as const, mensaje: MENSAJE_RESPALDO_INVALIDO };
  let json: unknown;
  try {
    json = JSON.parse(texto);
  } catch {
    return invalido;
  }
  if (!esObjeto(json) || json.app !== "HomePaymentControl" || json.tipoArchivo !== "respaldo") return invalido;
  if (typeof json.version !== "number" || !Number.isInteger(json.version) || json.version < 1) return invalido;
  if (json.version > VERSION_ESQUEMA) return { ok: false, mensaje: `${MENSAJE_RESPALDO_INVALIDO}. ${MENSAJE_ACTUALIZAR_APP}` };
  if (!esMarca(json.creado) || !esObjeto(json.datos)) return invalido;

  const { tipos, gastos, presupuestos, eliminados } = json.datos;
  if (!Array.isArray(tipos) || !Array.isArray(gastos) || !Array.isArray(presupuestos) || !Array.isArray(eliminados)) return invalido;
  const items: unknown = json.version === 1 ? migrarDatos({ version: 1, tipos: tipos.filter(esTipo) }).items : json.datos.items;
  if (!Array.isArray(items) || !items.every(esItem)) return invalido;
  if (!tipos.every(esTipo) || !gastos.every(esGasto) || !presupuestos.every(esPresupuesto) || !eliminados.every(esEliminado)) {
    return invalido;
  }
  if (!idsUnicos(tipos) || !idsUnicos(items) || !idsUnicos(gastos) || !idsUnicos(presupuestos)) return invalido;

  const idsTipos = new Set([...tipos.map((t) => t.id), ...tiposLocales.map((t) => t.id)]);
  if (!gastos.every((g) => idsTipos.has(g.tipoId))) return invalido;
  if (!items.every((i) => idsTipos.has(i.tipoId))) return invalido;
  const nombresItems = new Set(items.map((i) => `${i.tipoId}\u0000${normalizarTexto(i.nombre)}`));
  if (nombresItems.size !== items.length) return invalido;

  return {
    ok: true,
    respaldo: {
      app: "HomePaymentControl",
      tipoArchivo: "respaldo",
      version: VERSION_ESQUEMA,
      creado: json.creado,
      datos: { tipos, items, gastos, presupuestos, eliminados },
    },
  };
};

// ---------- Combinación (FR-031, FR-032) ----------

export type ResumenCombinacion = { nuevos: number; actualizados: number; sinCambios: number };

type ConId = { id: string; modificado: MarcaTiempo };
type Version<T> = { registro: T; marca: MarcaTiempo } | { registro: null; marca: MarcaTiempo } | undefined;

const ultimaVersion = <T extends ConId>(registros: Map<string, T>, eliminados: Map<string, MarcaTiempo>, id: string): Version<T> => {
  const registro = registros.get(id);
  const eliminado = eliminados.get(id);
  if (registro && eliminado) {
    return eliminado > registro.modificado ? { registro: null, marca: eliminado } : { registro, marca: registro.modificado };
  }
  if (registro) return { registro, marca: registro.modificado };
  if (eliminado) return { registro: null, marca: eliminado };
  return undefined;
};

const indexar = <T extends { id: string }>(lista: readonly T[]): Map<string, T> => new Map(lista.map((x) => [x.id, x]));

const eliminadosDe = (lista: readonly RegistroEliminado[], entidad: EntidadEliminada): Map<string, MarcaTiempo> => {
  const mapa = new Map<string, MarcaTiempo>();
  for (const e of lista) {
    if (e.entidad !== entidad) continue;
    const previo = mapa.get(e.id);
    if (!previo || e.eliminado > previo) mapa.set(e.id, e.eliminado);
  }
  return mapa;
};

const combinarEntidad = <T extends ConId>(
  entidad: EntidadEliminada,
  locales: readonly T[],
  localesEliminados: readonly RegistroEliminado[],
  externos: readonly T[],
  externosEliminados: readonly RegistroEliminado[],
  resumen: ResumenCombinacion,
): { registros: T[]; eliminados: RegistroEliminado[] } => {
  const mapaLocal = indexar(locales);
  const mapaExterno = indexar(externos);
  const elimLocal = eliminadosDe(localesEliminados, entidad);
  const elimExterno = eliminadosDe(externosEliminados, entidad);
  const ids = new Set([...mapaLocal.keys(), ...elimLocal.keys(), ...mapaExterno.keys(), ...elimExterno.keys()]);

  const registros: T[] = [];
  const eliminados: RegistroEliminado[] = [];
  for (const id of ids) {
    const local = ultimaVersion(mapaLocal, elimLocal, id);
    const externo = ultimaVersion(mapaExterno, elimExterno, id);
    const ganaExterno = externo !== undefined && (local === undefined || externo.marca > local.marca);
    const ganador = ganaExterno ? externo : local;
    if (!ganador) continue;

    if (ganador.registro) registros.push(ganador.registro);
    else eliminados.push({ entidad, id, eliminado: ganador.marca });

    const algunRegistro = Boolean(local?.registro || externo?.registro);
    if (!algunRegistro) continue;
    if (!ganaExterno) resumen.sinCambios += 1;
    else if (local?.registro) resumen.actualizados += 1;
    else if (ganador.registro) resumen.nuevos += 1;
  }
  return { registros, eliminados };
};

/** Re-apunta los tipos personalizados del respaldo que coinciden por nombre con un tipo local de otro id. */
const mapearTipos = (localesTipos: readonly TipoGasto[], externos: ContenidoRespaldo): Map<string, string> => {
  const porId = new Set(localesTipos.map((t) => t.id));
  const porNombre = new Map(localesTipos.map((t) => [normalizarNombre(t.nombre), t.id]));
  const mapa = new Map<string, string>();
  for (const t of externos.tipos) {
    if (porId.has(t.id)) continue;
    const local = porNombre.get(normalizarNombre(t.nombre));
    if (local) mapa.set(t.id, local);
  }
  return mapa;
};

const reapuntarProyectados = (proyectados: Record<string, Centavos>, destino: (id: string) => string): Record<string, Centavos> => {
  const resultado: Record<string, Centavos> = {};
  for (const [tipoId, monto] of Object.entries(proyectados)) {
    const id = destino(tipoId);
    resultado[id] = (resultado[id] ?? 0) + monto;
  }
  return resultado;
};

const reapuntar = (externo: ContenidoRespaldo, mapa: Map<string, string>): ContenidoRespaldo => {
  if (mapa.size === 0) return externo;
  const destino = (id: string) => mapa.get(id) ?? id;
  return {
    tipos: externo.tipos.map((t) => ({ ...t, id: destino(t.id) })),
    items: externo.items.map((i) => ({ ...i, tipoId: destino(i.tipoId) })),
    gastos: externo.gastos.map((g) => ({ ...g, tipoId: destino(g.tipoId) })),
    presupuestos: externo.presupuestos.map((p) => ({ ...p, proyectados: reapuntarProyectados(p.proyectados, destino) })),
    eliminados: externo.eliminados.map((e) => (e.entidad === "tipo" ? { ...e, id: destino(e.id) } : e)),
  };
};

/** Re-apunta los ítems del respaldo que coinciden por (tipo, nombre normalizado) con un ítem local de otro id (R10). */
const mapearItems = (localesItems: readonly ItemCatalogo[], externos: ContenidoRespaldo): Map<string, string> => {
  const clave = (i: ItemCatalogo) => `${i.tipoId}\u0000${normalizarTexto(i.nombre)}`;
  const porId = new Set(localesItems.map((i) => i.id));
  const porNombre = new Map(localesItems.map((i) => [clave(i), i.id]));
  const mapa = new Map<string, string>();
  for (const i of externos.items) {
    if (porId.has(i.id)) continue;
    const local = porNombre.get(clave(i));
    if (local) mapa.set(i.id, local);
  }
  return mapa;
};

const reapuntarItems = (externo: ContenidoRespaldo, mapa: Map<string, string>): ContenidoRespaldo => {
  if (mapa.size === 0) return externo;
  const destino = (id: string) => mapa.get(id) ?? id;
  return {
    ...externo,
    items: externo.items.map((i) => ({ ...i, id: destino(i.id) })),
    gastos: externo.gastos.map((g) => (g.itemId === undefined ? g : { ...g, itemId: destino(g.itemId) })),
    eliminados: externo.eliminados.map((e) => (e.entidad === "item" ? { ...e, id: destino(e.id) } : e)),
  };
};

/** Quita el ítem inexistente y alinea el tipo del gasto con el de su ítem (research R2). */
const alinearConItem = (g: Gasto, items: Map<string, ItemCatalogo>): Gasto => {
  if (g.itemId === undefined) return g;
  const item = items.get(g.itemId);
  if (!item) {
    const { itemId: _quitado, ...sinItem } = g;
    return sinItem;
  }
  return item.tipoId === g.tipoId ? g : { ...g, tipoId: item.tipoId };
};

const TIPO_RESERVA = "otros";

/**
 * Combina el respaldo con los datos locales: por cada registro gana la versión más reciente
 * (una eliminación cuenta como versión). Los presupuestos se toman completos.
 * No modifica `catalogoConfirmado`.
 */
export const combinar = (local: Datos, respaldo: Respaldo): { resultado: Datos; resumen: ResumenCombinacion } => {
  const resumen: ResumenCombinacion = { nuevos: 0, actualizados: 0, sinCambios: 0 };
  const entrante = { ...respaldo.datos, tipos: actualizarColoresFabrica(respaldo.datos.tipos) };
  const conTipos = reapuntar(entrante, mapearTipos(local.tipos, entrante));
  const externo = reapuntarItems(conTipos, mapearItems(local.items, conTipos));

  const tipos = combinarEntidad("tipo", local.tipos, local.eliminados, externo.tipos, externo.eliminados, resumen);
  const idsTipos = new Set(tipos.registros.map((t) => t.id));
  // Los ítems de un tipo que ya no existe se descartan (no cuentan como nuevos).
  const items = combinarEntidad(
    "item",
    local.items,
    local.eliminados,
    externo.items.filter((i) => idsTipos.has(i.tipoId)),
    externo.eliminados,
    resumen,
  );
  const itemsVigentes = items.registros.filter((i) => idsTipos.has(i.tipoId));
  const mapaItems = new Map(itemsVigentes.map((i) => [i.id, i]));
  const gastos = combinarEntidad("gasto", local.gastos, local.eliminados, externo.gastos, externo.eliminados, resumen);
  const presupuestos = combinarEntidad("presupuesto", local.presupuestos, local.eliminados, externo.presupuestos, externo.eliminados, resumen);

  // Un gasto nuevo del respaldo puede apuntar a un tipo que aquí se eliminó después: pasa a "otros"
  // para no dejar registros huérfanos (el tipo "otros" es predeterminado y siempre existe).
  const destino = (id: string) => (idsTipos.has(id) ? id : TIPO_RESERVA);

  return {
    resultado: {
      ...local,
      tipos: respetarColorUsuario(tipos.registros, local.tipos, externo.tipos).sort((a, b) => a.orden - b.orden),
      items: itemsVigentes,
      gastos: gastos.registros
        .map((g) => alinearConItem(g, mapaItems))
        .map((g) => (idsTipos.has(g.tipoId) ? g : { ...g, tipoId: TIPO_RESERVA })),
      presupuestos: presupuestos.registros
        .map((p) => (Object.keys(p.proyectados).every((id) => idsTipos.has(id)) ? p : { ...p, proyectados: reapuntarProyectados(p.proyectados, destino) }))
        .sort((a, b) => a.id.localeCompare(b.id)),
      eliminados: [...tipos.eliminados, ...items.eliminados, ...gastos.eliminados, ...presupuestos.eliminados],
    },
    resumen,
  };
};
