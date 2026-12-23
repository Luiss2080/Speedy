import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

import { degradadoMarca } from "../tema/tokens";
import { useColores } from "../tema/useColores";

type Props = {
  icono: keyof typeof Ionicons.glyphMap;
  /** Lado del cuadrado (por defecto 48). */
  tam?: number;
  /** Tono oscuro en lugar del degradado de marca. */
  oscuro?: boolean;
};

/** Ícono blanco dentro de un cuadrado redondeado con degradado (IconoVerde de CrucePass). */
export function IconoMarca({ icono, tam = 48, oscuro }: Props) {
  const colores = useColores();
  return (
    <LinearGradient
      colors={oscuro ? [colores.tinta, colores.tintaFuerte] : [degradadoMarca[0], degradadoMarca[2]]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      className="items-center justify-center" style={{ width: tam, height: tam, borderRadius: tam * 0.32 }}
    >
      <Ionicons name={icono} size={tam * 0.5} color={colores.blanco} />
    </LinearGradient>
  );
}
