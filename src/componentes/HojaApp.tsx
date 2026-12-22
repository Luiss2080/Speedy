import type { ReactNode } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colores } from "../tema/tokens";

type Props = {
  visible: boolean;
  titulo: string;
  subtitulo?: string;
  onCerrar: () => void;
  children: ReactNode;
  /** Zona fija abajo (botones). */
  pie?: ReactNode;
};

/** Hoja que sube desde abajo, con asa y título (HojaApp de CrucePass). */
export function HojaApp({ visible, titulo, subtitulo, onCerrar, children, pie }: Props) {
  const { bottom } = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCerrar}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Pressable style={estilos.fondo} onPress={onCerrar} accessibilityLabel="Cerrar" accessibilityRole="button" />
        <View style={[estilos.hoja, { paddingBottom: 16 + bottom }]}>
          <View style={estilos.asa} />
          <Text style={estilos.titulo} accessibilityRole="header">
            {titulo}
          </Text>
          {subtitulo ? <Text style={estilos.subtitulo}>{subtitulo}</Text> : null}
          <ScrollView style={{ maxHeight: 460 }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: 12 }}>
            {children}
          </ScrollView>
          {pie ? <View style={{ marginTop: 12, gap: 10 }}>{pie}</View> : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: "rgba(15,23,42,0.45)" },
  hoja: {
    backgroundColor: colores.blanco,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  asa: { alignSelf: "center", width: 44, height: 5, borderRadius: 3, backgroundColor: colores.linea, marginBottom: 14 },
  titulo: { fontSize: 19, fontWeight: "800", color: colores.tinta },
  subtitulo: { fontSize: 14, color: colores.gris, marginTop: 3 },
});
