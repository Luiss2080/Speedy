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
    <View style={estilos.caja}>
      {imagen ? (
        <Image source={imagen} style={estilos.imagen} resizeMode="contain" accessibilityElementsHidden />
      ) : (
        <View style={estilos.circulo}>
          <Ionicons name={icono} size={40} color={colores.carmesi} />
        </View>
      )}
      <Text style={estilos.titulo}>{titulo}</Text>
      {mensaje ? <Text style={estilos.mensaje}>{mensaje}</Text> : null}
      {accion && onAccion ? (
        <View style={estilos.boton}>
          <BotonDegradado texto={accion} onPress={onAccion} secundario />
        </View>
      ) : null}
    </View>
  );
}

/** Carga con esqueletos que brillan (en lugar de un spinner suelto), como CrucePass. */
export function Cargando({ texto = "Cargando…", filas = 3 }: { texto?: string; filas?: number }) {
  return (
    <View style={{ paddingTop: 4 }}>
      <EsqueletoLista filas={filas} texto={texto} />
    </View>
  );
}

const estilos = StyleSheet.create({
  caja: { alignItems: "center", paddingVertical: 36, paddingHorizontal: 24 },
  circulo: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colores.carmesiSuave,
    alignItems: "center",
    justifyContent: "center",
  },
  imagen: { width: 160, height: 160 },
  titulo: { marginTop: 14, fontSize: 17, fontWeight: "800", color: colores.tinta, textAlign: "center" },
  mensaje: { marginTop: 6, fontSize: 14, color: colores.gris, textAlign: "center", lineHeight: 20 },
  boton: { marginTop: 18, alignSelf: "stretch" },
});
