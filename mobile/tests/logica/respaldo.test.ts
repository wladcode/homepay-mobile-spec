import { ITEMS_SUGERIDOS } from "../../src/datos/modelo";
import {
  combinar,
  crearRespaldo,
  MENSAJE_ACTUALIZAR_APP,
  MENSAJE_RESPALDO_INVALIDO,
  migrarDatos,
  nombreRespaldo,
  validarRespaldo,
  type Respaldo,
} from "../../src/logica/respaldo";
import { datos, gasto, item, presupuesto, tipoPersonalizado, tiposBase } from "./ayuda";

const AHORA = "2026-11-27T10:00:00.000Z";
const T1 = "2026-05-01T00:00:00.000Z";
const T2 = "2026-06-01T00:00:00.000Z";
const T3 = "2026-07-01T00:00:00.000Z";

const texto = (r: unknown) => JSON.stringify(r);
const valido = () => crearRespaldo(datos({ gastos: [gasto({ id: "a", fecha: "2026-03-01", monto: 100, tipoId: "otros" })] }), AHORA);
type DatosCrudos = { tipos: unknown[]; items?: unknown[]; gastos: unknown[]; presupuestos: unknown[]; eliminados?: unknown[] };
const conDatos = (cambio: (d: DatosCrudos) => void) => {
  const r = JSON.parse(texto(valido()));
  cambio(r.datos);
  return texto(r);
};

describe("migrarDatos (v1 → v2)", () => {
  const v1 = () => {
    const { items: _items, ...resto } = datos({
      tipos: [...tiposBase().filter((t) => t.id !== "otros"), tipoPersonalizado("m", "mascotas")],
      gastos: [gasto({ id: "a", fecha: "2026-03-01", monto: 100, tipoId: "necesarios" })],
      presupuestos: [presupuesto({ id: "2026-03", proyectados: { necesarios: 500 } })],
      eliminados: [{ entidad: "gasto", id: "z", eliminado: T1 }],
      catalogoConfirmado: false,
    });
    return { ...resto, version: 1 };
  };

  it("sube a v2 con los sugeridos de los tipos predeterminados presentes y deja el resto idéntico", () => {
    const original = v1();
    const r = migrarDatos(original);
    expect(r.version).toBe(2);
    expect(r.items).toEqual(ITEMS_SUGERIDOS.filter((i) => i.tipoId !== "otros"));
    expect(r.gastos).toEqual(original.gastos);
    expect(r.gastos.some((g) => g.itemId !== undefined)).toBe(false);
    expect(r.tipos).toEqual(original.tipos);
    expect(r.presupuestos).toEqual(original.presupuestos);
    expect(r.eliminados).toEqual(original.eliminados);
    expect(r.catalogoConfirmado).toBe(false);
  });

  it("un contenido v2 no se toca", () => {
    const d = datos({ items: [] });
    expect(migrarDatos(d)).toBe(d);
  });
});

describe("validarRespaldo", () => {
  const rechaza = (t: string) => {
    const r = validarRespaldo(t, tiposBase());
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.mensaje.startsWith(MENSAJE_RESPALDO_INVALIDO)).toBe(true);
    return r;
  };

  it("no JSON", () => { rechaza("hola"); });
  it("app distinta", () => { rechaza(texto({ ...valido(), app: "Otra" })); });
  it("tipoArchivo distinto", () => { rechaza(texto({ ...valido(), tipoArchivo: "reporte" })); });
  it("versión futura (> 2)", () => {
    const r = rechaza(texto({ ...valido(), version: 3 }));
    if (!r.ok) expect(r.mensaje).toBe(`${MENSAJE_RESPALDO_INVALIDO}. ${MENSAJE_ACTUALIZAR_APP}`);
  });
  it("falta una lista", () => { rechaza(conDatos((d) => { delete d.eliminados; })); });
  it("monto no entero", () => { rechaza(conDatos((d) => { (d.gastos[0] as { monto: number }).monto = 10.5; })); });
  it("monto negativo", () => { rechaza(conDatos((d) => { (d.gastos[0] as { monto: number }).monto = -1; })); });
  it("gasto con monto 0", () => { rechaza(conDatos((d) => { (d.gastos[0] as { monto: number }).monto = 0; })); });
  it("fecha inválida", () => { rechaza(conDatos((d) => { (d.gastos[0] as { fecha: string }).fecha = "2026-13-01"; })); });
  it("tipo inexistente", () => { rechaza(conDatos((d) => { (d.gastos[0] as { tipoId: string }).tipoId = "fantasma"; })); });
  it("presupuesto que supera ingresos", () => {
    rechaza(conDatos((d) => { d.presupuestos.push(presupuesto({ id: "2026-03", proyectados: { otros: 200000 } })); }));
  });
  it("id repetido", () => { rechaza(conDatos((d) => { d.gastos.push(d.gastos[0]); })); });
  it("un respaldo generado es válido", () => expect(validarRespaldo(texto(valido()), tiposBase()).ok).toBe(true));

  it("crearRespaldo incluye los ítems y la versión 2", () => {
    const r = valido();
    expect(r.version).toBe(2);
    expect(r.datos.items).toEqual([...ITEMS_SUGERIDOS]);
  });

  it("acepta un respaldo v1 y lo migra", () => {
    const r = JSON.parse(texto(valido()));
    r.version = 1;
    delete r.datos.items;
    const v = validarRespaldo(texto(r), tiposBase());
    expect(v.ok).toBe(true);
    if (v.ok) {
      expect(v.respaldo.version).toBe(2);
      expect(v.respaldo.datos.items).toEqual([...ITEMS_SUGERIDOS]);
    }
  });

  it("v2 sin lista de ítems", () => { rechaza(conDatos((d) => { delete d.items; })); });
  it("ítem sin id", () => { rechaza(conDatos((d) => { d.items?.push({ id: "", tipoId: "otros", nombre: "x", modificado: T1 }); })); });
  it("ítem con nombre inválido", () => { rechaza(conDatos((d) => { d.items?.push(item({ id: "n", tipoId: "otros", nombre: "luz*" })); })); });
  it("ítem con nombre de 41 caracteres", () => { rechaza(conDatos((d) => { d.items?.push(item({ id: "n", tipoId: "otros", nombre: "a".repeat(41) })); })); });
  it("ítem con fecha inválida", () => { rechaza(conDatos((d) => { d.items?.push({ id: "n", tipoId: "otros", nombre: "x", modificado: "ayer" }); })); });
  it("ids de ítem repetidos", () => { rechaza(conDatos((d) => { d.items?.push(item({ id: "otros--varios", tipoId: "necesarios", nombre: "otro" })); })); });
  it("ítem de un tipo inexistente", () => { rechaza(conDatos((d) => { d.items?.push(item({ id: "n", tipoId: "fantasma", nombre: "x" })); })); });
  it("dos ítems con el mismo nombre normalizado en el mismo tipo", () => {
    rechaza(conDatos((d) => { d.items?.push(item({ id: "n", tipoId: "servicios-basicos", nombre: "Lúz " })); }));
  });
  it("ítem de un tipo que solo existe en el teléfono es válido", () => {
    const t = conDatos((d) => { d.items?.push(item({ id: "n", tipoId: "m", nombre: "comida" })); });
    expect(validarRespaldo(t, [...tiposBase(), tipoPersonalizado("m", "mascotas")]).ok).toBe(true);
  });
  it("un itemId de gasto inexistente no invalida", () => {
    const t = conDatos((d) => { (d.gastos[0] as { itemId?: string }).itemId = "fantasma"; });
    expect(validarRespaldo(t, tiposBase()).ok).toBe(true);
  });
  it("nombre", () => expect(nombreRespaldo("2026-11-27")).toBe("HomePaymentControl-respaldo-2026-11-27.json"));
});

const respaldoDe = (d: Parameters<typeof crearRespaldo>[0]): Respaldo => crearRespaldo(d, AHORA);

describe("combinar", () => {
  it("datos disjuntos (US6-2)", () => {
    const local = datos({ gastos: [gasto({ id: "l1", fecha: "2026-01-01", monto: 100, tipoId: "otros" })] });
    const otro = datos({ gastos: [gasto({ id: "r1", fecha: "2026-01-02", monto: 200, tipoId: "otros" }), gasto({ id: "r2", fecha: "2026-01-03", monto: 300, tipoId: "otros" })] });
    const { resultado, resumen } = combinar(local, respaldoDe(otro));
    expect(resultado.gastos.map((g) => g.id).sort()).toEqual(["l1", "r1", "r2"]);
    expect(resumen.nuevos).toBe(2);
    expect(resumen.actualizados).toBe(0);
  });

  it("gana la versión más reciente (US6-3)", () => {
    const base = { id: "x", fecha: "2026-01-01", tipoId: "otros" };
    const local = datos({ gastos: [gasto({ ...base, monto: 100, modificado: T2 })] });
    const viejo = datos({ gastos: [gasto({ ...base, monto: 999, modificado: T1 })] });
    const nuevo = datos({ gastos: [gasto({ ...base, monto: 555, modificado: T3 })] });
    expect(combinar(local, respaldoDe(viejo)).resultado.gastos[0]?.monto).toBe(100);
    const r = combinar(local, respaldoDe(nuevo));
    expect(r.resultado.gastos[0]?.monto).toBe(555);
    expect(r.resumen.actualizados).toBe(1);
  });

  it("eliminado después del respaldo sigue eliminado y no cuenta como nuevo (US6-4)", () => {
    const local = datos({ eliminados: [{ entidad: "gasto", id: "x", eliminado: T2 }] });
    const resp = datos({ gastos: [gasto({ id: "x", fecha: "2026-01-01", monto: 100, tipoId: "otros", modificado: T1 })] });
    const { resultado, resumen } = combinar(local, respaldoDe(resp));
    expect(resultado.gastos).toHaveLength(0);
    expect(resumen.nuevos).toBe(0);
    expect(resultado.eliminados).toContainEqual({ entidad: "gasto", id: "x", eliminado: T2 });
  });

  it("versión posterior a la eliminación vuelve", () => {
    const local = datos({ eliminados: [{ entidad: "gasto", id: "x", eliminado: T1 }] });
    const resp = datos({ gastos: [gasto({ id: "x", fecha: "2026-01-01", monto: 100, tipoId: "otros", modificado: T2 })] });
    const { resultado, resumen } = combinar(local, respaldoDe(resp));
    expect(resultado.gastos).toHaveLength(1);
    expect(resultado.eliminados.some((e) => e.id === "x")).toBe(false);
    expect(resumen.nuevos).toBe(1);
  });

  it("tipos con el mismo nombre se tratan como uno", () => {
    const local = datos({ tipos: [...tiposBase(), tipoPersonalizado("loc", "Hogar")] });
    const resp = datos({
      tipos: [...tiposBase(), tipoPersonalizado("rem", "hogar")],
      gastos: [gasto({ id: "r", fecha: "2026-01-01", monto: 100, tipoId: "rem" })],
      presupuestos: [presupuesto({ id: "2026-01", proyectados: { rem: 500 } })],
    });
    const { resultado } = combinar(local, respaldoDe(resp));
    expect(resultado.tipos.filter((t) => !t.predeterminado)).toHaveLength(1);
    expect(resultado.gastos[0]?.tipoId).toBe("loc");
    expect(resultado.presupuestos[0]?.proyectados).toEqual({ loc: 500 });
  });

  it("presupuesto del mismo mes se conserva completo", () => {
    const local = datos({ presupuestos: [presupuesto({ id: "2026-01", proyectados: { otros: 100 }, ahorros: [{ nombre: "A", monto: 10 }], modificado: T1 })] });
    const resp = datos({ presupuestos: [presupuesto({ id: "2026-01", proyectados: { necesarios: 300 }, modificado: T2 })] });
    const p = combinar(local, respaldoDe(resp)).resultado.presupuestos[0];
    expect(p?.proyectados).toEqual({ necesarios: 300 });
    expect(p?.ahorros).toEqual([]);
  });

  it("catalogoConfirmado local no cambia", () => {
    const local = datos({ catalogoConfirmado: false });
    expect(combinar(local, respaldoDe(datos())).resultado.catalogoConfirmado).toBe(false);
  });

  it("es idempotente", () => {
    const local = datos({ gastos: [gasto({ id: "l", fecha: "2026-01-01", monto: 100, tipoId: "otros" })] });
    const resp = respaldoDe(
      datos({
        gastos: [gasto({ id: "r", fecha: "2026-01-01", monto: 100, tipoId: "otros" })],
        eliminados: [{ entidad: "gasto", id: "z", eliminado: T1 }],
      }),
    );
    const primera = combinar(local, resp).resultado;
    const segunda = combinar(primera, resp);
    expect(segunda.resumen.nuevos).toBe(0);
    expect(segunda.resumen.actualizados).toBe(0);
    expect(segunda.resultado.gastos).toHaveLength(2);
  });
});

describe("combinar ítems", () => {
  it("ítems con el mismo nombre normalizado y distinto id se unifican (gana el id local)", () => {
    const local = datos({ items: [...ITEMS_SUGERIDOS, item({ id: "loc", tipoId: "necesarios", nombre: "Farmacia" })] });
    const resp = datos({
      items: [...ITEMS_SUGERIDOS, item({ id: "rem", tipoId: "necesarios", nombre: "fármacia" })],
      gastos: [gasto({ id: "r", fecha: "2026-01-01", monto: 100, tipoId: "necesarios", itemId: "rem" })],
      eliminados: [{ entidad: "item", id: "rem", eliminado: "1999-01-01T00:00:00.000Z" }],
    });
    const { resultado } = combinar(local, respaldoDe(resp));
    expect(resultado.items.filter((i) => i.tipoId === "necesarios" && i.nombre.toLowerCase().includes("rmacia"))).toHaveLength(1);
    expect(resultado.items.some((i) => i.id === "rem")).toBe(false);
    expect(resultado.gastos[0]?.itemId).toBe("loc");
    expect(resultado.eliminados.some((e) => e.id === "rem")).toBe(false);
  });

  it("gana la versión más reciente y una eliminación cuenta como versión", () => {
    const local = datos({ items: [item({ id: "x", tipoId: "otros", nombre: "viejo", modificado: T1 })] });
    const resp = datos({ items: [item({ id: "x", tipoId: "otros", nombre: "nuevo", modificado: T2 })] });
    const r = combinar(local, respaldoDe(resp));
    expect(r.resultado.items.find((i) => i.id === "x")?.nombre).toBe("nuevo");

    const borrado = datos({ items: [], eliminados: [{ entidad: "item", id: "x", eliminado: T3 }] });
    const r2 = combinar(borrado, respaldoDe(resp));
    expect(r2.resultado.items.some((i) => i.id === "x")).toBe(false);
    expect(r2.resultado.eliminados).toContainEqual({ entidad: "item", id: "x", eliminado: T3 });
  });

  it("un sugerido eliminado localmente no reaparece al restaurar un respaldo v1", () => {
    const local = datos({
      items: ITEMS_SUGERIDOS.filter((i) => i.id !== "servicios-basicos--luz"),
      eliminados: [{ entidad: "item", id: "servicios-basicos--luz", eliminado: T1 }],
    });
    const r = JSON.parse(texto(crearRespaldo(datos(), AHORA)));
    r.version = 1;
    delete r.datos.items;
    const v = validarRespaldo(texto(r), tiposBase());
    if (!v.ok) throw new Error(v.mensaje);
    const { resultado } = combinar(local, v.respaldo);
    expect(resultado.items.some((i) => i.id === "servicios-basicos--luz")).toBe(false);
  });

  it("descarta ítems de tipos inexistentes y limpia itemId inexistentes", () => {
    const local = datos({ eliminados: [{ entidad: "tipo", id: "m", eliminado: T3 }] });
    const resp = datos({
      tipos: [...tiposBase(), tipoPersonalizado("m", "mascotas")],
      items: [...ITEMS_SUGERIDOS, item({ id: "vet", tipoId: "m", nombre: "veterinario" })],
      gastos: [gasto({ id: "g", fecha: "2026-01-01", monto: 100, tipoId: "otros", itemId: "fantasma" })],
    });
    const { resultado } = combinar(local, respaldoDe(resp));
    expect(resultado.items.some((i) => i.id === "vet")).toBe(false);
    expect(resultado.gastos[0]?.itemId).toBeUndefined();
  });

  it("alinea el tipoId del gasto con el de su ítem", () => {
    const local = datos({ items: ITEMS_SUGERIDOS.map((i) => (i.id === "servicios-basicos--luz" ? { ...i, tipoId: "necesarios", modificado: T3 } : i)) });
    const resp = datos({ gastos: [gasto({ id: "g", fecha: "2026-01-01", monto: 100, tipoId: "servicios-basicos", itemId: "servicios-basicos--luz" })] });
    const { resultado } = combinar(local, respaldoDe(resp));
    expect(resultado.gastos[0]?.tipoId).toBe("necesarios");
  });

  it("los ítems cuentan en el resumen", () => {
    const local = datos();
    const resp = datos({ items: [...ITEMS_SUGERIDOS, item({ id: "n", tipoId: "otros", nombre: "regalos" })] });
    const { resumen } = combinar(local, respaldoDe(resp));
    expect(resumen.nuevos).toBe(1);
    expect(resumen.sinCambios).toBe(5 + ITEMS_SUGERIDOS.length);
  });
});
