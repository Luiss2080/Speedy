import { Ionicons } from "@expo/vector-icons";
import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Image, Linking, Pressable, StyleSheet, Text, View } from "react-native";

import { Aparece, Aviso, BotonDegradado, Cargando, ChipEstado, EstadoVacio, Hoja, IconoMarca, OpcionHoja, Pantalla, TituloSeccion } from "../componentes";
import { API_URL } from "../servicios/BaseDeDatos";
import { authHeaders } from "../stores/useAuthStore";
import { imagenes } from "../tema/imagenes";
import { colores, formatoMonto } from "../tema/tokens";
import { infoEstado, pedidoActivo } from "../utils/estadosPedido";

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
                <View style={estilos.cabeceraEstado}>
                  <ChipEstado estado={pedido.estado} />
                  {activo ? <Text style={estilos.actualiza}>Se actualiza solo</Text> : null}
                </View>
                {info.paso < 0 ? (
                  <Aviso tipo="error" texto="Este pedido fue cancelado. Si ya pagaste, te devolvemos el dinero." />
                ) : (
                  <View style={{ marginTop: 14 }}>
                    {pasos.map((p, i) => {
                      const hecho = i < info.paso || info.paso === 3;
                      const ahora = i === info.paso && info.paso < 3;
                      return (
                        <View key={p} style={estilos.paso} accessible accessibilityLabel={`${p}${hecho ? ", listo" : ahora ? ", en curso" : ""}`}>
                          <View style={{ alignItems: "center" }}>
                            <View style={[estilos.punto, (hecho || ahora) && estilos.puntoActivo, ahora && estilos.puntoAhora]}>
                              {hecho ? <Ionicons name="checkmark" size={12} color={colores.blanco} /> : null}
                            </View>
                            {i < pasos.length - 1 ? <View style={[estilos.raya, hecho && { backgroundColor: colores.exito }]} /> : null}
                          </View>
                          <Text style={[estilos.pasoTexto, (hecho || ahora) && estilos.pasoActivo]}>{p}</Text>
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
                    <View style={estilos.fila}>
                      <Image source={imagenes.repartidor} style={estilos.repartidor} />
                      <View style={{ flex: 1 }}>
                        <Text style={estilos.nombre}>{pedido.repartidor_nombre}</Text>
                        {pedido.repartidor_vehiculo ? <Text style={estilos.detalle}>{pedido.repartidor_vehiculo}</Text> : null}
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
                  <View key={it.id} style={estilos.item}>
                    <Text style={estilos.itemCantidad}>{it.cantidad}×</Text>
                    <Text style={estilos.itemNombre} numberOfLines={2}>
                      {it.nombre_producto_snapshot || "Plato"}
                    </Text>
                    <Text style={estilos.itemPrecio}>{formatoMonto((Number(it.precio_unitario) || 0) * (Number(it.cantidad) || 0))}</Text>
                  </View>
                ))}
                <View style={estilos.separador} />
                {Number(pedido.costo_envio) ? <Fila texto="Envío" valor={formatoMonto(Number(pedido.costo_envio))} /> : null}
                <Fila texto="Pago" valor={pedido.metodo_pago || "Efectivo"} />
                <Fila texto="Total" valor={formatoMonto(Number(pedido.total_final) || 0)} fuerte />
                {fecha && Number.isFinite(fecha.getTime()) ? (
                  <Text style={estilos.fecha}>
                    Pedido el {fecha.toLocaleDateString("es-BO", { day: "numeric", month: "long" })} a las {fecha.toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit" })}
                  </Text>
                ) : null}
              </Hoja>
            </Aparece>

            <Aparece indice={4} style={{ marginTop: 16 }}>
              <Hoja relleno={12}>
                <OpcionHoja icono="help-circle-outline" titulo="¿Algún problema con el pedido?" detalle="Escríbenos y lo resolvemos" onPress={() => router.push("/perfil/ayuda" as any)} ultima />
              </Hoja>
            </Aparece>
          </>
        )}
      </Pantalla>
    </>
  );
}

function Fila({ texto, valor, fuerte }: { texto: string; valor: string; fuerte?: boolean }) {
  return (
    <View style={estilos.filaResumen}>
      <Text style={[estilos.filaTexto, fuerte && estilos.fuerte]}>{texto}</Text>
      <Text style={[estilos.filaValor, fuerte && estilos.fuerte]}>{valor}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  ilustracion: { width: "100%", height: 170, marginBottom: 8 },
  cabeceraEstado: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  actualiza: { fontSize: 12, color: colores.grisClaro },
  paso: { flexDirection: "row", gap: 12, minHeight: 40 },
  punto: { width: 20, height: 20, borderRadius: 10, backgroundColor: colores.linea, alignItems: "center", justifyContent: "center" },
  puntoActivo: { backgroundColor: colores.exito },
  puntoAhora: { backgroundColor: colores.carmesi, borderWidth: 4, borderColor: colores.carmesiSuave, width: 22, height: 22, borderRadius: 11 },
  raya: { width: 2, flex: 1, backgroundColor: colores.linea, marginVertical: 2 },
  pasoTexto: { fontSize: 15, color: colores.grisClaro, fontWeight: "600", paddingTop: 1 },
  pasoActivo: { color: colores.tinta, fontWeight: "800" },
  fila: { flexDirection: "row", alignItems: "center", gap: 12 },
  repartidor: { width: 52, height: 52, borderRadius: 26, backgroundColor: colores.carmesiSuave },
  nombre: { fontSize: 16, fontWeight: "800", color: colores.tinta },
  detalle: { fontSize: 13, color: colores.gris, marginTop: 2 },
  item: { flexDirection: "row", alignItems: "flex-start", gap: 8, paddingVertical: 5 },
  itemCantidad: { width: 30, fontSize: 15, fontWeight: "800", color: colores.carmesiOscuro },
  itemNombre: { flex: 1, fontSize: 15, color: colores.tinta },
  itemPrecio: { fontSize: 15, fontWeight: "700", color: colores.tinta },
  separador: { height: StyleSheet.hairlineWidth, backgroundColor: colores.linea, marginVertical: 10 },
  filaResumen: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  filaTexto: { fontSize: 15, color: colores.gris },
  filaValor: { fontSize: 15, color: colores.tinta, fontWeight: "600" },
  fuerte: { fontSize: 18, fontWeight: "800", color: colores.tinta },
  fecha: { fontSize: 12.5, color: colores.grisClaro, marginTop: 10 },
});
