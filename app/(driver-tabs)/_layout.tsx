import { FontAwesome5 } from "@expo/vector-icons";
import { Tabs } from "expo-router";

import { HapticTab } from "@/components/haptic-tab";
import React from "react";
import { useReducirMovimiento } from "../../src/componentes/useReducirMovimiento";
import { useDisposicion } from "../../src/componentes/useDisposicion";
import { useColores } from "../../src/tema/useColores";

export default function DriverTabsLayout() {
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
        tabBarStyle: {
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          height: 60,
          paddingBottom: 5,
          paddingHorizontal: margenTabs,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Inicio",
          tabBarAccessibilityLabel: "Inicio: pedidos disponibles",
          tabBarIcon: ({ color }) => (
            <FontAwesome5 name="shipping-fast" size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="ganancias"
        options={{
          title: "Ganancias",
          tabBarAccessibilityLabel: "Mis ganancias",
          tabBarIcon: ({ color }) => (
            <FontAwesome5 name="chart-line" size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: "Perfil",
          tabBarAccessibilityLabel: "Mi perfil",
          tabBarIcon: ({ color }) => (
            <FontAwesome5 name="user-circle" size={24} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
