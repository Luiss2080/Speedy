import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colores, radios } from "../tema/tokens";

type Tipo = "info" | "exito" | "error" | "aviso";

const TIPOS: Record<Tipo, { icono: keyof typeof Ionicons.glyphMap; color: string; fondo: string }> = {
  info: { icono: "information-circle", color: colores.tinta, fondo: "#EDF1F4" },
  exito: { icono: "checkmark-circle", color: "#047857", fondo: "#D1FAE5" },
  error: { icono: "alert-circle", color: "#B91C1C", fondo: "#FEE2E2" },
  aviso: { icono: "warning", color: "#B45309", fondo: "#FEF3C7" },
};

type Props = { tipo?: Tipo; texto: string; accion?: string; onAccion?: () => void };

/** Mensaje en línea con ícono (Aviso de CrucePass). */
export function Aviso({ tipo = "info", texto, accion, onAccion }: Props) {
  const t = TIPOS[tipo];
  return (
    <View style={[estilos.caja, { backgroundColor: t.fondo }]} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <Ionicons name={t.icono} size={22} color={t.color} />
      <Text style={[estilos.texto, { color: t.color }]}>{texto}</Text>
      {accion && onAccion ? (
        <Pressable onPress={onAccion} hitSlop={10} accessibilityRole="button" accessibilityLabel={accion}>
          <Text style={[estilos.accion, { color: t.color }]}>{accion}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  caja: { flexDirection: "row", alignItems: "center", gap: 10, padding: 14, borderRadius: radios.boton },
  texto: { flex: 1, fontSize: 14, lineHeight: 19 },
  accion: { fontWeight: "800", fontSize: 14 },
});
