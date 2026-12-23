import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Animated, Easing, Pressable, Text, View } from "react-native";

import { useReducirMovimiento } from "./useReducirMovimiento";
import { useColores } from "../tema/useColores";

type Props = { titulo: string; abierto: boolean; onCambio: () => void; children: ReactNode; ultima?: boolean };

/** Pregunta que se abre con una animación de alto y la flecha que gira (preguntas frecuentes). */
export function Acordeon({ titulo, abierto, onCambio, children, ultima }: Props) {
  const colores = useColores();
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
    <View className={`px-[12px] py-[4px] ${!ultima ? 'border-b-hairline border-b-linea' : ''}`}>
      <Pressable
        onPress={onCambio}
        className="flex-row items-center min-h-[52px] gap-[10px] active:opacity-70"
        accessibilityRole="button"
        accessibilityState={{ expanded: abierto }}
        accessibilityLabel={titulo}
      >
        <Text className="flex-1 text-15.5 font-bold text-tinta" style={abierto && { color: colores.carmesiOscuro }}>{titulo}</Text>
        <Animated.View style={{ transform: [{ rotate }] }}>
          <Ionicons name="chevron-down" size={18} color={abierto ? colores.carmesi : colores.gris} />
        </Animated.View>
      </Pressable>
      <Animated.View style={{ height, opacity: anim, overflow: "hidden" }} accessibilityElementsHidden={!abierto}>
        {/* Se mide fuera del flujo para conocer el alto final. */}
        <View className="absolute left-0 right-0 top-0 pb-[12px]" onLayout={(e) => setAltoContenido(e.nativeEvent.layout.height)}>
          {children}
        </View>
      </Animated.View>
    </View>
  );
}
