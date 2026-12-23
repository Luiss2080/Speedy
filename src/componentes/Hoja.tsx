import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";

import { degradadoMarca, radios, sombra } from "../tema/tokens";
import { Pulsa } from "./Pulsa";

type Props = {
  children: ReactNode;
  /** Relleno interior (por defecto 16). */
  relleno?: number;
  radio?: number;
  /** Curva de color en la esquina inferior derecha, como las tarjetas de CrucePass. */
  esquina?: boolean;
  onPress?: () => void;
  etiqueta?: string;
  style?: StyleProp<ViewStyle>;
  /** Clases de NativeWind (Tailwind) para la tarjeta. */
  className?: string;
};

/** Tarjeta blanca con esquinas de 24 y sombra suave (Hoja de CrucePass). */
export function Hoja({ children, relleno = 16, radio = radios.tarjeta, esquina, onPress, etiqueta, style, className }: Props) {
  const contenido = (
    <View className={"bg-superficie " + (className ?? "")} style={[sombra, { borderRadius: radio }, style]}>
      <View className="overflow-hidden" style={{ borderRadius: radio }}>
        {esquina ? (
          <LinearGradient
            colors={[degradadoMarca[0], degradadoMarca[1]]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="absolute -right-[34px] -bottom-[34px] w-[72px] h-[72px] rounded-tl-[72px] opacity-90"
            pointerEvents="none"
          />
        ) : null}
        <View style={{ padding: relleno }}>{children}</View>
      </View>
    </View>
  );
  if (!onPress) return contenido;
  return (
    <Pulsa onPress={onPress} accessibilityLabel={etiqueta}>
      {contenido}
    </Pulsa>
  );
}
