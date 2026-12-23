import { DarkTheme, DefaultTheme, ThemeProvider, type Theme } from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import "../global.css";
import "../src/tema/nativewind";
import { ToastApp } from "../src/componentes/ToastApp";
import { CarritoProvider } from "../src/context/ContextoCarrito";
import { FavoritosProvider } from "../src/context/ContextoFavoritos";
import { useAplicarApariencia } from "../src/tema/apariencia";
import { colores, coloresOscuros } from "../src/tema/tokens";
import { useEsOscuro } from "../src/tema/useColores";

export const unstable_settings = {
  anchor: "(client-tabs)",
};

// Colores de la navegación (fondo detrás de las pantallas y de las transiciones) con la paleta de Speedy.
const temaClaro: Theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, primary: colores.carmesi, background: colores.fondo, card: colores.superficie, text: colores.tinta, border: colores.linea },
};
const temaOscuro: Theme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, primary: colores.carmesi, background: coloresOscuros.fondo, card: coloresOscuros.superficie, text: coloresOscuros.tinta, border: coloresOscuros.linea },
};

export default function RootLayout() {
  // Tema (Claro / Oscuro / Sistema) y tamaño de texto de Preferencias. Cambiarlos no vuelve a montar el Stack.
  useAplicarApariencia();
  const oscuro = useEsOscuro();

  return (
    <FavoritosProvider>
      <CarritoProvider>
        <ThemeProvider value={oscuro ? temaOscuro : temaClaro}>
          <Stack>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="(client-tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="(driver-tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="(restaurante-tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="(soporte-tabs)" options={{ headerShown: false }} />
          </Stack>
          <ToastApp />
          <StatusBar style={oscuro ? "light" : "dark"} />
        </ThemeProvider>
      </CarritoProvider>
    </FavoritosProvider>
  );
}
