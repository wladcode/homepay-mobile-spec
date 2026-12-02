import * as DocumentPicker from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";

import { hoy } from "../logica/fechas";
import { actualizarColoresFabrica, crearRespaldo, migrarDatos, nombreRespaldo } from "../logica/respaldo";
import { ITEMS_SUGERIDOS, TIPOS_PREDETERMINADOS, VERSION_ESQUEMA, type Datos } from "./modelo";

const NOMBRE_DATOS = "datos.json";
const NOMBRE_TEMPORAL = "datos.tmp.json";

export const datosIniciales = (ahora: string = new Date().toISOString()): Datos => ({
  version: VERSION_ESQUEMA,
  catalogoConfirmado: false,
  tipos: TIPOS_PREDETERMINADOS.map((t) => ({ ...t, modificado: ahora })),
  items: [...ITEMS_SUGERIDOS],
  gastos: [],
  presupuestos: [],
  eliminados: [],
});

/** Forma mínima de datos.json en v1 (sin ítems) o v2 (spec 003). */
const esDatos = (v: unknown): v is Datos | (Omit<Datos, "version" | "items"> & { version: 1 }) => {
  if (typeof v !== "object" || v === null) return false;
  const d = v as Record<string, unknown>;
  return (
    (d.version === 1 || (d.version === VERSION_ESQUEMA && Array.isArray(d.items))) &&
    typeof d.catalogoConfirmado === "boolean" &&
    Array.isArray(d.tipos) &&
    Array.isArray(d.gastos) &&
    Array.isArray(d.presupuestos) &&
    Array.isArray(d.eliminados)
  );
};

export class ErrorLecturaDatos extends Error {}

/**
 * Lee datos.json. Si no existe, devuelve los datos iniciales.
 * Si existe pero está dañado, lo aparta como "datos.danado-<fecha>.json" (para no perderlo
 * al guardar de nuevo) y lanza ErrorLecturaDatos.
 */
export const cargarDatos = async (): Promise<Datos> => {
  const archivo = new File(Paths.document, NOMBRE_DATOS);
  if (!archivo.exists) return datosIniciales();
  try {
    const contenido: unknown = JSON.parse(await archivo.text());
    if (!esDatos(contenido)) throw new Error("formato");
    // Un datos.json v1 se migra en memoria; se reescribe en v2 con el siguiente guardado normal.
    // Los colores de fábrica anteriores pasan a los nuevos (spec 002, FR-010); se guardan con el siguiente guardado.
    const migrado = migrarDatos(contenido);
    return { ...migrado, tipos: actualizarColoresFabrica(migrado.tipos) };
  } catch {
    const apartado = new File(Paths.document, `datos.danado-${Date.now()}.json`);
    // Si no se puede apartar, se intenta copiar: el original nunca debe sobrescribirse sin copia.
    await archivo.move(apartado).catch(() => archivo.copy(apartado));
    throw new ErrorLecturaDatos();
  }
};

/** Escritura segura: primero a un temporal y luego reemplaza el original. */
export const guardarDatos = async (datos: Datos): Promise<void> => {
  const temporal = new File(Paths.document, NOMBRE_TEMPORAL);
  if (temporal.exists) temporal.delete();
  temporal.create();
  await temporal.write(JSON.stringify(datos));
  await temporal.move(new File(Paths.document, NOMBRE_DATOS), { overwrite: true });
};

export const compartirArchivo = async (archivo: File, mimeType: string, titulo: string): Promise<void> => {
  await Sharing.shareAsync(archivo.uri, { mimeType, dialogTitle: titulo });
};

/** Escribe un archivo en la carpeta temporal de la app, reemplazando uno anterior con el mismo nombre. */
export const archivoTemporal = (nombre: string): File => {
  const archivo = new File(Paths.cache, nombre);
  if (archivo.exists) archivo.delete();
  archivo.create();
  return archivo;
};

export const compartirRespaldo = async (datos: Datos): Promise<void> => {
  const archivo = archivoTemporal(nombreRespaldo(hoy()));
  await archivo.write(JSON.stringify(crearRespaldo(datos, new Date().toISOString()), null, 2));
  await compartirArchivo(archivo, "application/json", "Guardar respaldo");
};

/** Devuelve el texto del archivo elegido, o null si el usuario canceló. */
export const elegirArchivoRespaldo = async (): Promise<string | null> => {
  const resultado = await DocumentPicker.getDocumentAsync({ type: "*/*", copyToCacheDirectory: true });
  if (resultado.canceled) return null;
  const asset = resultado.assets[0];
  if (!asset) return null;
  return new File(asset.uri).text();
};
