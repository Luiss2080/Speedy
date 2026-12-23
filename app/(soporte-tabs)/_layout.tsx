import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

import { HapticTab } from "@/components/haptic-tab";

import { useDisposicion } from "../../src/componentes/useDisposicion";
import { useReducirMovimiento } from "../../src/componentes/useReducirMovimiento";
import { useColores } from "../../src/tema/useColores";

/** Pestañas de la cuenta de soporte: bandeja de reclamos y perfil. */
export default function SoporteTabsLayout() {
  const colores = useColores();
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
        name="bandeja"
        options={{
          title: "Reclamos",
          tabBarAccessibilityLabel: "Reclamos de los clientes",
          tabBarIcon: ({ color, size }) => <Ionicons name="chatbubbles-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: "Perfil",
          tabBarAccessibilityLabel: "Mi perfil",
          tabBarIcon: ({ color, size }) => <Ionicons name="person-circle-outline" size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
