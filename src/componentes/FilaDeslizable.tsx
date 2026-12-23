import { Ionicons } from "@expo/vector-icons";
import { useRef, type ReactNode } from "react";
import { Animated, PanResponder, Pressable, StyleSheet, Text, View } from "react-native";

import { colores, radios } from "../tema/tokens";
import { useReducirMovimiento } from "./useReducirMovimiento";

export type AccionDeslizar = { icono: keyof typeof Ionicons.glyphMap; texto: string; color: string; onPress: () => void };

const ANCHO_ACCION = 84;

/** Fila que se desliza a la izquierda para mostrar acciones (borrar, marcar…), como en CrucePass. */
export function FilaDeslizable({ children, acciones }: { children: ReactNode; acciones: AccionDeslizar[] }) {
  const reducir = useReducirMovimiento();
  const x = useRef(new Animated.Value(0)).current;
  const abierto = useRef(false);
  const total = ANCHO_ACCION * acciones.length;

  const ir = (destino: number) => {
    abierto.current = destino !== 0;
    if (reducir) x.setValue(destino);
    else Animated.spring(x, { toValue: destino, friction: 8, tension: 70, useNativeDriver: false }).start();
  };

  const gesto = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderMove: (_, g) => {
        const base = abierto.current ? -total : 0;
        x.setValue(Math.max(-total - 30, Math.min(0, base + g.dx)));
      },
      onPanResponderRelease: (_, g) => {
        const base = abierto.current ? -total : 0;
        ir(base + g.dx < -total / 2 ? -total : 0);
      },
      onPanResponderTerminate: () => ir(abierto.current ? -total : 0),
    }),
  ).current;

  return (
    <View style={estilos.raiz}>
      {/* Las acciones se ven solo al deslizar (cerrada, el rojo asomaría por las esquinas redondeadas). */}
      <Animated.View style={[estilos.fondo, { width: total + 24, opacity: x.interpolate({ inputRange: [-24, 0], outputRange: [1, 0], extrapolate: "clamp" }) }]}>
        {acciones.map((a) => (
          <Pressable
            key={a.texto}
            onPress={() => {
              ir(0);
              a.onPress();
            }}
            style={[estilos.accion, { backgroundColor: a.color }]}
            accessibilityRole="button"
            accessibilityLabel={a.texto}
          >
            <Ionicons name={a.icono} size={22} color={colores.blanco} />
            <Text style={estilos.accionTexto}>{a.texto}</Text>
          </Pressable>
        ))}
      </Animated.View>
      <Animated.View style={{ transform: [{ translateX: x }] }} {...gesto.panHandlers}>
        {children}
      </Animated.View>
    </View>
  );
}

const estilos = StyleSheet.create({
  raiz: { borderRadius: radios.tarjeta, overflow: "hidden" },
  fondo: { position: "absolute", right: 0, top: 0, bottom: 0, flexDirection: "row", justifyContent: "flex-end", paddingLeft: 24, backgroundColor: colores.fondo },
  accion: { width: ANCHO_ACCION, alignItems: "center", justifyContent: "center", gap: 4 },
  accionTexto: { color: colores.blanco, fontSize: 12, fontWeight: "800" },
});
