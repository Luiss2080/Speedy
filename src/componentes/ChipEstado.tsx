import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { radios } from "../tema/tokens";
import { infoEstado } from "../utils/estadosPedido";

/** Etiqueta de color con el estado del pedido. */
export function ChipEstado({ estado }: { estado?: string | null }) {
  const e = infoEstado(estado);
  return (
    <View style={[estilos.chip, { backgroundColor: e.fondo }]} accessibilityLabel={`Estado: ${e.texto}`}>
      <Ionicons name={e.icono} size={13} color={e.color} />
      <Text style={[estilos.texto, { color: e.color }]}>{e.texto}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  chip: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radios.pildora },
  texto: { fontSize: 12, fontWeight: "800" },
});
