import { Ionicons } from "@expo/vector-icons";
import { Image, StyleSheet, Text, View, type ImageSourcePropType } from "react-native";

import { colores } from "../tema/tokens";
import { BotonDegradado } from "./BotonDegradado";
import { EsqueletoLista } from "./Esqueleto";

type Props = {
  icono: keyof typeof Ionicons.glyphMap;
  titulo: string;
  mensaje?: string;
  /** Ilustración (cuando estén las de docs/IMAGENES-CODEX.md). */
  imagen?: ImageSourcePropType;
  accion?: string;
  onAccion?: () => void;
};

/** Lista sin datos: ilustración o ícono, mensaje y botón opcional. */
export function EstadoVacio({ icono, titulo, mensaje, imagen, accion, onAccion }: Props) {
  return (
    <View className="items-center py-[36px] px-[24px]">
      {imagen ? (
        <Image source={imagen} style={estilos.imagen} resizeMode="contain" accessibilityElementsHidden />
      ) : (
        <View className="w-[88px] h-[88px] rounded-[44px] bg-carmesi-suave items-center justify-center">
          <Ionicons name={icono} size={40} color={colores.carmesi} />
        </View>
      )}
      <Text className="mt-[14px] text-[17px] font-extrabold text-tinta text-center">{titulo}</Text>
      {mensaje ? <Text className="mt-[6px] text-[14px] text-gris text-center leading-[20px]">{mensaje}</Text> : null}
      {accion && onAccion ? (
        <View className="mt-[18px] self-stretch">
          <BotonDegradado texto={accion} onPress={onAccion} secundario />
        </View>
      ) : null}
    </View>
  );
}

/** Carga con esqueletos que brillan (en lugar de un spinner suelto), como CrucePass. */
export function Cargando({ texto = "Cargando…", filas = 3 }: { texto?: string; filas?: number }) {
  return (
    <View className="pt-[4px]">
      <EsqueletoLista filas={filas} texto={texto} />
    </View>
  );
}

const estilos = StyleSheet.create({
  imagen: { width: 160, height: 160 },
});
