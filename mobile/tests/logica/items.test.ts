import { ITEMS_SUGERIDOS } from "../../src/datos/modelo";
import { aplicarEliminarItem, aplicarMoverItem, buscarItems, itemsDeTipo, ordenarItems, resumenPorTipo, tiposSinItemsBuscados, usoItem } from "../../src/logica/calculos";
import { normalizarTexto, validarEliminarItem, validarItem } from "../../src/logica/validaciones";
import { datos, gasto, item, presupuesto, tipoPersonalizado, tiposBase } from "./ayuda";

describe("normalizarTexto y orden de ítems", () => {
  it("ignora mayúsculas, espacios externos y tildes", () => {
    expect(normalizarTexto("Luz")).toBe("luz");
    expect(normalizarTexto("luz ")).toBe("luz");
    expect(normalizarTexto("lúz")).toBe("luz");
    expect(normalizarTexto("ÁÉÍÓÚÜ ñ")).toBe("aeiouu ñ");
  });

  it("teléfono ordena como telefono", () => {
    const items = [item({ id: "1", tipoId: "x", nombre: "tema" }), item({ id: "2", tipoId: "x", nombre: "teléfono" }), item({ id: "3", tipoId: "x", nombre: "tela" })];
    expect(ordenarItems(items).map((i) => i.nombre)).toEqual(["tela", "teléfono", "tema"]);
  });

  it("necesarios en orden alfabético", () => {
    expect(itemsDeTipo(ITEMS_SUGERIDOS, "necesarios").map((i) => i.nombre)).toEqual([
      "alimentación",
      "educación",
      "salud",
      "transporte",
      "vivienda",
    ]);
  });

  it("los sugeridos tienen id fijo tipoId--slug", () => {
    expect(ITEMS_SUGERIDOS.map((i) => i.id)).toContain("servicios-basicos--luz");
    expect(ITEMS_SUGERIDOS.map((i) => i.id)).toContain("pago-deudas--tarjeta-de-credito");
    expect(ITEMS_SUGERIDOS).toHaveLength(16);
  });
});

describe("buscarItems (US1)", () => {
  const tipos = tiposBase();
  const pares = (texto: string) => buscarItems(tipos, ITEMS_SUGERIDOS, texto).map((p) => `${p.tipo.nombre} › ${p.item.nombre}`);

  it("luz", () => expect(pares("luz")).toEqual(["servicios básicos › luz"]));
  it.each(["tel", "telefono", "TELÉFONO "])("%p encuentra teléfono", (t) => expect(pares(t)).toEqual(["servicios básicos › teléfono"]));
  it("coincidir con la categoría trae todos sus ítems", () =>
    expect(pares("servicios")).toEqual(["servicios básicos › agua", "servicios básicos › internet", "servicios básicos › luz", "servicios básicos › teléfono"]));
  it.each(["", "   "])("texto vacío %p → lista vacía", (t) => expect(pares(t)).toEqual([]));
  it("sin coincidencias → lista vacía", () => expect(pares("zzz")).toEqual([]));
  it("ordena por categoría (orden del catálogo) y luego por ítem", () => {
    const conMascotas = [...tipos, tipoPersonalizado("m", "mascotas", -1)];
    const items = [...ITEMS_SUGERIDOS, item({ id: "c", tipoId: "m", nombre: "comida" })];
    expect(buscarItems(conMascotas, items, "comida").map((p) => `${p.tipo.nombre} › ${p.item.nombre}`)).toEqual([
      "mascotas › comida",
      "no necesarios › comida fuera",
    ]);
  });
});

describe("tiposSinItemsBuscados (FR-018)", () => {
  const tipos = [...tiposBase(), tipoPersonalizado("m", "mascotas")];
  const nombres = (texto: string) => tiposSinItemsBuscados(tipos, ITEMS_SUGERIDOS, texto).map((t) => t.nombre);

  it("categoría sin ítems que coincide", () => expect(nombres("masc")).toEqual(["mascotas"]));
  it("sin distinguir mayúsculas ni tildes", () => expect(nombres("MÁSCOTAS ")).toEqual(["mascotas"]));
  it("categoría con ítems no cuenta", () => expect(nombres("servicios")).toEqual([]));
  it.each(["", "   "])("texto vacío %p → lista vacía", (t) => expect(nombres(t)).toEqual([]));
  it("con ítems deja de aparecer", () =>
    expect(tiposSinItemsBuscados(tipos, [...ITEMS_SUGERIDOS, item({ id: "c", tipoId: "m", nombre: "comida" })], "masc")).toEqual([]));
});

describe("validarItem (US2)", () => {
  const items = [...ITEMS_SUGERIDOS, item({ id: "f", tipoId: "necesarios", nombre: "farmacia" })];
  const error = (form: { id?: string; tipoId: string; nombre: string }) => {
    const r = validarItem(form, items);
    return r.ok ? null : r.error;
  };

  it.each(["", "   "])("vacío %p", (nombre) => expect(error({ tipoId: "necesarios", nombre })).toBe("El nombre es obligatorio"));
  it("41 caracteres", () => expect(error({ tipoId: "necesarios", nombre: "a".repeat(41) })).toBe("El nombre debe tener como máximo 40 caracteres"));
  it("40 caracteres con espacios externos es válido", () => expect(error({ tipoId: "necesarios", nombre: ` ${"a".repeat(40)} ` })).toBeNull());
  it("caracteres no permitidos", () =>
    expect(error({ tipoId: "necesarios", nombre: "luz*" })).toBe("Usa solo letras, números, espacios y los signos . , - /"));
  it.each(["Cta. Cte./2-a, b", "Ñandú ü", "dos  espacios"])("acepta %p", (nombre) => expect(error({ tipoId: "otros", nombre })).toBeNull());
  it.each(["Farmacia", "fármacia "])("repetido en la categoría %p", (nombre) =>
    expect(error({ tipoId: "necesarios", nombre })).toBe("Ya existe un ítem con ese nombre en esta categoría"));
  it("mismo nombre en otra categoría", () => expect(error({ tipoId: "otros", nombre: "farmacia" })).toBeNull());
  it("renombrar excluye el propio id", () => expect(error({ id: "f", tipoId: "necesarios", nombre: "Farmacia" })).toBeNull());
  it("renombrar a otro existente", () =>
    expect(error({ id: "f", tipoId: "necesarios", nombre: "salud" })).toBe("Ya existe un ítem con ese nombre en esta categoría"));
  it("mover a una categoría que ya tiene ese nombre", () =>
    expect(error({ id: "servicios-basicos--luz", tipoId: "otros", nombre: "Varios" })).toBe("Ya existe un ítem con ese nombre en la categoría de destino"));
  it("mover a una categoría sin ese nombre", () => expect(error({ id: "servicios-basicos--luz", tipoId: "otros", nombre: "luz" })).toBeNull());
});

describe("uso, eliminar y mover ítems (US2)", () => {
  const AHORA = "2026-11-27T10:00:00.000Z";
  const LUZ = "servicios-basicos--luz";
  const conLuz = (n: number) =>
    Array.from({ length: n }, (_, i) => gasto({ id: `luz${i}`, fecha: "2026-03-10", monto: 1000, tipoId: "servicios-basicos", itemId: LUZ }));
  const base = datos({
    gastos: [...conLuz(3), gasto({ id: "agua", fecha: "2026-03-10", monto: 500, tipoId: "servicios-basicos", itemId: "servicios-basicos--agua" })],
    presupuestos: [presupuesto({ id: "2026-03", proyectados: { "servicios-basicos": 5000 } })],
    eliminados: [{ entidad: "gasto", id: "viejo", eliminado: AHORA }],
  });
  const luz = base.items.find((i) => i.id === LUZ)!;

  it("usoItem cuenta solo gastos vigentes", () => {
    expect(usoItem(base, LUZ)).toBe(3);
    expect(usoItem(base, "otros--varios")).toBe(0);
  });

  it("no se elimina un ítem en uso (plural y singular)", () => {
    expect(validarEliminarItem(luz, datos({ gastos: conLuz(4) }))).toEqual({ ok: false, error: '"luz" está asociado a 4 gastos.' });
    expect(validarEliminarItem(luz, datos({ gastos: conLuz(1) }))).toEqual({ ok: false, error: '"luz" está asociado a 1 gasto.' });
    expect(validarEliminarItem(luz, datos())).toEqual({ ok: true });
  });

  it("aplicarEliminarItem quita el ítem y lo registra", () => {
    const r = aplicarEliminarItem(base, "otros--varios", AHORA);
    expect(r.items.some((i) => i.id === "otros--varios")).toBe(false);
    expect(r.eliminados).toContainEqual({ entidad: "item", id: "otros--varios", eliminado: AHORA });
  });

  it("aplicarMoverItem lleva el ítem y todos sus gastos al destino", () => {
    const r = aplicarMoverItem(base, LUZ, "necesarios", AHORA);
    expect(r.items.find((i) => i.id === LUZ)).toMatchObject({ tipoId: "necesarios", modificado: AHORA });
    const movidos = r.gastos.filter((g) => g.itemId === LUZ);
    expect(movidos).toHaveLength(3);
    expect(movidos.every((g) => g.tipoId === "necesarios" && g.modificado === AHORA)).toBe(true);
    expect(r.gastos.find((g) => g.id === "agua")).toBe(base.gastos.find((g) => g.id === "agua"));
    expect(r.presupuestos).toBe(base.presupuestos);

    const antes = resumenPorTipo(base.gastos, base.tipos);
    const despues = resumenPorTipo(r.gastos, r.tipos);
    const total = (filas: typeof antes, id: string) => filas.find((f) => f.tipo.id === id)?.totalGastos ?? 0;
    expect(total(antes, "servicios-basicos") - total(despues, "servicios-basicos")).toBe(3000);
    expect(total(despues, "necesarios") - total(antes, "necesarios")).toBe(3000);
  });
});
