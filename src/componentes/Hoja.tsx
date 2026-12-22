import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { colores, degradadoMarca, radios, sombra } from "../tema/tokens";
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
};

/** Tarjeta blanca con esquinas de 24 y sombra suave (Hoja de CrucePass). */
export function Hoja({ children, relleno = 16, radio = radios.tarjeta, esquina, onPress, etiqueta, style }: Props) {
  const contenido = (
    <View style={[estilos.base, { borderRadius: radio }, style]}>
      <View style={[estilos.recorte, { borderRadius: radio }]}>
        {esquina ? (
          <LinearGradient
            colors={[degradadoMarca[0], degradadoMarca[1]]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={estilos.esquina}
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

const estilos = StyleSheet.create({
  base: { backgroundColor: colores.blanco, ...sombra },
  recorte: { overflow: "hidden" },
  esquina: {
    position: "absolute",
    right: -34,
    bottom: -34,
    width: 72,
    height: 72,
    borderTopLeftRadius: 72,
    opacity: 0.9,
  },
});
