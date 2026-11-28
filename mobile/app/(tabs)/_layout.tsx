import { Tabs } from "expo-router/js-tabs";

import { SelectorAnio } from "../../src/ui/SelectorAnio";
import { Texto } from "../../src/ui/Texto";
import { colores, texto } from "../../src/ui/tema";

const icono = (emoji: string) => () => <Texto style={{ fontSize: texto.tituloSeccion.tamano }}>{emoji}</Texto>;

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colores.superficie },
        headerTitleStyle: { fontSize: texto.tituloPantalla.tamano, fontWeight: texto.tituloPantalla.peso, color: colores.texto },
        headerTitleAlign: "left",
        headerRight: () => <SelectorAnio />,
        tabBarActiveTintColor: colores.primario,
        tabBarInactiveTintColor: colores.textoSecundario,
        tabBarStyle: { backgroundColor: colores.superficie },
        tabBarLabelStyle: { fontSize: texto.secundario.tamano, fontWeight: "600" },
        sceneStyle: { backgroundColor: colores.fondo },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Día", tabBarIcon: icono("📅") }} />
      <Tabs.Screen name="presupuesto" options={{ title: "Presupuesto", tabBarIcon: icono("💰") }} />
      <Tabs.Screen name="dashboard" options={{ title: "Dashboard", tabBarIcon: icono("📊") }} />
      <Tabs.Screen name="reportes" options={{ title: "Reportes", tabBarIcon: icono("📄") }} />
      <Tabs.Screen name="ajustes" options={{ title: "Ajustes", tabBarIcon: icono("⚙️") }} />
    </Tabs>
  );
}
