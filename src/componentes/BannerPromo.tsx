import { FontAwesome5 } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Image, StyleSheet, Text, View, type ImageSourcePropType } from "react-native";

import { radios } from "../tema/tokens";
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
      <LinearGradient colors={tonos} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} className="h-[140px] rounded-tarjeta p-[18px] flex-row items-center overflow-hidden" style={{ width: ancho }}>
        <View className="absolute -right-[30px] -top-[30px] w-[150px] h-[150px] rounded-[75px] bg-[rgba(255,255,255,0.14)]" />
        <View className="flex-1">
          <View className="self-start bg-white rounded-pildora px-[10px] py-[3px] mb-[8px]">
            <Text className="text-carmesi-oscuro font-extrabold text-[11.5px]">{etiqueta}</Text>
          </View>
          <Text className="text-white text-[20px] font-extrabold">{titulo}</Text>
          <Text className="text-[rgba(255,255,255,0.9)] text-[13.5px] mt-[2px]">{detalle}</Text>
        </View>
        <FontAwesome5 name={icono} size={56} color="rgba(255,255,255,0.9)" />
      </LinearGradient>
    </Pulsa>
  );
}

const estilos = StyleSheet.create({
  imagen: { borderRadius: radios.tarjeta },
});
