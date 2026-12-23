import { useEffect, useRef, useState, type ReactNode } from "react";
import { Animated, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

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
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Animated.View className="bg-[rgba(15,23,42,0.45)]" style={[StyleSheet.absoluteFill, { opacity: anim }]} />
        <Pressable className="flex-1" onPress={onCerrar} accessibilityLabel="Cerrar" accessibilityRole="button" />
        <Animated.View className="w-full max-w-[640px] self-center bg-white rounded-tl-[28px] rounded-tr-[28px] px-[20px] pt-[10px]" style={{ paddingBottom: 16 + bottom, transform: [{ translateY }] }}>
          <View className="self-center w-[44px] h-[5px] rounded-[3px] bg-linea mb-[14px]" />
          <Text className="text-[19px] font-extrabold text-tinta" accessibilityRole="header">
            {titulo}
          </Text>
          {subtitulo ? <Text className="text-[14px] text-gris mt-[3px]">{subtitulo}</Text> : null}
          <ScrollView className="max-h-[460px]" keyboardShouldPersistTaps="handled" contentContainerClassName="pt-[12px]">
            {children}
          </ScrollView>
          {pie ? <View className="mt-[12px] gap-[10px]">{pie}</View> : null}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
