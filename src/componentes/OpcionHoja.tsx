import { Ionicons } from "@expo/vector-icons";
import type { ReactNode } from "react";
import { Text, View } from "react-native";

import { coloresOscuros, tono } from "../tema/tokens";
import { Pulsa } from "./Pulsa";
import { useColores } from "../tema/useColores";

type Props = {
  icono: keyof typeof Ionicons.glyphMap;
  titulo: string;
  detalle?: string;
  onPress?: () => void;
  /** Tono de peligro (por ejemplo, Cerrar sesión o Eliminar). */
  peligro?: boolean;
  /** Contenido a la derecha en lugar de la flecha (un interruptor, un monto…). */
  derecha?: ReactNode;
  /** Sin línea divisoria abajo (última fila). */
  ultima?: boolean;
};

/** Fila de opción con ícono, título, detalle y flecha (OpcionHoja de CrucePass). */
export function OpcionHoja({ icono, titulo, detalle, onPress, peligro, derecha, ultima }: Props) {
  const colores = useColores();
  const color = peligro ? colores.peligro : colores.carmesi;
  return (
    <Pulsa
      onPress={onPress}
      disabled={!onPress}
      escala={0.98}
      accessibilityState={{}}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={detalle ? `${titulo}. ${detalle}` : titulo}
      className={`flex-row items-center gap-[12px] py-[12px] min-h-[56px] ${!ultima ? 'border-b-hairline border-b-linea' : ''}`}
    >
      <View className="w-[40px] h-[40px] rounded-[14px] items-center justify-center" style={{ backgroundColor: peligro ? tono("rojo", colores === coloresOscuros).fondo : colores.carmesiSuave }}>
        <Ionicons name={icono} size={20} color={color} />
      </View>
      <View className="flex-1">
        <Text className="text-15.5 font-bold text-tinta" style={peligro && { color: colores.peligro }}>{titulo}</Text>
        {detalle ? (
          <Text className="text-13 text-gris mt-[1px]" numberOfLines={2}>
            {detalle}
          </Text>
        ) : null}
      </View>
      {derecha ?? (onPress ? <Ionicons name="chevron-forward" size={18} color={colores.grisClaro} /> : null)}
    </Pulsa>
  );
}
