import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";

import { tono } from "../tema/tokens";
import { useEsOscuro } from "../tema/useColores";
import { infoEstado } from "../utils/estadosPedido";

/** Etiqueta de color con el estado del pedido. */
export function ChipEstado({ estado }: { estado?: string | null }) {
  const info = infoEstado(estado);
  const e = { ...info, ...tono(info.tono, useEsOscuro()) };
  return (
    <View className="flex-row items-center gap-[4px] px-[10px] py-[4px] rounded-pildora" style={{ backgroundColor: e.fondo }} accessibilityLabel={`Estado: ${e.texto}`}>
      <Ionicons name={e.icono} size={13} color={e.color} />
      <Text className="text-12 font-extrabold" style={{ color: e.color }}>{e.texto}</Text>
    </View>
  );
}
