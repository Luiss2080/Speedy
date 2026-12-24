import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Aparece, BotonDegradado, ChipEstado, Hoja, MarcadorImagen, Pulsa } from "../../componentes";
import type { PedidoApi } from "../../modelos/tipos";
import { formatoMonto } from "../../tema/tokens";
import { useColores } from "../../tema/useColores";
import { pedidoActivo } from "../../utils/estadosPedido";
import { totalPedido } from "../../utils/listas";

/** Tarjeta de un pedido del historial: local, fecha, estado, total y el botón de seguir o repetir. */
export default function TarjetaPedido({
  p,
  indice,
  repitiendo,
  onAbrir,
  onMenu,
  onRepetir,
}: {
  p: PedidoApi;
  indice: number;
  repitiendo: boolean;
  onAbrir: () => void;
  onMenu: () => void;
  onRepetir: () => void;
}) {
  const colores = useColores();
  const fecha = new Date(p.fecha_creacion);
  const activo = pedidoActivo(p.estado);
  const cuando = Number.isFinite(fecha.getTime())
    ? `${fecha.toLocaleDateString("es-BO", { day: "numeric", month: "short" })} · ${fecha.toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit" })}`
    : "";
  return (
    <Aparece indice={indice} className="mb-[12px]">
      <Hoja relleno={14}>
        <View className="flex-row items-center gap-[12px]">
          {/* La cabecera abre el pedido; el menú y los botones van aparte (un botón dentro de otro no es válido en web). */}
          <Pulsa
            onPress={onAbrir}
            escala={0.98}
            estiloBoton={{ flex: 1 }}
            className="flex-row items-center gap-[12px]"
            accessibilityLabel={`Pedido ${p.codigo_seguimiento || p.id} de ${p.restaurante_nombre || "restaurante"}`}
          >
            <MarcadorImagen valor={p.restaurante_logo} tipo="portada" nombre={p.restaurante_nombre ?? undefined} style={estilos.logo} />
            <View className="flex-1">
              <Text className="text-16 font-extrabold text-tinta" numberOfLines={1}>
                {p.restaurante_nombre || "Restaurante"}
              </Text>
              <Text className="text-13 text-gris mt-[2px]">{cuando}</Text>
            </View>
          </Pulsa>
          <ChipEstado estado={p.estado} />
          <Pressable onPress={onMenu} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Opciones del pedido ${p.codigo_seguimiento || p.id}`}>
            <Ionicons name="ellipsis-vertical" size={18} color={colores.grisClaro} />
          </Pressable>
        </View>
        <View className="bg-linea my-[12px] h-hairline" />
        <View className="flex-row items-center gap-[12px]">
          <Text className="flex-1 text-14 text-gris font-semibold">Pedido #{p.codigo_seguimiento || p.id}</Text>
          <Text className="text-17 font-extrabold text-tinta">{formatoMonto(totalPedido(p))}</Text>
        </View>
        <View className="mt-[12px]">
          {activo ? (
            <BotonDegradado texto="Seguir pedido" icono="navigate-outline" onPress={onAbrir} />
          ) : (
            <BotonDegradado texto="Repetir pedido" icono="repeat-outline" onPress={onRepetir} cargando={repitiendo} secundario />
          )}
        </View>
      </Hoja>
    </Aparece>
  );
}

const estilos = StyleSheet.create({
  logo: { width: 48, height: 48, borderRadius: 14 },
});
