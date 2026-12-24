import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Hoja, MarcadorImagen } from "../../componentes";
import type { useCarritoControlador } from "../../controladores/useCarritoControlador";
import { formatoMonto } from "../../tema/tokens";
import { useColores } from "../../tema/useColores";

type Carrito = ReturnType<typeof useCarritoControlador>;

/** Platos del carrito con foto, extras, notas y los botones de cantidad. */
export function ListaItemsCarrito({ c }: { c: Carrito }) {
  return (
    <Hoja relleno={8}>
      {c.items.map((i, n) => (
        <View key={i.id} className={`flex-row gap-[12px] p-[8px] py-[12px] ${n < c.items.length - 1 ? 'border-b-hairline border-b-linea' : ''}`}>
          <MarcadorImagen valor={i.imagen} tipo="producto" nombre={i.nombre} style={estilos.foto} />
          <View className="flex-1">
            <Text className="text-15.5 font-extrabold text-tinta" numberOfLines={2}>
              {i.nombre}
            </Text>
            {i.extrasSeleccionados?.length ? (
              <Text className="text-12.5 text-gris mt-[2px]" numberOfLines={2}>
                {i.extrasSeleccionados.map((e) => e.nombre).join(", ")}
              </Text>
            ) : null}
            {i.instrucciones ? (
              <Text className="text-12.5 text-gris mt-[2px]" numberOfLines={1}>
                «{i.instrucciones}»
              </Text>
            ) : null}
            <View className="flex-row items-center justify-between mt-[8px]">
              <Text className="text-15.5 font-extrabold text-carmesi-oscuro">{formatoMonto(i.precio * i.cantidad)}</Text>
              <View className="flex-row items-center gap-[6px] bg-carmesi-suave rounded-pildora p-[3px]">
                <BotonMini
                  icono={i.cantidad === 1 ? "trash-outline" : "remove"}
                  etiqueta={i.cantidad === 1 ? `Quitar ${i.nombre}` : "Uno menos"}
                  onPress={() => (i.cantidad === 1 ? c.eliminarItem(i.id) : c.decrementar(i.id, i.cantidad))}
                />
                <Text className="min-w-[20px] text-center font-extrabold text-tinta" accessibilityLabel={`Cantidad ${i.cantidad}`}>
                  {i.cantidad}
                </Text>
                <BotonMini icono="add" etiqueta="Uno más" onPress={() => c.incrementar(i.id, i.cantidad)} />
              </View>
            </View>
          </View>
        </View>
      ))}
    </Hoja>
  );
}

/** Fila del resumen (subtotal, descuento, envío, total). */
export function FilaResumen({ texto, valor, fuerte, color }: { texto: string; valor: string; fuerte?: boolean; color?: string }) {
  return (
    <View className="flex-row justify-between py-[5px]">
      <Text className={`${fuerte ? 'text-18 font-extrabold text-tinta' : 'text-15 text-gris'}`}>{texto}</Text>
      <Text className={`${fuerte ? 'text-18 font-extrabold text-tinta' : 'text-15 text-tinta font-semibold'}`} style={color ? { color } : null}>{valor}</Text>
    </View>
  );
}

function BotonMini({ icono, etiqueta, onPress }: { icono: keyof typeof Ionicons.glyphMap; etiqueta: string; onPress: () => void }) {
  const colores = useColores();
  return (
    <Pressable onPress={onPress} className="w-[32px] h-[32px] rounded-campo bg-superficie items-center justify-center" hitSlop={6} accessibilityRole="button" accessibilityLabel={etiqueta}>
      <Ionicons name={icono} size={16} color={colores.carmesiOscuro} />
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  foto: { width: 72, height: 72, borderRadius: 16 },
});
