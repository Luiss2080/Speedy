import { Pressable, Text, View } from "react-native";

import { tipografia } from "../tema/tokens";

type Props = { titulo: string; accion?: string; onAccion?: () => void };

/** Título de sección con barra de color a la izquierda y enlace opcional («Ver todo»). */
export function TituloSeccion({ titulo, accion, onAccion }: Props) {
  return (
    <View className="flex-row items-center mt-[20px] mb-[12px]">
      <View className="w-[4px] h-[20px] rounded-[2px] bg-carmesi mr-[10px]" />
      <Text className="flex-1" style={tipografia.seccion} accessibilityRole="header">
        {titulo}
      </Text>
      {accion && onAccion ? (
        <Pressable onPress={onAccion} hitSlop={12} accessibilityRole="link" accessibilityLabel={`${accion}: ${titulo}`}>
          <Text className="text-carmesi-oscuro font-bold text-[14px]">{accion}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
