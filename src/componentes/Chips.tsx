import type { ImageSourcePropType } from "react-native";
import { Image, ScrollView, StyleSheet, Text } from "react-native";

import { colores, radios } from "../tema/tokens";
import { Pulsa } from "./Pulsa";

type Props<T extends string> = {
  opciones: readonly { id: T; texto: string; imagen?: ImageSourcePropType }[];
  valor: T;
  onCambio: (v: T) => void;
  /** Desplazable en horizontal (para muchas opciones). */
  desplazable?: boolean;
};

/** Fila de chips para filtrar (uno activo a la vez). */
export function Chips<T extends string>({ opciones, valor, onCambio, desplazable }: Props<T>) {
  const chips = opciones.map((o) => {
    const activo = o.id === valor;
    return (
      <Pulsa
        key={o.id}
        escala={0.94}
        onPress={() => onCambio(o.id)}
        style={[estilos.chip, activo && estilos.activo]}
        accessibilityRole="button"
        accessibilityState={{ selected: activo }}
        accessibilityLabel={o.texto}
      >
        {o.imagen ? <Image source={o.imagen} style={estilos.imagen} /> : null}
        <Text style={[estilos.texto, activo && { color: colores.blanco }]}>{o.texto}</Text>
      </Pulsa>
    );
  });
  if (!desplazable) return <>{chips}</>;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.fila} style={{ marginHorizontal: -20, paddingHorizontal: 20 }}>
      {chips}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  fila: { gap: 8, paddingRight: 40 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    height: 40,
    borderRadius: radios.pildora,
    backgroundColor: colores.blanco,
    borderWidth: 1,
    borderColor: colores.linea,
  },
  activo: { backgroundColor: colores.carmesi, borderColor: colores.carmesi },
  imagen: { width: 24, height: 24, borderRadius: 12 },
  texto: { fontSize: 14, fontWeight: "700", color: colores.tinta },
});
