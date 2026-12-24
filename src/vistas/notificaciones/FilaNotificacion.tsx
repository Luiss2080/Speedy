import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";

import { Hoja, Pulsa } from "../../componentes";
import { useColores } from "../../tema/useColores";
import { haceCuanto, tipoNotificacion, type Notificacion } from "../../utils/notificaciones";

const ICONOS: Record<ReturnType<typeof tipoNotificacion>, keyof typeof Ionicons.glyphMap> = {
  pedido: "bicycle",
  promo: "pricetag",
  reclamo: "chatbubbles",
  general: "notifications",
};

/** Una notificación: ícono por tipo, título, hace cuánto, mensaje y el botón de opciones. */
export default function FilaNotificacion({ n, onPress, onMenu }: { n: Notificacion; onPress: () => void; onMenu: () => void }) {
  const colores = useColores();
  const tipo = tipoNotificacion(n);
  return (
    <Hoja relleno={14}>
      <View className="flex-row gap-[10px] items-start">
        {/* El toque marca como leída; las opciones van en su propio botón (un botón dentro de otro no es válido en web). */}
        <Pulsa onPress={onPress} escala={0.98} estiloBoton={{ flex: 1 }} className="flex-1 flex-row gap-[12px] items-start" accessibilityLabel={`${n.leido ? "" : "Sin leer. "}${n.titulo}. ${n.mensaje}`}>
          <View className={`w-[44px] h-[44px] rounded-[14px] items-center justify-center ${n.leido ? "bg-campo" : "bg-carmesi-suave"}`}>
            <Ionicons name={ICONOS[tipo]} size={20} color={n.leido ? colores.gris : colores.carmesi} />
          </View>
          <View className="flex-1">
            <View className="flex-row items-center gap-[8px]">
              <Text className="flex-1 text-15.5 font-extrabold text-tinta" style={!!n.leido && { fontWeight: "700", color: colores.gris }} numberOfLines={1}>
                {n.titulo}
              </Text>
              <Text className="text-12 text-gris-claro">{haceCuanto(n.fecha)}</Text>
            </View>
            <Text className="mt-[3px] text-14 text-gris leading-19">{n.mensaje}</Text>
          </View>
        </Pulsa>
        <View className="items-center gap-[10px]">
          {!n.leido ? <View className="w-[10px] h-[10px] rounded-[5px] bg-carmesi mt-[4px]" /> : <View className="h-[10px]" />}
          <Pressable onPress={onMenu} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Opciones de ${n.titulo}`}>
            <Ionicons name="ellipsis-vertical" size={18} color={colores.grisClaro} />
          </Pressable>
        </View>
      </View>
    </Hoja>
  );
}
