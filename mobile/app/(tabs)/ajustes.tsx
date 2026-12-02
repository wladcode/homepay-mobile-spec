import { router } from "expo-router";
import { useState } from "react";

import { compartirRespaldo, elegirArchivoRespaldo } from "../../src/datos/almacen";
import { useDatos } from "../../src/datos/contexto";
import { combinar, validarRespaldo } from "../../src/logica/respaldo";
import { Aviso } from "../../src/ui/Aviso";
import { Boton, Pantalla, Seccion } from "../../src/ui/controles";
import { mostrarDialogo } from "../../src/ui/dialogo";
import { Tarjeta } from "../../src/ui/Tarjeta";
import { Texto } from "../../src/ui/Texto";

export default function PantallaAjustes() {
  const { datos, reemplazarDatos } = useDatos();
  const [ocupado, setOcupado] = useState<"respaldo" | "restaurar" | null>(null);

  const generar = async () => {
    setOcupado("respaldo");
    try {
      await compartirRespaldo(datos);
    } catch {
      mostrarDialogo("No se pudo generar el respaldo", "Ocurrió un problema al crear el archivo. Intenta de nuevo.");
    } finally {
      setOcupado(null);
    }
  };

  const restaurar = async () => {
    setOcupado("restaurar");
    let texto: string | null;
    try {
      texto = await elegirArchivoRespaldo();
    } catch {
      texto = "";
    } finally {
      setOcupado(null);
    }
    if (texto === null) return;

    const validacion = validarRespaldo(texto, datos.tipos);
    if (!validacion.ok) {
      mostrarDialogo("Respaldo no válido", validacion.mensaje);
      return;
    }
    const { resultado, resumen } = combinar(datos, validacion.respaldo);
    mostrarDialogo(
      "Restaurar respaldo",
      `Se agregarán ${resumen.nuevos} registros nuevos, se actualizarán ${resumen.actualizados} y ${resumen.sinCambios} quedan sin cambios. ¿Restaurar?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Restaurar",
          onPress: () => {
            reemplazarDatos(resultado);
            mostrarDialogo("Respaldo restaurado", "Los datos del respaldo se combinaron con los de este teléfono.");
          },
        },
      ],
    );
  };

  return (
    <Pantalla>
      <Seccion titulo="Catálogo de tipos de gasto">
        <Tarjeta>
          <Texto nivel="secundario">Agrega tipos propios, cambia colores, descripciones y el orden de los tipos.</Texto>
        </Tarjeta>
        {!datos.catalogoConfirmado ? (
          <>
            <Aviso tipo="advertencia" texto="El catálogo aún no está confirmado." />
            <Boton titulo="Revisar y confirmar catálogo" variante="secundario" onPress={() => router.push("/confirmar-catalogo")} />
          </>
        ) : null}
        <Boton titulo="Abrir catálogo" variante="secundario" onPress={() => router.push("/catalogo")} />
      </Seccion>

      <Seccion titulo="Respaldo">
        <Tarjeta>
          <Texto nivel="secundario">
            El respaldo es un archivo con todo tu catálogo, gastos y presupuestos de todos los años. Al generarlo, eliges dónde
            guardarlo (Drive, correo, Archivos…).
          </Texto>
          <Texto nivel="secundario">Al restaurar, los datos del archivo se combinan con los de este teléfono, sin duplicados. Antes de aplicar verás un resumen.</Texto>
          <Texto nivel="secundario">
            El respaldo no tiene contraseña. Tus datos solo salen del teléfono si tú compartes el archivo.
          </Texto>
        </Tarjeta>
        <Boton titulo="Generar respaldo" onPress={generar} deshabilitado={ocupado === "restaurar"} cargando={ocupado === "respaldo"} />
        <Boton titulo="Restaurar respaldo" variante="secundario" onPress={restaurar} deshabilitado={ocupado === "respaldo"} cargando={ocupado === "restaurar"} />
      </Seccion>
    </Pantalla>
  );
}
