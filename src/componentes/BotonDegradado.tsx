import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { colores, degradadoMarca, radios, tipografia } from "../tema/tokens";
import { Pulsa } from "./Pulsa";

type Props = {
  texto: string;
  onPress: () => void;
  icono?: keyof typeof Ionicons.glyphMap;
  cargando?: boolean;
  deshabilitado?: boolean;
  /** Variante con borde, sin degradado. */
  secundario?: boolean;
};

/** Botón principal en píldora con el degradado de marca. */
export function BotonDegradado({ texto, onPress, icono, cargando, deshabilitado, secundario }: Props) {
  const inactivo = deshabilitado || cargando;
  const contenido = cargando ? (
    <ActivityIndicator color={secundario ? colores.carmesi : colores.blanco} />
  ) : (
    <View style={estilos.fila}>
      {icono ? <Ionicons name={icono} size={20} color={secundario ? colores.carmesiOscuro : colores.blanco} /> : null}
      <Text style={[tipografia.boton, secundario && { color: colores.carmesiOscuro }]}>{texto}</Text>
    </View>
  );
  return (
    <Pulsa
      onPress={onPress}
      disabled={inactivo}
      accessibilityLabel={texto}
      accessibilityState={{ disabled: !!inactivo, busy: !!cargando }}
      style={{ opacity: deshabilitado ? 0.55 : 1 }}
    >
      {secundario ? (
        <View style={[estilos.base, estilos.secundario]}>{contenido}</View>
      ) : (
        <LinearGradient colors={degradadoMarca} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={estilos.base}>
          {contenido}
        </LinearGradient>
      )}
    </Pulsa>
  );
}

const estilos = StyleSheet.create({
  base: { height: 54, borderRadius: radios.pildora, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 },
  secundario: { borderWidth: 1.5, borderColor: colores.carmesi, backgroundColor: colores.blanco },
  fila: { flexDirection: "row", alignItems: "center", gap: 8 },
});
