import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";

import { tono, type NombreTono } from "../tema/tokens";
import { useEsOscuro } from "../tema/useColores";

type Tipo = "info" | "exito" | "error" | "aviso";

const TIPOS: Record<Tipo, { icono: keyof typeof Ionicons.glyphMap; tono: NombreTono }> = {
  info: { icono: "information-circle", tono: "neutro" },
  exito: { icono: "checkmark-circle", tono: "verde" },
  error: { icono: "alert-circle", tono: "rojo" },
  aviso: { icono: "warning", tono: "ambar" },
};

type Props = { tipo?: Tipo; texto: string; accion?: string; onAccion?: () => void };

/** Mensaje en línea con ícono (Aviso de CrucePass). */
export function Aviso({ tipo = "info", texto, accion, onAccion }: Props) {
  const { icono } = TIPOS[tipo];
  const t = { icono, ...tono(TIPOS[tipo].tono, useEsOscuro()) };
  return (
    <View className="flex-row items-center gap-[10px] p-[14px] rounded-boton" style={{ backgroundColor: t.fondo }} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <Ionicons name={t.icono} size={22} color={t.color} />
      <Text className="flex-1 text-14 leading-19" style={{ color: t.color }}>{texto}</Text>
      {accion && onAccion ? (
        <Pressable onPress={onAccion} hitSlop={10} accessibilityRole="button" accessibilityLabel={accion}>
          <Text className="font-extrabold text-14" style={{ color: t.color }}>{accion}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
