import * as Crypto from "expo-crypto";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Alert } from "react-native";

import { aplicarEliminarItem, aplicarEliminarTipo, aplicarMoverItem } from "../logica/calculos";
import { ahoraISO, anioActual } from "../logica/fechas";
import { cargarDatos, datosIniciales, ErrorLecturaDatos, guardarDatos } from "./almacen";
import type { Datos, Gasto, PresupuestoMensual, TipoGasto } from "./modelo";

type NuevoGasto = Omit<Gasto, "id" | "modificado">;
type CambiosGasto = Partial<NuevoGasto>;
type NuevoTipo = Pick<TipoGasto, "nombre" | "color" | "descripcion">;

type ValorContexto = {
  datos: Datos;
  anioSeleccionado: number;
  cambiarAnio: (anio: number) => void;
  confirmarCatalogo: () => void;
  agregarGasto: (g: NuevoGasto) => void;
  editarGasto: (id: string, cambios: CambiosGasto) => void;
  eliminarGasto: (id: string) => void;
  crearTipo: (t: NuevoTipo) => void;
  editarTipo: (id: string, cambios: Partial<NuevoTipo>) => void;
  moverTipo: (id: string, direccion: "arriba" | "abajo") => void;
  eliminarTipo: (id: string) => void;
  crearItem: (tipoId: string, nombre: string) => void;
  editarItem: (id: string, cambios: { nombre: string; tipoId: string }) => void;
  eliminarItem: (id: string) => void;
  guardarPresupuesto: (p: Omit<PresupuestoMensual, "modificado">) => void;
  eliminarPresupuesto: (id: string) => void;
  reemplazarDatos: (resultado: Datos) => void;
};

const Contexto = createContext<ValorContexto | null>(null);

export const DatosProvider = ({ children, cargando }: { children: ReactNode; cargando: ReactNode }) => {
  const [datos, setDatos] = useState<Datos | null>(null);
  const [anioSeleccionado, setAnio] = useState(anioActual);
  const ref = useRef<Datos | null>(null);
  const cola = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    cargarDatos()
      .catch((e: unknown) => {
        if (e instanceof ErrorLecturaDatos) {
          Alert.alert(
            "No se pudieron leer los datos",
            "El archivo de datos del teléfono está dañado. Se guardó una copia aparte y la app empieza sin datos. Puedes restaurar un respaldo desde Ajustes.",
          );
        }
        return datosIniciales();
      })
      .then((d) => {
        ref.current = d;
        setDatos(d);
      });
  }, []);

  const actualizar = useCallback((fn: (d: Datos) => Datos) => {
    const actual = ref.current;
    if (!actual) return;
    const nuevo = fn(actual);
    ref.current = nuevo;
    setDatos(nuevo);
    cola.current = cola.current
      .then(() => guardarDatos(nuevo))
      .catch(() => {
        Alert.alert("No se pudieron guardar los datos", "Intenta de nuevo. Si el problema continúa, revisa el espacio disponible del teléfono.");
      });
  }, []);

  const valor = useMemo<ValorContexto | null>(() => {
    if (!datos) return null;
    const sinEliminado = (d: Datos, entidad: string, id: string) => d.eliminados.filter((e) => !(e.entidad === entidad && e.id === id));
    return {
      datos,
      anioSeleccionado,
      cambiarAnio: (anio) => {
        if (anio <= anioActual() && anio >= 2000) setAnio(anio);
      },
      confirmarCatalogo: () => actualizar((d) => ({ ...d, catalogoConfirmado: true })),
      agregarGasto: (g) =>
        actualizar((d) => ({ ...d, gastos: [...d.gastos, { ...g, id: Crypto.randomUUID(), modificado: ahoraISO() }] })),
      editarGasto: (id, cambios) =>
        actualizar((d) => ({
          ...d,
          gastos: d.gastos.map((g) => (g.id === id ? { ...g, ...cambios, modificado: ahoraISO() } : g)),
        })),
      eliminarGasto: (id) =>
        actualizar((d) => ({
          ...d,
          gastos: d.gastos.filter((g) => g.id !== id),
          eliminados: [...sinEliminado(d, "gasto", id), { entidad: "gasto", id, eliminado: ahoraISO() }],
        })),
      crearTipo: (t) =>
        actualizar((d) => ({
          ...d,
          tipos: [
            ...d.tipos,
            {
              ...t,
              id: Crypto.randomUUID(),
              orden: Math.max(-1, ...d.tipos.map((x) => x.orden)) + 1,
              predeterminado: false,
              modificado: ahoraISO(),
            },
          ],
        })),
      editarTipo: (id, cambios) =>
        actualizar((d) => ({
          ...d,
          tipos: d.tipos.map((t) => {
            if (t.id !== id) return t;
            const { nombre, ...resto } = cambios;
            return { ...t, ...resto, ...(t.predeterminado || nombre === undefined ? {} : { nombre }), modificado: ahoraISO() };
          }),
        })),
      moverTipo: (id, direccion) =>
        actualizar((d) => {
          const ordenados = [...d.tipos].sort((a, b) => a.orden - b.orden);
          const i = ordenados.findIndex((t) => t.id === id);
          const j = direccion === "arriba" ? i - 1 : i + 1;
          const a = ordenados[i];
          const b = ordenados[j];
          if (!a || !b) return d;
          const ahora = ahoraISO();
          return {
            ...d,
            tipos: d.tipos.map((t) =>
              t.id === a.id ? { ...t, orden: b.orden, modificado: ahora } : t.id === b.id ? { ...t, orden: a.orden, modificado: ahora } : t,
            ),
          };
        }),
      eliminarTipo: (id) => actualizar((d) => aplicarEliminarTipo(d, id, ahoraISO())),
      crearItem: (tipoId, nombre) =>
        actualizar((d) => ({
          ...d,
          items: [...d.items, { id: Crypto.randomUUID(), tipoId, nombre: nombre.trim(), modificado: ahoraISO() }],
        })),
      editarItem: (id, { nombre, tipoId }) =>
        actualizar((d) => {
          const ahora = ahoraISO();
          const anterior = d.items.find((i) => i.id === id);
          if (!anterior) return d;
          const renombrado = { ...d, items: d.items.map((i) => (i.id === id ? { ...i, nombre: nombre.trim(), modificado: ahora } : i)) };
          return anterior.tipoId === tipoId ? renombrado : aplicarMoverItem(renombrado, id, tipoId, ahora);
        }),
      eliminarItem: (id) => actualizar((d) => aplicarEliminarItem(d, id, ahoraISO())),
      guardarPresupuesto: (p) =>
        actualizar((d) => ({
          ...d,
          presupuestos: [...d.presupuestos.filter((x) => x.id !== p.id), { ...p, modificado: ahoraISO() }].sort((a, b) =>
            a.id.localeCompare(b.id),
          ),
          eliminados: sinEliminado(d, "presupuesto", p.id),
        })),
      eliminarPresupuesto: (id) =>
        actualizar((d) => ({
          ...d,
          presupuestos: d.presupuestos.filter((p) => p.id !== id),
          eliminados: [...sinEliminado(d, "presupuesto", id), { entidad: "presupuesto", id, eliminado: ahoraISO() }],
        })),
      reemplazarDatos: (resultado) => actualizar((d) => ({ ...resultado, catalogoConfirmado: d.catalogoConfirmado })),
    };
  }, [datos, anioSeleccionado, actualizar]);

  if (!valor) return <>{cargando}</>;
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
};

export const useDatos = (): ValorContexto => {
  const valor = useContext(Contexto);
  if (!valor) throw new Error("useDatos debe usarse dentro de DatosProvider");
  return valor;
};
