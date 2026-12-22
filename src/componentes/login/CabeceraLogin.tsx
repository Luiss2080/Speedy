import { FontAwesome5 } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colores, degradadoMarca } from "../../tema/tokens";
import { Aparece } from "../Aparece";

// TODO: cuando exista assets/images/cabecera-login.png (docs/IMAGENES-CODEX.md),
// ponerla de fondo detrás del logo. Mientras tanto se usa el degradado de marca.

/** Cabecera del login: logo, nombre y eslogan sobre el degradado, con curva blanca abajo. */
export function CabeceraLogin({ eslogan }: { eslogan: string }) {
  const { top } = useSafeAreaInsets();
  return (
    <View style={{ height: top + 250 }}>
      <LinearGradient colors={degradadoMarca} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={[estilos.mancha, { width: 220, height: 220, right: -70, top: top - 30 }]} />
      <View style={[estilos.mancha, { width: 110, height: 110, right: 110, top: top + 120 }]} />
      <Aparece style={[estilos.marca, { paddingTop: top + 34 }]}>
        <View style={estilos.logo} accessibilityElementsHidden>
          <FontAwesome5 name="shipping-fast" size={30} color={colores.carmesi} />
        </View>
        <Text style={estilos.nombre} accessibilityRole="header">
          Speedy
        </Text>
        <Text style={estilos.eslogan}>{eslogan}</Text>
        <View style={estilos.subrayado} />
      </Aparece>
      <View style={estilos.curva} />
    </View>
  );
}

const estilos = StyleSheet.create({
  mancha: { position: "absolute", borderRadius: 999, backgroundColor: "rgba(255,255,255,0.12)" },
  marca: { paddingHorizontal: 28 },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: colores.blanco,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  nombre: { color: colores.blanco, fontSize: 38, fontWeight: "800", letterSpacing: 0.3 },
  eslogan: { color: "rgba(255,255,255,0.92)", fontSize: 15.5, marginTop: 2 },
  subrayado: { width: 120, height: 4, borderRadius: 2, backgroundColor: colores.naranjaClaro, marginTop: 10 },
  curva: {
    position: "absolute",
    left: -40,
    right: -40,
    bottom: -60,
    height: 110,
    borderTopLeftRadius: 400,
    borderTopRightRadius: 60,
    backgroundColor: colores.fondo,
    transform: [{ rotate: "-4deg" }],
  },
});
