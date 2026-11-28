import { dialogoActual, mostrarDialogo, pulsarBoton } from "../../src/ui/dialogo";

afterEach(() => {
  while (dialogoActual()) pulsarBoton({ text: "x" });
});

it("sin botones muestra OK", () => {
  mostrarDialogo("Título", "Mensaje");
  expect(dialogoActual()).toEqual({ titulo: "Título", mensaje: "Mensaje", botones: [{ text: "OK" }] });
});

it("cierra antes de ejecutar y encola el diálogo que abre la acción", () => {
  const orden: string[] = [];
  mostrarDialogo("Primero", undefined, [
    { text: "Cancelar", style: "cancel" },
    {
      text: "Seguir",
      onPress: () => {
        orden.push(`abierto:${dialogoActual()?.titulo ?? "ninguno"}`);
        mostrarDialogo("Segundo");
      },
    },
  ]);
  pulsarBoton(dialogoActual()!.botones[1]!);
  expect(orden).toEqual(["abierto:ninguno"]);
  expect(dialogoActual()?.titulo).toBe("Segundo");
});

it("Cancelar no ejecuta la acción", () => {
  const accion = jest.fn();
  mostrarDialogo("Eliminar", "¿Seguro?", [{ text: "Cancelar", style: "cancel" }, { text: "Eliminar", style: "destructive", onPress: accion }]);
  pulsarBoton(dialogoActual()!.botones[0]!);
  expect(accion).not.toHaveBeenCalled();
  expect(dialogoActual()).toBeNull();
});
