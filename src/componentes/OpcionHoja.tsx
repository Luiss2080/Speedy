import { Ionicons } from "@expo/vector-icons";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colores } from "../tema/tokens";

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
  const color = peligro ? colores.peligro : colores.carmesi;
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={detalle ? `${titulo}. ${detalle}` : titulo}
      style={({ pressed }) => [estilos.fila, !ultima && estilos.linea, pressed && { opacity: 0.6 }]}
    >
      <View style={[estilos.icono, { backgroundColor: peligro ? "#FEE2E2" : colores.carmesiSuave }]}>
        <Ionicons name={icono} size={20} color={color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[estilos.titulo, peligro && { color: colores.peligro }]}>{titulo}</Text>
        {detalle ? (
          <Text style={estilos.detalle} numberOfLines={2}>
            {detalle}
          </Text>
        ) : null}
      </View>
      {derecha ?? (onPress ? <Ionicons name="chevron-forward" size={18} color={colores.grisClaro} /> : null)}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, minHeight: 56 },
  linea: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colores.linea },
  icono: { width: 40, height: 40, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  titulo: { fontSize: 15.5, fontWeight: "700", color: colores.tinta },
  detalle: { fontSize: 13, color: colores.gris, marginTop: 1 },
});
