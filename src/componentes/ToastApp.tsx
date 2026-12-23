import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { Animated, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { create } from "zustand";

import { colores } from "../tema/tokens";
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
    <View pointerEvents="box-none" className="absolute inset-0 justify-end">
      <Animated.View
        accessibilityLiveRegion="polite"
        accessibilityRole="alert"
        className="self-center w-[92%] max-w-[520px] flex-row items-center gap-[10px] py-[14px] px-[16px] rounded-boton bg-tinta-fuerte" style={[sombraToast, { marginBottom: 76 + bottom, opacity: anim, transform: [{ translateY }] }]}
      >
        <Ionicons name={ICONOS[visible.tipo]} size={22} color={COLOR_ICONO[visible.tipo]} />
        <Text className="flex-1 text-white text-[14.5px] leading-[19px]">{visible.texto}</Text>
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
            <Text className="text-naranja-claro font-extrabold text-[14.5px]">{visible.accion}</Text>
          </Pressable>
        ) : null}
      </Animated.View>
    </View>
  );
}

/** Sombra más marcada que la de las tarjetas: el aviso flota sobre la pantalla. */
const sombraToast = { shadowColor: "#000", shadowOpacity: 0.25, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 8 } as const;
