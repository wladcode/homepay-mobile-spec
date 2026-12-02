import { Tabs } from "expo-router/js-tabs";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icono, type NombreIcono } from "../../src/ui/Icono";
import { SelectorAnio } from "../../src/ui/SelectorAnio";
import { Texto } from "../../src/ui/Texto";
import { colores, escalaMaximaTexto, espacio, icono, medidas, radio, tipografia } from "../../src/ui/tema";

// Píldora de la pestaña activa: ícono de 24 con 16 a los lados y 4 arriba y abajo (56 × 32).
const PILDORA = { ancho: icono.normal + espacio[4] * 2, alto: icono.normal + espacio[1] * 2 };
const RELLENO_ARRIBA = espacio[2];
const ENTRE_ICONO_Y_ETIQUETA = espacio[1];
const RELLENO_ABAJO = espacio[1];
const LINEAS_ETIQUETA = 2; // D3: con el texto agrandado la etiqueta puede ocupar dos líneas.

/** Ícono de la pestaña: activo en acentoOscuro sobre la píldora acentoSuave (FR-029, FR-008b). */
const iconoPestana = (nombre: NombreIcono) =>
  function IconoPestana({ focused }: { focused: boolean }) {
    return (
      <View style={[estilos.pildora, focused && estilos.pildoraActiva]}>
        <Icono nombre={nombre} color={focused ? colores.acentoOscuro : colores.tintaSecundaria} />
      </View>
    );
  };

/** Etiqueta en el tamaño de `etiqueta`, sin mayúsculas, hasta 2 líneas (D3). */
const etiquetaPestana = (titulo: string) =>
  function EtiquetaPestana({ focused }: { focused: boolean }) {
    return (
      <Texto nivel="etiqueta" sinMayusculas numberOfLines={LINEAS_ETIQUETA} style={[estilos.etiqueta, { color: focused ? colores.acento : colores.tintaSecundaria }]}>
        {titulo}
      </Texto>
    );
  };

const tituloCabecera = ({ children }: { children: string }) => (
  <Texto nivel="tituloPantalla" accessibilityRole="header" numberOfLines={1}>
    {children}
  </Texto>
);

const selectorAnio = () => <SelectorAnio />;

const pestana = (titulo: string, nombre: NombreIcono, conAnio: boolean) => ({
  title: titulo,
  tabBarIcon: iconoPestana(nombre),
  tabBarLabel: etiquetaPestana(titulo),
  headerRight: conAnio ? selectorAnio : undefined,
});

export default function TabsLayout() {
  const margenes = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  // La librería usa una altura fija si no es numérica; se calcula con el contenido real y el margen
  // inferior del sistema (barra de navegación de Android), que la librería suma como relleno.
  const altoEtiqueta = Math.ceil(tipografia.etiqueta.interlineado * Math.min(fontScale, escalaMaximaTexto)) * LINEAS_ETIQUETA;
  const altoBarra = RELLENO_ARRIBA + PILDORA.alto + ENTRE_ICONO_Y_ETIQUETA + altoEtiqueta + RELLENO_ABAJO + margenes.bottom;

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colores.fondo },
        headerShadowVisible: false,
        headerTitle: tituloCabecera,
        headerTitleAlign: "left",
        headerTitleContainerStyle: { marginLeft: medidas.margenPantalla },
        tabBarStyle: { backgroundColor: colores.superficie, borderTopWidth: 1, borderTopColor: colores.borde, height: altoBarra },
        tabBarItemStyle: estilos.pestana,
        tabBarIconStyle: estilos.cajaIcono,
        sceneStyle: { backgroundColor: colores.fondo },
      }}
    >
      <Tabs.Screen name="index" options={pestana("Día", "dia", true)} />
      <Tabs.Screen name="presupuesto" options={pestana("Presupuesto", "presupuesto", true)} />
      <Tabs.Screen name="dashboard" options={pestana("Dashboard", "dashboard", true)} />
      <Tabs.Screen name="reportes" options={pestana("Reportes", "reportes", true)} />
      <Tabs.Screen name="ajustes" options={pestana("Ajustes", "ajustes", false)} />
    </Tabs>
  );
}

const estilos = StyleSheet.create({
  pestana: { paddingTop: RELLENO_ARRIBA, paddingBottom: RELLENO_ABAJO, paddingHorizontal: espacio[1], gap: ENTRE_ICONO_Y_ETIQUETA },
  // La caja del ícono de la librería mide 31 × 28; se ajusta a la píldora para que no se desborde.
  cajaIcono: { width: PILDORA.ancho, height: PILDORA.alto },
  pildora: { width: PILDORA.ancho, height: PILDORA.alto, borderRadius: radio.completo, alignItems: "center", justifyContent: "center" },
  pildoraActiva: { backgroundColor: colores.acentoSuave },
  etiqueta: { textAlign: "center" },
});
