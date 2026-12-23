import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Animated, Easing, Pressable, StyleSheet, Text, View } from "react-native";

import { colores } from "../tema/tokens";
import { useReducirMovimiento } from "./useReducirMovimiento";

type Props = { titulo: string; abierto: boolean; onCambio: () => void; children: ReactNode; ultima?: boolean };

/** Pregunta que se abre con una animación de alto y la flecha que gira (preguntas frecuentes). */
export function Acordeon({ titulo, abierto, onCambio, children, ultima }: Props) {
  const reducir = useReducirMovimiento();
  const anim = useRef(new Animated.Value(abierto ? 1 : 0)).current;
  const [altoContenido, setAltoContenido] = useState(0);

  useEffect(() => {
    Animated.timing(anim, {
      toValue: abierto ? 1 : 0,
      duration: reducir ? 0 : 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [abierto, anim, reducir]);

  const height = anim.interpolate({ inputRange: [0, 1], outputRange: [0, altoContenido] });
  const rotate = anim.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "180deg"] });

  return (
    <View style={[estilos.caja, !ultima && estilos.linea]}>
      <Pressable
        onPress={onCambio}
        style={({ pressed }) => [estilos.fila, pressed && { opacity: 0.7 }]}
        accessibilityRole="button"
        accessibilityState={{ expanded: abierto }}
        accessibilityLabel={titulo}
      >
        <Text style={[estilos.titulo, abierto && { color: colores.carmesiOscuro }]}>{titulo}</Text>
        <Animated.View style={{ transform: [{ rotate }] }}>
          <Ionicons name="chevron-down" size={18} color={abierto ? colores.carmesi : colores.gris} />
        </Animated.View>
      </Pressable>
      <Animated.View style={{ height, opacity: anim, overflow: "hidden" }} accessibilityElementsHidden={!abierto}>
        {/* Se mide fuera del flujo para conocer el alto final. */}
        <View style={estilos.medida} onLayout={(e) => setAltoContenido(e.nativeEvent.layout.height)}>
          {children}
        </View>
      </Animated.View>
    </View>
  );
}

const estilos = StyleSheet.create({
  caja: { paddingHorizontal: 12, paddingVertical: 4 },
  linea: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colores.linea },
  fila: { flexDirection: "row", alignItems: "center", minHeight: 52, gap: 10 },
  titulo: { flex: 1, fontSize: 15.5, fontWeight: "700", color: colores.tinta },
  medida: { position: "absolute", left: 0, right: 0, top: 0, paddingBottom: 12 },
});
