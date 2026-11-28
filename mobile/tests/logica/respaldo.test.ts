import { combinar, crearRespaldo, MENSAJE_RESPALDO_INVALIDO, nombreRespaldo, validarRespaldo, type Respaldo } from "../../src/logica/respaldo";
import { datos, gasto, presupuesto, tipoPersonalizado, tiposBase } from "./ayuda";

const AHORA = "2026-11-27T10:00:00.000Z";
const T1 = "2026-05-01T00:00:00.000Z";
const T2 = "2026-06-01T00:00:00.000Z";
const T3 = "2026-07-01T00:00:00.000Z";

const texto = (r: unknown) => JSON.stringify(r);
const valido = () => crearRespaldo(datos({ gastos: [gasto({ id: "a", fecha: "2026-03-01", monto: 100, tipoId: "otros" })] }), AHORA);
type DatosCrudos = { gastos: unknown[]; presupuestos: unknown[]; eliminados?: unknown[] };
const conDatos = (cambio: (d: DatosCrudos) => void) => {
  const r = JSON.parse(texto(valido()));
  cambio(r.datos);
  return texto(r);
};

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
  it("versión futura", () => {
    const r = rechaza(texto({ ...valido(), version: 2 }));
    if (!r.ok) expect(r.mensaje).toContain("Actualiza la aplicación para restaurar este respaldo");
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
