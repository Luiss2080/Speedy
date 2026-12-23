import { Ionicons } from "@expo/vector-icons";
import { Modal, StyleSheet, Text, View } from "react-native";

import { colores, radios, sombra } from "../tema/tokens";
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
      <View style={estilos.fondo}>
        <Aparece style={estilos.caja}>
          <View style={estilos.icono}>
            <IconoMarca icono={icono} tam={56} />
          </View>
          <Text style={estilos.titulo} accessibilityRole="header">
            {titulo}
          </Text>
          <Text style={estilos.mensaje}>{mensaje}</Text>
          <View style={estilos.botones}>
            <BotonDegradado texto={textoAceptar} onPress={onAceptar} />
            {textoCancelar && onCancelar ? <BotonDegradado texto={textoCancelar} onPress={onCancelar} secundario /> : null}
          </View>
        </Aparece>
      </View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: "rgba(15,23,42,0.45)", justifyContent: "center", padding: 24 },
  caja: { width: "100%", maxWidth: 440, alignSelf: "center", backgroundColor: colores.blanco, borderRadius: radios.tarjeta, padding: 24, ...sombra },
  icono: { alignItems: "center", marginBottom: 12 },
  titulo: { fontSize: 19, fontWeight: "800", color: colores.tinta, textAlign: "center" },
  mensaje: { marginTop: 8, fontSize: 15, color: colores.gris, textAlign: "center", lineHeight: 21 },
  botones: { marginTop: 20, gap: 10 },
});
