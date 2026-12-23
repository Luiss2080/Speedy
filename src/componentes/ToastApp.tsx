import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { create } from "zustand";

import { colores, radios } from "../tema/tokens";
import { useReducirMovimiento } from "./useReducirMovimiento";

type Tipo = "info" | "exito" | "error";
type Toast = { id: number; texto: string; tipo: Tipo; accion?: string; onAccion?: () => void; duracion: number };

type Estado = {
  actual: Toast | null;
  mostrar: (t: { texto: string; tipo?: Tipo; accion?: string; onAccion?: () => void; duracion?: number }) => void;
  ocultar: () => void;
};

let siguiente = 1;

/** Aviso corto que entra desde abajo y se va solo; puede traer «Deshacer». Uso: `useToast.getState().mostrar({...})`. */
export const useToast = create<Estado>((set) => ({
  actual: null,
  mostrar: ({ texto, tipo = "info", accion, onAccion, duracion }) =>
    set({ actual: { id: siguiente++, texto, tipo, accion, onAccion, duracion: duracion ?? (accion ? 5000 : 2800) } }),
  ocultar: () => set({ actual: null }),
}));

const ICONOS: Record<Tipo, keyof typeof Ionicons.glyphMap> = { info: "information-circle", exito: "checkmark-circle", error: "alert-circle" };
const COLOR_ICONO: Record<Tipo, string> = { info: colores.naranjaClaro, exito: "#34D399", error: "#FCA5A5" };

/** Se monta una sola vez en app/_layout.tsx. */
export function ToastApp() {
  const actual = useToast((s) => s.actual);
  const ocultar = useToast((s) => s.ocultar);
  const reducir = useReducirMovimiento();
  const { bottom } = useSafeAreaInsets();
  const anim = useRef(new Animated.Value(0)).current;
  const [visible, setVisible] = useState<Toast | null>(null);

  useEffect(() => {
    if (!actual) {
      Animated.timing(anim, { toValue: 0, duration: reducir ? 0 : 180, useNativeDriver: true }).start(() => setVisible(null));
      return;
    }
    setVisible(actual);
    anim.setValue(0);
    const entrada = reducir
      ? Animated.timing(anim, { toValue: 1, duration: 0, useNativeDriver: true })
      : Animated.spring(anim, { toValue: 1, friction: 7, tension: 80, useNativeDriver: true });
    entrada.start();
    const t = setTimeout(ocultar, actual.duracion);
    return () => clearTimeout(t);
  }, [actual, anim, ocultar, reducir]);

  if (!visible) return null;
  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [80, 0] });
  return (
    <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { justifyContent: "flex-end" }]}>
      <Animated.View
        accessibilityLiveRegion="polite"
        accessibilityRole="alert"
        style={[estilos.toast, { marginBottom: 76 + bottom, opacity: anim, transform: [{ translateY }] }]}
      >
        <Ionicons name={ICONOS[visible.tipo]} size={22} color={COLOR_ICONO[visible.tipo]} />
        <Text style={estilos.texto}>{visible.texto}</Text>
        {visible.accion && visible.onAccion ? (
          <Pressable
            onPress={() => {
              visible.onAccion?.();
              ocultar();
            }}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={visible.accion}
          >
            <Text style={estilos.accion}>{visible.accion}</Text>
          </Pressable>
        ) : null}
      </Animated.View>
    </View>
  );
}

const estilos = StyleSheet.create({
  toast: {
    alignSelf: "center",
    width: "92%",
    maxWidth: 520,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: radios.boton,
    backgroundColor: colores.tintaFuerte,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  texto: { flex: 1, color: colores.blanco, fontSize: 14.5, lineHeight: 19 },
  accion: { color: colores.naranjaClaro, fontWeight: "800", fontSize: 14.5 },
});
