import { FontAwesome5 } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { Image, StyleSheet, type ImageStyle, type StyleProp } from "react-native";

import { colores } from "../tema/tokens";

type Props = { uri?: string | null; style: StyleProp<ImageStyle>; icono?: string };

/**
 * Imagen remota con un marcador local si falta o no carga
 * (reemplaza los respaldos de picsum.photos y via.placeholder.com).
 */
export function MarcadorImagen({ uri, style, icono = "utensils" }: Props) {
  const [fallo, setFallo] = useState(false);
  if (uri && /^https?:\/\//.test(uri) && !fallo) {
    return <Image source={{ uri }} style={style} resizeMode="cover" onError={() => setFallo(true)} />;
  }
  return (
    <LinearGradient colors={[colores.carmesiSuave, "#FFF1E6"]} style={[style as any, estilos.centro]}>
      <FontAwesome5 name={icono} size={30} color={colores.carmesi} style={{ opacity: 0.6 }} />
    </LinearGradient>
  );
}

const estilos = StyleSheet.create({ centro: { alignItems: "center", justifyContent: "center" } });
