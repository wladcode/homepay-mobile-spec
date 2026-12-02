import { router } from "expo-router";
import { StyleSheet, View } from "react-native";

import { useDatos } from "../src/datos/contexto";
import { itemsDeTipo, ordenarTipos } from "../src/logica/calculos";
import { Boton, Pantalla, Seccion } from "../src/ui/controles";
import { FilaTabla } from "../src/ui/Tabla";
import { Tarjeta } from "../src/ui/Tarjeta";
import { Texto } from "../src/ui/Texto";
import { espacio } from "../src/ui/tema";

export default function ConfirmarCatalogo() {
  const { datos, confirmarCatalogo } = useDatos();
  const tipos = ordenarTipos(datos.tipos);

  const confirmar = () => {
    confirmarCatalogo();
    router.back();
  };

  return (
    <Pantalla>
      <Texto>
        Antes de registrar gastos, revisa el catálogo de tipos de gasto. Puedes usarlo tal como está o personalizarlo
        agregando tus propios tipos.
      </Texto>
      {datos.catalogoConfirmado ? <Texto nivel="secundario">El catálogo ya está confirmado.</Texto> : null}
      <Seccion titulo="Tipos de gasto">
        <Tarjeta>
          {tipos.map((t, i) => (
            <FilaTabla key={t.id} ultima={i === tipos.length - 1}>
              <View style={[estilos.punto, { backgroundColor: t.color }]} />
              <View style={estilos.flex}>
                <Texto style={estilos.nombre}>{t.nombre}</Texto>
                {t.descripcion ? <Texto nivel="secundario">{t.descripcion}</Texto> : null}
                <ItemsDelTipo nombres={itemsDeTipo(datos.items, t.id).map((i) => i.nombre)} />
              </View>
            </FilaTabla>
          ))}
        </Tarjeta>
      </Seccion>
      <Boton titulo="Confirmar catálogo" onPress={confirmar} />
      <Boton titulo="Personalizar catálogo" variante="secundario" onPress={() => router.push("/catalogo")} />
    </Pantalla>
  );
}

const ItemsDelTipo = ({ nombres }: { nombres: string[] }) =>
  nombres.length > 0 ? (
    <Texto nivel="secundario" style={estilos.items}>
      {nombres.join(", ")}
    </Texto>
  ) : null;

const estilos = StyleSheet.create({
  items: { fontStyle: "italic" },
  flex: { flex: 1 },
  nombre: { fontWeight: "600" },
  punto: { width: espacio.m, height: espacio.m, borderRadius: espacio.m / 2 },
});
