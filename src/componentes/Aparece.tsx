import { useEffect, useRef, type ReactNode } from "react";
import { Animated, type StyleProp, type ViewStyle } from "react-native";

import { animacion } from "../tema/tokens";
import { useReducirMovimiento } from "./useReducirMovimiento";

type Props = {
  children: ReactNode;
  /** Posición en una lista: cada elemento entra un poco después que el anterior. */
  indice?: number;
  /** Distancia en px desde la que sube al aparecer. */
  desplazamiento?: number;
  style?: StyleProp<ViewStyle>;
  /** Clases de NativeWind (Tailwind) para el contenedor. */
  className?: string;
};

/** Entrada con fundido y deslizamiento hacia arriba (como Aparece en CrucePass). */
export function Aparece({ children, indice = 0, desplazamiento = 16, style, className }: Props) {
  const reducir = useReducirMovimiento();
  const progreso = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.timing(progreso, {
      toValue: 1,
      duration: reducir ? 0 : animacion.entrada,
      delay: reducir ? 0 : Math.min(indice, 8) * animacion.escalon,
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [progreso, indice, reducir]);

  const translateY = progreso.interpolate({ inputRange: [0, 1], outputRange: [reducir ? 0 : desplazamiento, 0] });
  return <Animated.View className={className} style={[style, { opacity: progreso, transform: [{ translateY }] }]}>{children}</Animated.View>;
}
