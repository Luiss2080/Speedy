import { useEffect, useRef, useState, type ReactNode } from "react";
import { Animated, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colores } from "../tema/tokens";
import { useReducirMovimiento } from "./useReducirMovimiento";

type Props = {
  visible: boolean;
  titulo: string;
  subtitulo?: string;
  onCerrar: () => void;
  children: ReactNode;
  /** Zona fija abajo (botones). */
  pie?: ReactNode;
};

/** Hoja que sube desde abajo con resorte, con asa y título (HojaApp de CrucePass). */
export function HojaApp({ visible, titulo, subtitulo, onCerrar, children, pie }: Props) {
  const { bottom } = useSafeAreaInsets();
  const reducir = useReducirMovimiento();
  const anim = useRef(new Animated.Value(0)).current;
  const [montada, setMontada] = useState(visible);

  useEffect(() => {
    if (visible) {
      setMontada(true);
      anim.setValue(0);
      if (reducir) anim.setValue(1);
      else Animated.spring(anim, { toValue: 1, friction: 9, tension: 65, useNativeDriver: true }).start();
    } else if (montada) {
      Animated.timing(anim, { toValue: 0, duration: reducir ? 0 : 200, useNativeDriver: true }).start(() => setMontada(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [600, 0] });
  return (
    <Modal visible={montada} transparent animationType="none" onRequestClose={onCerrar}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Animated.View style={[StyleSheet.absoluteFill, estilos.velo, { opacity: anim }]} />
        <Pressable style={{ flex: 1 }} onPress={onCerrar} accessibilityLabel="Cerrar" accessibilityRole="button" />
        <Animated.View style={[estilos.hoja, { paddingBottom: 16 + bottom, transform: [{ translateY }] }]}>
          <View style={estilos.asa} />
          <Text style={estilos.titulo} accessibilityRole="header">
            {titulo}
          </Text>
          {subtitulo ? <Text style={estilos.subtitulo}>{subtitulo}</Text> : null}
          <ScrollView style={{ maxHeight: 460 }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: 12 }}>
            {children}
          </ScrollView>
          {pie ? <View style={{ marginTop: 12, gap: 10 }}>{pie}</View> : null}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  velo: { backgroundColor: "rgba(15,23,42,0.45)" },
  hoja: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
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
