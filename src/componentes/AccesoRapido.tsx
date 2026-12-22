import type { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text } from "react-native";

import { colores } from "../tema/tokens";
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
      <Text style={estilos.titulo} numberOfLines={1}>
        {titulo}
      </Text>
      <Text style={estilos.detalle} numberOfLines={2}>
        {detalle}
      </Text>
    </Hoja>
  );
}

const estilos = StyleSheet.create({
  titulo: { marginTop: 10, color: colores.tinta, fontWeight: "700", fontSize: 15 },
  detalle: { marginTop: 2, color: colores.gris, fontSize: 13 },
});
