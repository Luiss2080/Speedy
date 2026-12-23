import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

import { HapticTab } from "@/components/haptic-tab";

import { useReducirMovimiento } from "../../src/componentes/useReducirMovimiento";
import { useDisposicion } from "../../src/componentes/useDisposicion";
import { useColores } from "../../src/tema/useColores";

/** Pestañas de la cuenta de restaurante: pedidos de la cocina, menú y perfil. */
export default function RestauranteTabsLayout() {
  const colores = useColores();
  // Al cambiar de pestaña la pantalla entra con un pequeño desplazamiento (sin él si se pidió reducir movimiento).
  const reducir = useReducirMovimiento();
  // En tablet las pestañas quedan agrupadas al centro (no repartidas en todo el ancho).
  const { ancho } = useDisposicion();
  const margenTabs = Math.max(0, (ancho - 720) / 2);
  return (
    <Tabs
      screenOptions={{
        animation: reducir ? "none" : "shift",
        tabBarButton: HapticTab,
        tabBarActiveTintColor: colores.carmesiOscuro,
        tabBarInactiveTintColor: colores.gris,
        headerShown: false,
        tabBarStyle: { borderTopLeftRadius: 20, borderTopRightRadius: 20, height: 60, paddingBottom: 5, paddingHorizontal: margenTabs },
      }}
    >
      <Tabs.Screen
        name="cocina"
        options={{ title: "Pedidos",
          tabBarAccessibilityLabel: "Pedidos de la cocina", tabBarIcon: ({ color, size }) => <Ionicons name="receipt-outline" size={size} color={color} /> }}
      />
      <Tabs.Screen
        name="menu"
        options={{ title: "Menú",
          tabBarAccessibilityLabel: "Menú del local", tabBarIcon: ({ color, size }) => <Ionicons name="restaurant-outline" size={size} color={color} /> }}
      />
      <Tabs.Screen
        name="perfil"
        options={{ title: "Perfil",
          tabBarAccessibilityLabel: "Mi perfil", tabBarIcon: ({ color, size }) => <Ionicons name="person-circle-outline" size={size} color={color} /> }}
      />
    </Tabs>
  );
}
