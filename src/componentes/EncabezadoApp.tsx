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
    <View style={{ height: top + alto }}>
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
          <View style={[estilos.mancha, { width: 180, height: 180, right: -50, top: top - 40 }]} />
          <View style={[estilos.mancha, { width: 90, height: 90, right: 90, top: top + alto - 70 }]} />
        </>
      )}
      <View style={[estilos.fila, { paddingTop: top + 14 }]}>
        {onAtras ? <BotonRedondo icono="chevron-back" etiqueta="Volver" onPress={onAtras} /> : null}
        {avatar ? (
          <View style={estilos.avatar} accessibilityElementsHidden>
            {avatar.uri ? (
              <Image source={{ uri: avatar.uri }} style={estilos.foto} />
            ) : (
              <Text style={estilos.inicial}>{(avatar.inicial || "?").slice(0, 1).toUpperCase()}</Text>
            )}
          </View>
        ) : null}
        <View style={estilos.textos}>
          {etiqueta ? <Text style={estilos.etiqueta}>{etiqueta}</Text> : null}
          <Text style={estilos.titulo} numberOfLines={1} accessibilityRole="header">
            {titulo}
          </Text>
          {subtitulo ? (
            <Text style={estilos.subtitulo} numberOfLines={1}>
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
      style={estilos.boton}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={insignia ? `${etiqueta}, ${insignia} nuevas` : etiqueta}
    >
      <Ionicons name={icono} size={22} color={colores.blanco} />
      {insignia ? (
        <View style={estilos.insignia}>
          <Text style={estilos.insigniaTexto}>{insignia > 9 ? "9+" : insignia}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  mancha: { position: "absolute", borderRadius: 999, backgroundColor: "rgba(255,255,255,0.12)" },
  fila: { flexDirection: "row", alignItems: "center", paddingHorizontal: 20, gap: 10, width: "100%", maxWidth: ANCHO_MAXIMO + 40, alignSelf: "center" },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255,255,255,0.25)",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.6)",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  foto: { width: "100%", height: "100%" },
  inicial: { color: colores.blanco, fontSize: 21, fontWeight: "800" },
  textos: { flex: 1 },
  etiqueta: { color: "rgba(255,255,255,0.85)", fontSize: 13.5 },
  titulo: { color: colores.blanco, fontSize: 22, fontWeight: "800" },
  subtitulo: { color: "rgba(255,255,255,0.85)", fontSize: 13.5, marginTop: 1 },
  boton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  insignia: {
    position: "absolute",
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: colores.blanco,
    alignItems: "center",
    justifyContent: "center",
  },
  insigniaTexto: { color: colores.carmesiOscuro, fontSize: 11, fontWeight: "800" },
});
