import type { ImageSourcePropType } from "react-native";
import { Image, ScrollView, StyleSheet, Text } from "react-native";

import { colores } from "../tema/tokens";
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
        className={`flex-row items-center gap-[6px] px-[14px] h-[40px] rounded-pildora border ${activo ? 'bg-carmesi border-carmesi' : 'bg-white border-linea'}`}
        accessibilityRole="button"
        accessibilityState={{ selected: activo }}
        accessibilityLabel={o.texto}
      >
        {o.imagen ? <Image source={o.imagen} style={estilos.imagen} /> : null}
        <Text className="text-[14px] font-bold text-tinta" style={activo && { color: colores.blanco }}>{o.texto}</Text>
      </Pulsa>
    );
  });
  if (!desplazable) return <>{chips}</>;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.fila} className="-mx-[20px] px-[20px]">
      {chips}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  fila: { gap: 8, paddingRight: 40 },
  imagen: { width: 24, height: 24, borderRadius: 12 },
});
