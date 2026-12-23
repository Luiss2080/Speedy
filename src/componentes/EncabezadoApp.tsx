import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import { Image, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colores, degradadoMarca } from "../tema/tokens";
import { ImagenFondo } from "./ImagenFondo";
import { ANCHO_MAXIMO } from "./useDisposicion";

export type AccionEncabezado = { icono: keyof typeof Ionicons.glyphMap; etiqueta: string; onPress: () => void; insignia?: number };

type Props = {
  /** Línea pequeña arriba del título (por ejemplo, «Buenas tardes»). */
  etiqueta?: string;
  titulo: string;
  subtitulo?: string;
  /** Inicial o foto para el avatar. Si no se indica, no hay avatar. */
  avatar?: { inicial?: string; uri?: string | null };
  acciones?: AccionEncabezado[];
  onAtras?: () => void;
  /** Ilustración de fondo (cabecera-inicio.png cuando exista); sin ella se usa el degradado. */
  imagen?: ImageSourcePropType;
  /** Alto del área de color sin contar la barra de estado. */
  alto?: number;
  children?: ReactNode;
};

/** Cabecera de color con saludo, avatar y botones redondos (EncabezadoApp de CrucePass). */
export function EncabezadoApp({ etiqueta, titulo, subtitulo, avatar, acciones = [], onAtras, imagen, alto = 150, children }: Props) {
  const { top } = useSafeAreaInsets();
  return (
    // minHeight en vez de height: con el texto agrandado (Preferencias) la cabecera crece y la hoja no tapa el subtítulo.
    <View style={{ minHeight: top + alto, paddingBottom: 44 }}>
      <LinearGradient colors={degradadoMarca} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      {imagen ? (
        <>
          <ImagenFondo source={imagen} accessibilityElementsHidden />
          {/* Velo de marca de izquierda a derecha para que el texto blanco se lea sobre la foto. */}
          <LinearGradient
            colors={["rgba(194,24,51,0.96)", "rgba(225,29,72,0.78)", "rgba(225,29,72,0.05)"]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
        </>
      ) : (
        <>
          <View className="absolute rounded-pildora bg-[rgba(255,255,255,0.12)]" style={{ width: 180, height: 180, right: -50, top: top - 40 }} />
          <View className="absolute rounded-pildora bg-[rgba(255,255,255,0.12)]" style={{ width: 90, height: 90, right: 90, top: top + alto - 70 }} />
        </>
      )}
      <View className="flex-row items-center px-[20px] gap-[10px] w-full self-center" style={{ maxWidth: ANCHO_MAXIMO + 40, paddingTop: top + 14 }}>
        {onAtras ? <BotonRedondo icono="chevron-back" etiqueta="Volver" onPress={onAtras} /> : null}
        {avatar ? (
          <View className="w-[50px] h-[50px] rounded-[25px] bg-[rgba(255,255,255,0.25)] border-[2px] border-[rgba(255,255,255,0.6)] items-center justify-center overflow-hidden" accessibilityElementsHidden>
            {avatar.uri ? (
              <Image source={{ uri: avatar.uri }} style={estilos.foto} />
            ) : (
              <Text className="text-white text-21 font-extrabold">{(avatar.inicial || "?").slice(0, 1).toUpperCase()}</Text>
            )}
          </View>
        ) : null}
        <View className="flex-1">
          {etiqueta ? <Text className="text-[rgba(255,255,255,0.85)] text-13.5">{etiqueta}</Text> : null}
          <Text className="text-white text-22 font-extrabold" numberOfLines={1} accessibilityRole="header">
            {titulo}
          </Text>
          {subtitulo ? (
            <Text className="text-[rgba(255,255,255,0.85)] text-13.5 mt-[1px]" numberOfLines={1}>
              {subtitulo}
            </Text>
          ) : null}
        </View>
        {acciones.map((a) => (
          <BotonRedondo key={a.etiqueta} {...a} />
        ))}
      </View>
      {children}
    </View>
  );
}

/** Botón redondo translúcido para la cabecera. */
export function BotonRedondo({ icono, etiqueta, onPress, insignia }: AccionEncabezado) {
  return (
    <Pressable
      onPress={onPress}
      className="w-[44px] h-[44px] rounded-[22px] bg-[rgba(255,255,255,0.18)] border border-[rgba(255,255,255,0.35)] items-center justify-center"
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={insignia ? `${etiqueta}, ${insignia} nuevas` : etiqueta}
    >
      <Ionicons name={icono} size={22} color={colores.blanco} />
      {insignia ? (
        <View className="absolute -top-[2px] -right-[2px] min-w-[18px] h-[18px] rounded-[9px] px-[4px] bg-white items-center justify-center">
          <Text className="text-carmesi-fijo text-11 font-extrabold">{insignia > 9 ? "9+" : insignia}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  foto: { width: "100%", height: "100%" },
});
