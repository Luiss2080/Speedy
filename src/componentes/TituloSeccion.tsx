import { Pressable, StyleSheet, Text, View } from "react-native";

import { colores, tipografia } from "../tema/tokens";

type Props = { titulo: string; accion?: string; onAccion?: () => void };

/** Título de sección con barra de color a la izquierda y enlace opcional («Ver todo»). */
export function TituloSeccion({ titulo, accion, onAccion }: Props) {
  return (
    <View style={estilos.fila}>
      <View style={estilos.barra} />
      <Text style={[tipografia.seccion, estilos.texto]} accessibilityRole="header">
        {titulo}
      </Text>
      {accion && onAccion ? (
        <Pressable onPress={onAccion} hitSlop={12} accessibilityRole="link" accessibilityLabel={`${accion}: ${titulo}`}>
          <Text style={estilos.accion}>{accion}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: "row", alignItems: "center", marginTop: 20, marginBottom: 12 },
  barra: { width: 4, height: 20, borderRadius: 2, backgroundColor: colores.carmesi, marginRight: 10 },
  texto: { flex: 1 },
  accion: { color: colores.carmesiOscuro, fontWeight: "700", fontSize: 14 },
});
