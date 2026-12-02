import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { DatosProvider } from "../src/datos/contexto";
import { DialogoHost } from "../src/ui/dialogo";
import { colores, texto } from "../src/ui/tema";

const Cargando = () => (
  <View style={estilos.cargando}>
    <ActivityIndicator size="large" color={colores.primario} accessibilityLabel="Cargando datos" />
  </View>
);

const opcionesCabecera = {
  headerStyle: { backgroundColor: colores.superficie },
  headerTintColor: colores.primario,
  headerTitleStyle: { fontSize: texto.tituloPantalla.tamano, fontWeight: texto.tituloPantalla.peso, color: colores.texto },
  headerShadowVisible: true,
  contentStyle: { backgroundColor: colores.fondo },
} as const;

export default function RootLayout() {
  return (
    <DatosProvider cargando={<Cargando />}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ ...opcionesCabecera, headerBackTitle: "Atrás" }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="confirmar-catalogo" options={{ title: "Confirmar catálogo" }} />
        <Stack.Screen name="gasto" options={{ title: "Gasto", presentation: "modal" }} />
        <Stack.Screen name="catalogo" options={{ title: "Catálogo" }} />
        <Stack.Screen name="items" options={{ title: "Ítems" }} />
      </Stack>
      <DialogoHost />
    </DatosProvider>
  );
}

const estilos = StyleSheet.create({
  cargando: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colores.fondo },
});
