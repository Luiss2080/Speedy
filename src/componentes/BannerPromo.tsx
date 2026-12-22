import { FontAwesome5 } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Image, StyleSheet, Text, View, type ImageSourcePropType } from "react-native";

import { colores, radios } from "../tema/tokens";
import { Pulsa } from "./Pulsa";

type Props = {
  etiqueta: string;
  titulo: string;
  detalle: string;
  icono: string;
  colores: readonly [string, string, ...string[]];
  onPress?: () => void;
  ancho: number;
  /** Imagen del banner (ya trae el texto dibujado). Sin ella se arma con degradado e ícono. */
  imagen?: ImageSourcePropType;
};

/** Banner de promoción hecho con degradado e ícono (sin fotos de terceros). */
export function BannerPromo({ etiqueta, titulo, detalle, icono, colores: tonos, onPress, ancho, imagen }: Props) {
  if (imagen) {
    return (
      <Pulsa onPress={onPress} accessibilityLabel={`${etiqueta}. ${titulo}. ${detalle}`}>
        <Image source={imagen} style={[estilos.imagen, { width: ancho, height: ancho / 2 }]} resizeMode="cover" />
      </Pulsa>
    );
  }
  return (
    <Pulsa onPress={onPress} accessibilityLabel={`${etiqueta}. ${titulo}. ${detalle}`}>
      <LinearGradient colors={tonos} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[estilos.caja, { width: ancho }]}>
        <View style={estilos.circulo} />
        <View style={{ flex: 1 }}>
          <View style={estilos.chip}>
            <Text style={estilos.chipTexto}>{etiqueta}</Text>
          </View>
          <Text style={estilos.titulo}>{titulo}</Text>
          <Text style={estilos.detalle}>{detalle}</Text>
        </View>
        <FontAwesome5 name={icono} size={56} color="rgba(255,255,255,0.9)" />
      </LinearGradient>
    </Pulsa>
  );
}

const estilos = StyleSheet.create({
  imagen: { borderRadius: radios.tarjeta },
  caja: {
    height: 140,
    borderRadius: radios.tarjeta,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
  },
  circulo: {
    position: "absolute",
    right: -30,
    top: -30,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "rgba(255,255,255,0.14)",
  },
  chip: {
    alignSelf: "flex-start",
    backgroundColor: colores.blanco,
    borderRadius: radios.pildora,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginBottom: 8,
  },
  chipTexto: { color: colores.carmesiOscuro, fontWeight: "800", fontSize: 11.5 },
  titulo: { color: colores.blanco, fontSize: 20, fontWeight: "800" },
  detalle: { color: "rgba(255,255,255,0.9)", fontSize: 13.5, marginTop: 2 },
});
