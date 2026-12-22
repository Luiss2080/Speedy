import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

import { colores } from "../../src/tema/tokens";

/** Pestañas de la cuenta de restaurante: pedidos de la cocina, menú y perfil. */
export default function RestauranteTabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colores.carmesiOscuro,
        tabBarInactiveTintColor: colores.gris,
        headerShown: false,
        tabBarStyle: { borderTopLeftRadius: 20, borderTopRightRadius: 20, height: 60, paddingBottom: 5 },
      }}
    >
      <Tabs.Screen
        name="cocina"
        options={{ title: "Pedidos", tabBarIcon: ({ color, size }) => <Ionicons name="receipt-outline" size={size} color={color} /> }}
      />
      <Tabs.Screen
        name="menu"
        options={{ title: "Menú", tabBarIcon: ({ color, size }) => <Ionicons name="restaurant-outline" size={size} color={color} /> }}
      />
      <Tabs.Screen
        name="perfil"
        options={{ title: "Perfil", tabBarIcon: ({ color, size }) => <Ionicons name="person-circle-outline" size={size} color={color} /> }}
      />
    </Tabs>
  );
}
