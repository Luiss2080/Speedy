import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useRef, useState } from "react";
import { Animated, Easing, StyleSheet, View, type DimensionValue, type StyleProp, type ViewStyle } from "react-native";

import { sombra } from "../tema/tokens";
import { useEsOscuro } from "../tema/useColores";
import { useReducirMovimiento } from "./useReducirMovimiento";

type Props = { ancho?: DimensionValue; alto?: number; radio?: number; style?: StyleProp<ViewStyle> };

/** Bloque gris con un brillo que lo recorre (shimmer), mientras llegan los datos. */
export function Esqueleto({ ancho = "100%", alto = 14, radio = 8, style }: Props) {
  const reducir = useReducirMovimiento();
  const oscuro = useEsOscuro();
  const avance = useRef(new Animated.Value(0)).current;
  const [w, setW] = useState(0);

  useEffect(() => {
    if (reducir || !w) return;
    const bucle = Animated.loop(
      Animated.timing(avance, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
    );
    bucle.start();
    return () => bucle.stop();
  }, [avance, reducir, w]);

  const translateX = avance.interpolate({ inputRange: [0, 1], outputRange: [-w, w] });
  return (
    <View
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      style={[{ width: ancho, height: alto, borderRadius: radio, backgroundColor: oscuro ? "#1E293B" : "#E6EBF0", overflow: "hidden" }, style]}
    >
      {!reducir && w ? (
        <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX }] }]}>
          <LinearGradient
            colors={oscuro ? ["rgba(255,255,255,0)", "rgba(255,255,255,0.08)", "rgba(255,255,255,0)"] : ["rgba(255,255,255,0)", "rgba(255,255,255,0.75)", "rgba(255,255,255,0)"]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      ) : null}
    </View>
  );
}

/** Tarjetas de carga con la forma de una fila (imagen, dos líneas y un dato a la derecha). */
export function EsqueletoLista({ filas = 4, texto = "Cargando…" }: { filas?: number; texto?: string }) {
  return (
    <View accessibilityRole="progressbar" accessibilityLabel={texto} className="gap-[12px]">
      {Array.from({ length: filas }, (_, i) => (
        <View key={i} className="flex-row items-center gap-[12px] p-[14px] bg-superficie rounded-tarjeta" style={sombra}>
          <Esqueleto ancho={48} alto={48} radio={14} />
          <View className="flex-1 gap-[8px]">
            <Esqueleto ancho="70%" alto={14} />
            <Esqueleto ancho="45%" alto={12} />
          </View>
          <Esqueleto ancho={54} alto={16} />
        </View>
      ))}
    </View>
  );
}
