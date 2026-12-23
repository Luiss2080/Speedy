import { useRef, type ReactNode } from "react";
import { Animated, Pressable, type PressableProps, type StyleProp, type ViewStyle } from "react-native";

import { animacion } from "../tema/tokens";
import { useReducirMovimiento } from "./useReducirMovimiento";

type Props = Omit<PressableProps, "style" | "children"> & {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Escala al mantener presionado (por defecto 0,97). */
  escala?: number;
  /** Estilo del área tocable (por ejemplo flex: 1 dentro de una fila). */
  estiloBoton?: StyleProp<ViewStyle>;
  /** Clases de NativeWind (Tailwind) del contenido que se achica. */
  className?: string;
  /** Clases de NativeWind del área tocable. */
  claseBoton?: string;
};

/** Botón que se achica un poco al presionarlo (como Pulsa en CrucePass). */
export function Pulsa({ children, style, escala = animacion.escalaPulsada, onPressIn, onPressOut, disabled, estiloBoton, className, claseBoton, ...resto }: Props) {
  const reducir = useReducirMovimiento();
  const valor = useRef(new Animated.Value(1)).current;
  const ir = (a: number) =>
    Animated.timing(valor, { toValue: a, duration: animacion.pulsacion, useNativeDriver: true }).start();

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      className={claseBoton}
      style={estiloBoton}
      accessibilityState={{ disabled: !!disabled }}
      onPressIn={(e) => {
        if (!reducir) ir(escala);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        if (!reducir) ir(1);
        onPressOut?.(e);
      }}
      {...resto}
    >
      <Animated.View className={className} style={[style, { transform: [{ scale: valor }] }]}>{children}</Animated.View>
    </Pressable>
  );
}
