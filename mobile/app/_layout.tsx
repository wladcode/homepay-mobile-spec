import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { DatosProvider } from "../src/datos/contexto";
import { DialogoHost } from "../src/ui/dialogo";
import { marcarFuentes } from "../src/ui/fuentes";
import { colores, tipografia } from "../src/ui/tema";

// El splash se mantiene hasta que las fuentes cargan o fallan (research R2).
SplashScreen.preventAutoHideAsync().catch(() => {});

const FUENTES = {
  "Fraunces-SemiBold": require("../assets/fonts/Fraunces_72pt-SemiBold.ttf"),
  "Inter-Regular": require("../assets/fonts/Inter_18pt-Regular.ttf"),
  "Inter-Medium": require("../assets/fonts/Inter_18pt-Medium.ttf"),
  "Inter-SemiBold": require("../assets/fonts/Inter_18pt-SemiBold.ttf"),
  MaterialSymbols: require("../assets/fonts/MaterialSymbolsOutlined-300.ttf"),
};

const Cargando = () => (
  <View style={estilos.cargando}>
    <ActivityIndicator size="large" color={colores.acento} accessibilityLabel="Cargando datos" />
  </View>
);

export default function RootLayout() {
  const [cargadas, error] = useFonts(FUENTES);
  const terminado = cargadas || error !== null;
  // Se fija antes de dibujar las pantallas: Texto e Icono lo leen al renderizar.
  if (terminado) marcarFuentes(cargadas && error === null);

  useEffect(() => {
    if (terminado) SplashScreen.hideAsync().catch(() => {});
  }, [terminado]);

  if (!terminado) return null;

  const fuenteTitulo = cargadas && !error ? { fontFamily: tipografia.tituloPantalla.familia } : { fontWeight: tipografia.tituloPantalla.pesoRespaldo };

  return (
    <DatosProvider cargando={<Cargando />}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colores.fondo },
          headerShadowVisible: false,
          headerTintColor: colores.tinta,
          headerTitleStyle: { ...fuenteTitulo, fontSize: tipografia.tituloPantalla.tamano, color: colores.tinta },
          contentStyle: { backgroundColor: colores.fondo },
          headerBackTitle: "Atrás",
        }}
      >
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
