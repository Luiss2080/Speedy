import { Ionicons } from "@expo/vector-icons";
import { Modal, Text, View } from "react-native";

import { sombra } from "../tema/tokens";
import { Aparece } from "./Aparece";
import { BotonDegradado } from "./BotonDegradado";
import { IconoMarca } from "./IconoMarca";

type Props = {
  visible: boolean;
  titulo: string;
  mensaje: string;
  icono?: keyof typeof Ionicons.glyphMap;
  textoAceptar?: string;
  textoCancelar?: string;
  onAceptar: () => void;
  onCancelar?: () => void;
};

/** Diálogo con el estilo de la marca, en lugar de Alert.alert (DialogoApp de CrucePass). */
export function DialogoApp({
  visible,
  titulo,
  mensaje,
  icono = "information-circle",
  textoAceptar = "Aceptar",
  textoCancelar,
  onAceptar,
  onCancelar,
}: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancelar ?? onAceptar}>
      <View className="flex-1 bg-[rgba(15,23,42,0.45)] justify-center p-[24px]">
        <Aparece className="w-full max-w-[440px] self-center bg-white rounded-tarjeta p-[24px]" style={sombra}>
          <View className="items-center mb-[12px]">
            <IconoMarca icono={icono} tam={56} />
          </View>
          <Text className="text-[19px] font-extrabold text-tinta text-center" accessibilityRole="header">
            {titulo}
          </Text>
          <Text className="mt-[8px] text-[15px] text-gris text-center leading-[21px]">{mensaje}</Text>
          <View className="mt-[20px] gap-[10px]">
            <BotonDegradado texto={textoAceptar} onPress={onAceptar} />
            {textoCancelar && onCancelar ? <BotonDegradado texto={textoCancelar} onPress={onCancelar} secundario /> : null}
          </View>
        </Aparece>
      </View>
    </Modal>
  );
}
