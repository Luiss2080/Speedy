import type { Ionicons } from "@expo/vector-icons";
import { Text } from "react-native";

import { Hoja } from "./Hoja";
import { IconoMarca } from "./IconoMarca";

type Props = {
  icono: keyof typeof Ionicons.glyphMap;
  titulo: string;
  detalle: string;
  onPress?: () => void;
};

/** Tarjeta cuadrada con ícono, título y detalle (AccesoRapido de CrucePass). */
export function AccesoRapido({ icono, titulo, detalle, onPress }: Props) {
  return (
    <Hoja esquina relleno={14} onPress={onPress} etiqueta={`${titulo}. ${detalle}`} style={{ opacity: onPress ? 1 : 0.5 }}>
      <IconoMarca icono={icono} tam={52} />
      <Text className="mt-[10px] text-tinta font-bold text-[15px]" numberOfLines={1}>
        {titulo}
      </Text>
      <Text className="mt-[2px] text-gris text-[13px]" numberOfLines={2}>
        {detalle}
      </Text>
    </Hoja>
  );
}
