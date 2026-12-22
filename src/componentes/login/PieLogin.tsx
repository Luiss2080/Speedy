import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colores, degradadoOscuro } from "../../tema/tokens";

// TODO: reemplazar por assets/images/pie-login.png cuando esté generada.

/** Pie oscuro con ola y eslogan (pie_login de CrucePass). */
export function PieLogin({ texto }: { texto: string }) {
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={[estilos.caja, { paddingBottom: 18 + bottom }]}>
      <LinearGradient colors={degradadoOscuro} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={estilos.linea} />
      <Text style={estilos.texto}>
        {texto} <Text style={estilos.marca}>Speedy</Text>
      </Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  caja: {
    marginTop: 28,
    paddingTop: 26,
    borderTopLeftRadius: 120,
    borderTopRightRadius: 28,
    overflow: "hidden",
    alignItems: "center",
  },
  linea: { position: "absolute", top: 8, left: 60, right: 20, height: 3, borderRadius: 2, backgroundColor: colores.naranja, opacity: 0.8 },
  texto: { color: "rgba(255,255,255,0.9)", fontSize: 15, fontStyle: "italic" },
  marca: { color: colores.naranjaClaro, fontWeight: "800", fontStyle: "italic" },
});
