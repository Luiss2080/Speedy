import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";

import { BotonDegradado, ChipEstado, Hoja } from "../../componentes";
import type { EstadoCocina, PedidoCocina } from "../../servicios/BaseDeDatos";
import { formatoMonto } from "../../tema/tokens";
import { useColores } from "../../tema/useColores";
import { textoExtras } from "../../utils/extras";

export type Filtro = "nuevos" | "cocina" | "listos" | "historial";

/** A qué pestaña del panel va cada estado del pedido. */
export function grupoDe(estado: string): Filtro {
  if (estado === "pendiente" || estado === "confirmado") return "nuevos";
  if (estado === "preparando") return "cocina";
  if (estado === "listo_recojo") return "listos";
  return "historial";
}

const hora = (f: string) => {
  const d = new Date(f);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit" });
};

/** Tarjeta de un pedido en la cocina: platos, notas, entrega, total y el botón para avanzarlo. */
export default function TarjetaPedidoCocina({
  p,
  ocupado,
  onAvanzar,
  onRechazar,
}: {
  p: PedidoCocina;
  ocupado: boolean;
  onAvanzar: (e: EstadoCocina) => void;
  onRechazar: () => void;
}) {
  const colores = useColores();
  const retiro = p.tipo_servicio === "retiro";
  return (
    <Hoja relleno={16}>
      <View className="flex-row items-center gap-[10px]">
        <View className="flex-1">
          <Text className="text-16.5 font-extrabold text-tinta">Pedido #{p.id}</Text>
          <Text className="text-13 text-gris mt-[2px]" numberOfLines={1}>
            {p.cliente_nombre} · {hora(p.fecha_creacion)}
          </Text>
        </View>
        <ChipEstado estado={p.estado} />
      </View>

      <View className="mt-[12px] gap-[6px]">
        {(p.items || []).map((it, i) => (
          <View key={i} className="flex-row items-center gap-[10px]">
            <View className="min-w-[34px] h-[26px] rounded-pildora bg-carmesi-suave items-center justify-center px-[6px]">
              <Text className="text-13 font-extrabold text-carmesi-oscuro">{it.cantidad}×</Text>
            </View>
            <View className="flex-1">
              <Text className="text-14.5 text-tinta font-semibold" numberOfLines={1}>
                {it.nombre}
              </Text>
              {textoExtras(it.extras_json) ? <Text className="text-12.5 text-gris">Con {textoExtras(it.extras_json)}</Text> : null}
              {it.notas_item ? <Text className="text-12.5 text-gris italic">«{it.notas_item}»</Text> : null}
            </View>
          </View>
        ))}
      </View>

      {p.notas ? (
        <View className="flex-row gap-[6px] mt-[10px] bg-naranja/10 rounded-[14px] p-[10px]">
          <Ionicons name="chatbubble-ellipses-outline" size={15} color={colores.carmesiOscuro} />
          <Text className="flex-1 text-13 text-tinta">{p.notas}</Text>
        </View>
      ) : null}

      <View className="flex-row items-center mt-[12px] pt-[12px] border-t-hairline border-t-linea">
        <View className="flex-1 flex-row items-center gap-[6px]">
          <Ionicons name={retiro ? "storefront-outline" : "bicycle-outline"} size={15} color={colores.gris} />
          <Text className="text-13 text-gris">
            {retiro ? "Retira en el local" : p.repartidor_nombre ? `Repartidor: ${p.repartidor_nombre}` : "A domicilio · sin repartidor"}
          </Text>
        </View>
        <Text className="text-17 font-extrabold text-carmesi-oscuro">{formatoMonto(Number(p.total_final) || 0)}</Text>
      </View>

      {grupoDe(p.estado) === "nuevos" ? (
        <View className="flex-row gap-[10px] mt-[14px]">
          <View className="flex-1">
            <BotonDegradado texto="Rechazar" secundario onPress={onRechazar} deshabilitado={ocupado} />
          </View>
          <View className="flex-[1.4]">
            <BotonDegradado texto="Preparar" icono="flame-outline" onPress={() => onAvanzar("preparando")} cargando={ocupado} />
          </View>
        </View>
      ) : p.estado === "preparando" ? (
        <View className="flex-row gap-[10px] mt-[14px]">
          <View className="flex-1">
            <BotonDegradado texto="Marcar como listo" icono="bag-check-outline" onPress={() => onAvanzar("listo_recojo")} cargando={ocupado} />
          </View>
        </View>
      ) : p.estado === "listo_recojo" && retiro ? (
        <View className="flex-row gap-[10px] mt-[14px]">
          <View className="flex-1">
            <BotonDegradado texto="Entregado al cliente" icono="checkmark-done-outline" onPress={() => onAvanzar("entregado")} cargando={ocupado} />
          </View>
        </View>
      ) : p.estado === "listo_recojo" ? (
        <Text className="mt-[12px] text-13 text-gris italic">Esperando que el repartidor lo recoja.</Text>
      ) : null}
    </Hoja>
  );
}
