import { FontAwesome5 } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React from "react";
import { Platform } from "react-native";

import { HapticTab } from "@/components/haptic-tab";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useReducirMovimiento } from "../../src/componentes/useReducirMovimiento";
import { useDisposicion } from "../../src/componentes/useDisposicion";
import { useColores } from "../../src/tema/useColores";

export default function TabLayout() {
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
        tabBarActiveTintColor: colores.carmesiOscuro,
        tabBarInactiveTintColor: colores.grisClaro,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: [Platform.select({ ios: { position: "absolute" as const }, default: {} }), { paddingHorizontal: margenTabs }],
      }}
    >
      <Tabs.Screen
        name="inicio"
        options={{
          title: "Inicio",
          tabBarAccessibilityLabel: "Inicio: restaurantes y promociones",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={24} name="house.fill" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="explorar"
        options={{
          title: "Explorar",
          tabBarAccessibilityLabel: "Explorar platos",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={24} name="paperplane.fill" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="pedidos"
        options={{
          title: "Pedidos",
          tabBarAccessibilityLabel: "Mis pedidos",
          tabBarIcon: ({ color }) => (
            <FontAwesome5 name="receipt" size={20} color={color} solid />
          ),
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: "Perfil",
          tabBarAccessibilityLabel: "Mi perfil",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={24} name="person.fill" color={color} />
          ),
        }}
      />
      {/* HIDDEN TABS */}
      <Tabs.Screen name="index" options={{ href: null }} />
      <Tabs.Screen name="detalle-pedido" options={{ href: null }} />
    </Tabs>
  );
}
