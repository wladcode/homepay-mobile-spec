import { buscarItems, comparativaMeses, filtrarGastos, resumenPorTipo } from "../../src/logica/calculos";
import { combinar, crearRespaldo } from "../../src/logica/respaldo";
import { datos, gasto, item, tiposBase } from "./ayuda";

const generar = (prefijo: string) =>
  Array.from({ length: 5000 }, (_, i) =>
    gasto({
      id: `${prefijo}${i}`,
      fecha: `2026-${String((i % 12) + 1).padStart(2, "0")}-${String((i % 28) + 1).padStart(2, "0")}`,
      monto: 100 + i,
      tipoId: "otros",
      modificado: new Date(Date.UTC(2026, 0, 1, 0, 0, i)).toISOString(),
    }),
  );

const medir = (fn: () => unknown): number => {
  const inicio = performance.now();
  fn();
  return performance.now() - inicio;
};

const MESES = Array.from({ length: 12 }, (_, i) => `2026-${String(i + 1).padStart(2, "0")}`);

it("cálculos con 5.000 gastos en menos de 100 ms", () => {
  const d = datos({ gastos: generar("a") });
  expect(medir(() => resumenPorTipo(filtrarGastos(d.gastos, { desde: "2026-01-01", hasta: "2026-12-31", reposicion: "todos" }), d.tipos))).toBeLessThan(100);
  expect(medir(() => comparativaMeses(d, MESES))).toBeLessThan(100);
  const otro = datos({ gastos: generar("b") });
  expect(medir(() => combinar(d, crearRespaldo(otro, "2026-11-27T00:00:00.000Z")))).toBeLessThan(100);
});

it("buscarItems con ~200 ítems en menos de 50 ms", () => {
  const tipos = tiposBase();
  const items = Array.from({ length: 200 }, (_, i) => item({ id: `i${i}`, tipoId: tipos[i % tipos.length]!.id, nombre: `ítem número ${i}` }));
  expect(medir(() => buscarItems(tipos, items, "numero 1"))).toBeLessThan(50);
});
