import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Aparece, Aviso, BotonDegradado, Cargando, DialogoApp, EstadoVacio, Hoja, Pantalla, TituloSeccion } from "../../componentes";
import { usePedidoRepartidor } from "../../controladores/usePedidoRepartidor";
import { aceptarPedido } from "../../servicios/BaseDeDatos";
import { authHeaders } from "../../stores/useAuthStore";
import { imagenes } from "../../tema/imagenes";
import { colores, formatoMonto } from "../../tema/tokens";

export default function PedidoAceptacionVista() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { pedido: p, estado, reintentar } = usePedidoRepartidor(id);
  const [preguntar, setPreguntar] = useState(false);
  const [aceptando, setAceptando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const disponible = p && ["pendiente", "confirmado"].includes(p.estado);
  const items: any[] = p?.items ?? [];
  const unidades = items.reduce((s, i) => s + (Number(i.cantidad) || 0), 0);

  const aceptar = async () => {
    setPreguntar(false);
    setAceptando(true);
    setError(null);
    const r = await aceptarPedido(id, authHeaders());
    setAceptando(false);
    if (!r.success) {
      setError(r.message || "No se pudo aceptar el pedido.");
      return;
    }
    router.replace({ pathname: "/repartidor/entrega", params: { id: String(id) } } as any);
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Pantalla
        etiqueta={p ? `Pedido #${p.codigo_seguimiento || p.id}` : "Pedido nuevo"}
        titulo={p ? formatoMonto(Number(p.costo_envio) || 0) : "Cargando…"}
        subtitulo="Lo que ganas con esta entrega"
        imagen={imagenes.cabeceraRepartidor}
        onAtras={() => router.back()}
        alto={150}
        solape={36}
        pie={
          disponible ? <BotonDegradado texto="Aceptar pedido" icono="checkmark-circle-outline" onPress={() => setPreguntar(true)} cargando={aceptando} /> : undefined
        }
      >
        {estado === "cargando" ? (
          <Cargando texto="Cargando el pedido…" />
        ) : estado === "error" ? (
          <Aviso tipo="error" texto="No pudimos cargar el pedido." accion="Reintentar" onAccion={reintentar} />
        ) : estado === "noExiste" || !p ? (
          <EstadoVacio icono="cube-outline" imagen={imagenes.buscandoPedidos} titulo="Pedido no encontrado" mensaje="Puede que el cliente lo haya cancelado." accion="Volver" onAccion={() => router.back()} />
        ) : (
          <>
            {!disponible ? (
              <View className="mb-[14px]">
                <Aviso tipo="aviso" texto="Este pedido ya no está disponible." />
              </View>
            ) : null}
            <Aparece>
              <Hoja relleno={16}>
                <Parada icono="storefront" color={colores.carmesi} titulo={p.restaurante_nombre || "Restaurante"} detalle={p.restaurante_direccion || "Recoges aquí"} etiqueta="Recoger" />
                <View className="w-[2px] h-[22px] bg-linea ml-[18px] my-[4px]" />
                {p.tipo_servicio === "retiro" ? (
                  <Parada icono="walk" color={colores.gris} titulo="El cliente lo recoge" detalle="No hay entrega a domicilio" etiqueta="Retiro" />
                ) : (
                  <Parada icono="home" color={colores.exito} titulo={p.direccion_entrega_titulo || "Cliente"} detalle={p.direccion_entrega_texto || "Dirección del cliente"} etiqueta="Entregar" />
                )}
              </Hoja>
            </Aparece>

            <TituloSeccion titulo={`Pedido · ${unidades} ${unidades === 1 ? "unidad" : "unidades"}`} />
            <Aparece indice={1}>
              <Hoja relleno={16}>
                {items.map((it) => (
                  <View key={it.id} className="flex-row items-center gap-[8px] py-[4px]">
                    <Text className="w-[30px] text-[15px] font-extrabold text-carmesi-oscuro">{it.cantidad}×</Text>
                    <Text className="flex-1 text-[15px] text-tinta">{it.nombre_producto_snapshot || "Plato"}</Text>
                  </View>
                ))}
                <View className="bg-linea my-[10px]" style={estilos.separador} />
                <View className="flex-row items-center gap-[8px] py-[4px]">
                  <Ionicons name={/tarjeta/i.test(p.metodo_pago || "") ? "card-outline" : "cash-outline"} size={18} color={colores.gris} />
                  <Text className="flex-1 text-[15px] text-tinta">{/tarjeta/i.test(p.metodo_pago || "") ? "Ya pagado con tarjeta" : `Cobrar ${formatoMonto(Number(p.total_final) || 0)} en efectivo`}</Text>
                </View>
                {p.notas ? (
                  <View className="flex-row items-center gap-[8px] py-[4px]">
                    <Ionicons name="chatbubble-ellipses-outline" size={18} color={colores.gris} />
                    <Text className="flex-1 text-[15px] text-tinta">«{p.notas}»</Text>
                  </View>
                ) : null}
              </Hoja>
            </Aparece>
            {error ? (
              <View className="mt-[14px]">
                <Aviso tipo="error" texto={error} />
              </View>
            ) : null}
          </>
        )}
      </Pantalla>
      <DialogoApp
        visible={preguntar}
        icono="bicycle-outline"
        titulo="¿Aceptas este pedido?"
        mensaje="Te comprometes a recogerlo y entregarlo. El cliente verá tu nombre."
        textoAceptar="Aceptar"
        textoCancelar="Todavía no"
        onCancelar={() => setPreguntar(false)}
        onAceptar={aceptar}
      />
    </>
  );
}

function Parada({ icono, color, titulo, detalle, etiqueta }: { icono: keyof typeof Ionicons.glyphMap; color: string; titulo: string; detalle: string; etiqueta: string }) {
  return (
    <View className="flex-row gap-[12px] items-start" accessible accessibilityLabel={`${etiqueta}: ${titulo}, ${detalle}`}>
      <View className="w-[38px] h-[38px] rounded-[19px] items-center justify-center" style={{ backgroundColor: color }}>
        <Ionicons name={icono} size={18} color={colores.blanco} />
      </View>
      <View className="flex-1">
        <Text className="text-[12px] font-extrabold text-gris-claro uppercase tracking-[0.5px]">{etiqueta}</Text>
        <Text className="text-[16px] font-extrabold text-tinta mt-[1px]">{titulo}</Text>
        <Text className="text-[13.5px] text-gris mt-[2px]">{detalle}</Text>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  separador: { height: StyleSheet.hairlineWidth },
});
