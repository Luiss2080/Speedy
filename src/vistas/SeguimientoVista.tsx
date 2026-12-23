import { Ionicons } from "@expo/vector-icons";
import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Image, Linking, Pressable, StyleSheet, Text, View } from "react-native";

import { Aparece, Aviso, BotonDegradado, Cargando, ChipEstado, DialogoApp, EstadoVacio, Hoja, IconoMarca, OpcionHoja, Pantalla, TituloSeccion, useToast } from "../componentes";
import { API_URL } from "../servicios/BaseDeDatos";
import { authHeaders } from "../stores/useAuthStore";
import { imagenes } from "../tema/imagenes";
import { colores, formatoMonto } from "../tema/tokens";
import { infoEstado, pedidoActivo, sePuedeCancelar } from "../utils/estadosPedido";
import { textoExtras } from "../utils/extras";

const PASOS_DELIVERY = ["Pedido recibido", "En la cocina", "En camino", "Entregado"];
const PASOS_RETIRO = ["Pedido recibido", "En la cocina", "Listo para recoger", "Entregado"];
const CADA_MS = 15000;

/** Ilustración según el paso del pedido. */
export function ilustracionDe(paso: number, estado?: string) {
  if (paso >= 3) return imagenes.pedidoEntregado;
  // «Listo para recoger» todavía no salió del local: la moto solo aparece cuando va en camino.
  if (paso === 2 && estado !== "listo_recojo") return imagenes.pedidoEnCamino;
  return imagenes.pedidoConfirmado;
}

export default function SeguimientoVista() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [pedido, setPedido] = useState<any>(null);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error" | "noExiste">("cargando");
  const [preguntarCancelar, setPreguntarCancelar] = useState(false);
  const [cancelando, setCancelando] = useState(false);
  const toast = useToast((t) => t.mostrar);

  const cargar = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/pedidos/${id}`, { headers: authHeaders() });
      if (res.status === 404) {
        setEstado("noExiste");
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      setPedido(await res.json());
      setEstado("listo");
    } catch {
      setEstado((e) => (e === "listo" ? e : "error"));
    }
  }, [id]);

  // Al volver de Calificar se recarga para mostrar la reseña.
  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  // Mientras el pedido siga en curso se actualiza solo.
  const activo = pedidoActivo(pedido?.estado);
  useEffect(() => {
    if (!activo) return;
    const t = setInterval(cargar, CADA_MS);
    return () => clearInterval(t);
  }, [activo, cargar]);

  const info = infoEstado(pedido?.estado);
  const retiro = pedido?.tipo_servicio === "retiro";
  const pasos = retiro ? PASOS_RETIRO : PASOS_DELIVERY;
  const items: any[] = pedido?.items ?? [];
  const fecha = pedido ? new Date(pedido.fecha_creacion) : null;

  const cancelar = async () => {
    setPreguntarCancelar(false);
    setCancelando(true);
    try {
      const res = await fetch(`${API_URL}/pedidos/${id}/cancelar`, { method: "PUT", headers: authHeaders() });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.message || "No se pudo cancelar el pedido.");
      toast({ tipo: "exito", texto: "Cancelaste el pedido. No se te cobró nada." });
    } catch (e) {
      toast({ tipo: "error", texto: e instanceof Error ? e.message : "No se pudo cancelar el pedido." });
    } finally {
      setCancelando(false);
      cargar();
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Pantalla
        etiqueta={pedido ? `Pedido #${pedido.codigo_seguimiento || pedido.id}` : "Seguimiento"}
        titulo={pedido ? info.texto : estado === "cargando" ? "Cargando…" : "Tu pedido"}
        subtitulo={pedido?.restaurante_nombre}
        onAtras={() => (router.canGoBack() ? router.back() : router.replace("/(client-tabs)/pedidos" as any))}
        alto={130}
        pie={
          pedido && pedido.estado === "entregado" && !pedido.resena ? (
            <BotonDegradado texto="Calificar pedido" icono="star-outline" onPress={() => router.push(`/calificar/${pedido.id}` as any)} />
          ) : sePuedeCancelar(pedido) ? (
            <BotonDegradado texto="Cancelar pedido" icono="close-circle-outline" secundario cargando={cancelando} onPress={() => setPreguntarCancelar(true)} />
          ) : pedido && !activo ? (
            <BotonDegradado texto="Volver a mis pedidos" icono="receipt-outline" secundario onPress={() => router.replace("/(client-tabs)/pedidos" as any)} />
          ) : undefined
        }
      >
        {estado === "cargando" ? (
          <Cargando texto="Buscando tu pedido…" />
        ) : estado === "error" ? (
          <Aviso tipo="error" texto="No pudimos cargar el pedido." accion="Reintentar" onAccion={() => { setEstado("cargando"); cargar(); }} />
        ) : estado === "noExiste" || !pedido ? (
          <EstadoVacio icono="receipt-outline" imagen={imagenes.vacioPedidos} titulo="Pedido no encontrado" mensaje="Revisa tus pedidos para ver los que hiciste." accion="Mis pedidos" onAccion={() => router.replace("/(client-tabs)/pedidos" as any)} />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={16}>
                {info.paso >= 0 ? (
                  <Image source={ilustracionDe(info.paso, pedido.estado)} style={estilos.ilustracion} resizeMode="contain" accessibilityElementsHidden />
                ) : null}
                <View className="flex-row items-center justify-between">
                  <ChipEstado estado={pedido.estado} />
                  {activo ? <Text className="text-[12px] text-gris-claro">Se actualiza solo</Text> : null}
                </View>
                {info.paso < 0 ? (
                  <Aviso tipo="error" texto="Este pedido fue cancelado. Si ya pagaste, te devolvemos el dinero." />
                ) : (
                  <View className="mt-[14px]">
                    {pasos.map((p, i) => {
                      const hecho = i < info.paso || info.paso === 3;
                      const ahora = i === info.paso && info.paso < 3;
                      return (
                        <View key={p} className="flex-row gap-[12px] min-h-[40px]" accessible accessibilityLabel={`${p}${hecho ? ", listo" : ahora ? ", en curso" : ""}`}>
                          <View className="items-center">
                            <View className={`items-center justify-center ${(hecho || ahora) ? 'bg-exito' : 'bg-linea'} ${ahora ? 'bg-carmesi border-[4px] border-carmesi-suave w-[22px] h-[22px] rounded-[11px]' : 'w-[20px] h-[20px] rounded-[10px]'}`}>
                              {hecho ? <Ionicons name="checkmark" size={12} color={colores.blanco} /> : null}
                            </View>
                            {i < pasos.length - 1 ? <View className="w-[2px] flex-1 bg-linea my-[2px]" style={hecho && { backgroundColor: colores.exito }} /> : null}
                          </View>
                          <Text className={`text-[15px] pt-[1px] ${(hecho || ahora) ? 'text-tinta font-extrabold' : 'text-gris-claro font-semibold'}`}>{p}</Text>
                        </View>
                      );
                    })}
                  </View>
                )}
              </Hoja>
            </Aparece>

            {!retiro && pedido.repartidor_nombre ? (
              <>
                <TituloSeccion titulo="Tu repartidor" />
                <Aparece indice={1}>
                  <Hoja relleno={14}>
                    <View className="flex-row items-center gap-[12px]">
                      <Image source={imagenes.repartidor} style={estilos.repartidor} />
                      <View className="flex-1">
                        <Text className="text-[16px] font-extrabold text-tinta">{pedido.repartidor_nombre}</Text>
                        {pedido.repartidor_vehiculo ? <Text className="text-[13px] text-gris mt-[2px]">{pedido.repartidor_vehiculo}</Text> : null}
                      </View>
                      {pedido.repartidor_telefono ? (
                        <Pressable onPress={() => Linking.openURL(`tel:${pedido.repartidor_telefono}`)} accessibilityRole="button" accessibilityLabel={`Llamar a ${pedido.repartidor_nombre}`} hitSlop={6}>
                          <IconoMarca icono="call" tam={44} />
                        </Pressable>
                      ) : null}
                    </View>
                  </Hoja>
                </Aparece>
              </>
            ) : null}

            <TituloSeccion titulo="Entrega" />
            <Aparece indice={2}>
              <Hoja relleno={12}>
                <OpcionHoja icono="storefront-outline" titulo={pedido.restaurante_nombre || "Restaurante"} detalle={pedido.restaurante_direccion || "Origen"} />
                {retiro ? (
                  <OpcionHoja icono="walk-outline" titulo="Retiro en el local" detalle="Muestra el número de pedido al recoger" ultima />
                ) : (
                  <OpcionHoja icono="location-outline" titulo={pedido.direccion_entrega_titulo || "Tu dirección"} detalle={pedido.direccion_entrega_texto || "Destino"} ultima />
                )}
              </Hoja>
            </Aparece>

            <TituloSeccion titulo="Detalle del pedido" />
            <Aparece indice={3}>
              <Hoja relleno={16}>
                {items.map((it) => (
                  <View key={it.id} className="flex-row items-start gap-[8px] py-[5px]">
                    <Text className="w-[30px] text-[15px] font-extrabold text-carmesi-oscuro">{it.cantidad}×</Text>
                    <View className="flex-1">
                      <Text className="text-[15px] text-tinta" numberOfLines={2}>
                        {it.nombre_producto_snapshot || "Plato"}
                      </Text>
                      {textoExtras(it.extras_json) ? <Text className="text-[12.5px] text-gris">Con {textoExtras(it.extras_json)}</Text> : null}
                    </View>
                    <Text className="text-[15px] font-bold text-tinta">{formatoMonto((Number(it.precio_unitario) || 0) * (Number(it.cantidad) || 0))}</Text>
                  </View>
                ))}
                <View className="bg-linea my-[10px] h-hairline" />
                {Number(pedido.costo_envio) ? <Fila texto="Envío" valor={formatoMonto(Number(pedido.costo_envio))} /> : null}
                <Fila texto="Pago" valor={pedido.metodo_pago || "Efectivo"} />
                <Fila texto="Total" valor={formatoMonto(Number(pedido.total_final) || 0)} fuerte />
                {fecha && Number.isFinite(fecha.getTime()) ? (
                  <Text className="text-[12.5px] text-gris-claro mt-[10px]">
                    Pedido el {fecha.toLocaleDateString("es-BO", { day: "numeric", month: "long" })} a las {fecha.toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit" })}
                  </Text>
                ) : null}
              </Hoja>
            </Aparece>

            <Aparece indice={4} className="mt-[16px]">
              <Hoja relleno={12}>
                <OpcionHoja icono="help-circle-outline" titulo="¿Algún problema con el pedido?" detalle="Escríbenos y lo resolvemos" onPress={() => router.push("/perfil/ayuda" as any)} ultima />
              </Hoja>
            </Aparece>
          </>
        )}
      </Pantalla>
      <DialogoApp
        visible={preguntarCancelar}
        icono="close-circle-outline"
        titulo="¿Cancelar el pedido?"
        mensaje="Todavía nadie lo tomó, así que no se te cobra nada. Si usaste un cupón, podrás usarlo otra vez."
        textoAceptar="Sí, cancelar"
        textoCancelar="No, seguir esperando"
        onCancelar={() => setPreguntarCancelar(false)}
        onAceptar={cancelar}
      />
    </>
  );
}

function Fila({ texto, valor, fuerte }: { texto: string; valor: string; fuerte?: boolean }) {
  return (
    <View className="flex-row justify-between py-[4px]">
      <Text className={`${fuerte ? 'text-[18px] font-extrabold text-tinta' : 'text-[15px] text-gris'}`}>{texto}</Text>
      <Text className={`${fuerte ? 'text-[18px] font-extrabold text-tinta' : 'text-[15px] text-tinta font-semibold'}`}>{valor}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  ilustracion: { width: "100%", height: 170, marginBottom: 8 },
  repartidor: { width: 52, height: 52, borderRadius: 26, backgroundColor: colores.carmesiSuave },
});
