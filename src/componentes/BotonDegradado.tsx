import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ActivityIndicator, Text, View } from "react-native";

import { degradadoMarca } from "../tema/tokens";
import { Pulsa } from "./Pulsa";
import { useColores } from "../tema/useColores";

type Props = {
  texto: string;
  onPress: () => void;
  icono?: keyof typeof Ionicons.glyphMap;
  cargando?: boolean;
  deshabilitado?: boolean;
  /** Variante con borde, sin degradado. */
  secundario?: boolean;
};

/** Botón principal en píldora con el degradado de marca. */
export function BotonDegradado({ texto, onPress, icono, cargando, deshabilitado, secundario }: Props) {
  const colores = useColores();
  const inactivo = deshabilitado || cargando;
  const contenido = cargando ? (
    <ActivityIndicator color={secundario ? colores.carmesi : colores.blanco} />
  ) : (
    <View className="flex-row items-center gap-[8px]">
      {icono ? <Ionicons name={icono} size={20} color={secundario ? colores.carmesiOscuro : colores.blanco} /> : null}
      <Text className={`text-16 font-bold ${secundario ? "text-carmesi-oscuro" : "text-white"}`}>{texto}</Text>
    </View>
  );
  return (
    <Pulsa
      onPress={onPress}
      disabled={inactivo}
      accessibilityLabel={texto}
      accessibilityState={{ disabled: !!inactivo, busy: !!cargando }}
      style={{ opacity: deshabilitado ? 0.55 : 1 }}
    >
      {secundario ? (
        <View className="h-[54px] rounded-pildora items-center justify-center px-[24px] border-[1.5px] border-carmesi bg-superficie">{contenido}</View>
      ) : (
        <LinearGradient colors={degradadoMarca} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} className="h-[54px] rounded-pildora items-center justify-center px-[24px]">
          {contenido}
        </LinearGradient>
      )}
    </Pulsa>
  );
}
