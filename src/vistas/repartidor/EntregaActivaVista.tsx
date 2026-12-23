import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Linking, Platform, StyleSheet, Text, View } from "react-native";

import { Aparece, Aviso, BotonDegradado, Cargando, ChipEstado, DialogoApp, EstadoVacio, Hoja, OpcionHoja, Pantalla, TituloSeccion } from "../../componentes";
import { usePedidoRepartidor } from "../../controladores/usePedidoRepartidor";
import { API_URL, avanzarPedido } from "../../servicios/BaseDeDatos";
import { authHeaders, useAuthStore } from "../../stores/useAuthStore";
import { imagenes } from "../../tema/imagenes";
import { colores, formatoMonto } from "../../tema/tokens";
import { puedeRecoger } from "../../utils/estadosPedido";

const EN_CURSO = ["confirmado", "preparando", "listo_recojo", "en_camino"];

/** Abre la app de mapas buscando una dirección. */
function abrirMapa(direccion?: string | null) {
  if (!direccion) return;
  const q = encodeURIComponent(direccion);
  Linking.openURL(Platform.OS === "ios" ? `maps:0,0?q=${q}` : `geo:0,0?q=${q}`).catch(() =>
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${q}`),
  );
}

export default function EntregaActivaVista() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const { repartidorInfo } = useAuthStore();
  const [id, setId] = useState<string | null>(params.id ?? null);
  const [buscando, setBuscando] = useState(!params.id);

  // Sin id (entrada desde el inicio): se busca la entrega en curso del repartidor.
  useEffect(() => {
    if (params.id || !repartidorInfo?.id) {
      setBuscando(false);
      return;
    }
    fetch(`${API_URL}/pedidos`, { headers: authHeaders() })
      .then((r) => (r.ok ? r.json() : []))
      .then((l) => setId(String((Array.isArray(l) ? l : []).find((p: any) => EN_CURSO.includes(p.estado))?.id ?? "") || null))
      .catch(() => setId(null))
      .finally(() => setBuscando(false));
  }, [params.id, repartidorInfo?.id]);

  const { pedido: p, estado, reintentar, recargar } = usePedidoRepartidor(buscando ? null : id);
  const [preguntar, setPreguntar] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [terminado, setTerminado] = useState(false);

  const enCamino = p?.estado === "en_camino";
  const siguiente = enCamino ? "entregado" : "en_camino";
  // En los locales con encargado se espera a que la cocina lo marque «listo para recoger».
  const esperandoCocina = !!p && !enCamino && EN_CURSO.includes(p.estado) && !puedeRecoger(p);

  // Mientras se espera a la cocina, se vuelve a consultar el pedido cada 10 segundos.
  useEffect(() => {
    if (!esperandoCocina) return;
    const t = setInterval(() => recargar(), 10000);
    return () => clearInterval(t);
  }, [esperandoCocina, recargar]);

  const avanzar = async () => {
    // `p?.id` y no `p.id`: el React Compiler toma `p.id` como dependencia y lo lee en cada render,
    // también cuando el pedido todavía es null (la pantalla se caía al abrirla).
    const pedidoId = p?.id;
    setPreguntar(false);
    if (!pedidoId) return;
    setEnviando(true);
    setError(null);
    const r = await avanzarPedido(pedidoId, siguiente, authHeaders());
    setEnviando(false);
    if (!r.success) {
      setError(r.message || "No se pudo actualizar el pedido.");
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (siguiente === "entregado") setTerminado(true);
    else recargar();
  };

  const destino = enCamino ? p?.direccion_entrega_texto : p?.restaurante_direccion;
  const efectivo = p && !/tarjeta/i.test(p.metodo_pago || "");

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Pantalla
        etiqueta={p ? `Pedido #${p.codigo_seguimiento || p.id}` : "Entrega"}
        titulo={!p ? (buscando || estado === "cargando" ? "Cargando…" : "Sin entrega") : enCamino ? "Rumbo al cliente" : "Ve a recoger"}
        subtitulo={p ? (enCamino ? p.direccion_entrega_titulo || "Entrega" : p.restaurante_nombre) : undefined}
        imagen={imagenes.cabeceraRepartidor}
        onAtras={() => router.back()}
        alto={150}
        solape={36}
        pie={
          p && EN_CURSO.includes(p.estado) ? (
            <BotonDegradado
              texto={enCamino ? "Marcar como entregado" : esperandoCocina ? "Esperando a la cocina" : "Ya recogí el pedido"}
              icono={enCamino ? "checkmark-done-outline" : esperandoCocina ? "time-outline" : "bag-check-outline"}
              onPress={() => setPreguntar(true)}
              cargando={enviando}
              deshabilitado={esperandoCocina}
            />
          ) : undefined
        }
      >
        {buscando || estado === "cargando" ? (
          <Cargando texto="Buscando tu entrega…" />
        ) : estado === "error" ? (
          <Aviso tipo="error" texto="No pudimos cargar la entrega." accion="Reintentar" onAccion={reintentar} />
        ) : estado === "noExiste" || !p ? (
          <EstadoVacio
            icono="bicycle-outline"
            imagen={imagenes.buscandoPedidos}
            titulo="No tienes una entrega en curso"
            mensaje="Acepta un pedido desde el inicio para empezar."
            accion="Ver pedidos"
            onAccion={() => router.replace("/(driver-tabs)" as any)}
          />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={16}>
                <Image source={enCamino ? imagenes.pedidoEnCamino : imagenes.pedidoConfirmado} style={estilos.ilustracion} resizeMode="contain" accessibilityElementsHidden />
                <View style={estilos.pasos}>
                  <Paso texto="Recoger" hecho={enCamino || p.estado === "entregado"} ahora={!enCamino && p.estado !== "entregado"} />
                  <View style={estilos.raya} />
                  <Paso texto="Entregar" hecho={p.estado === "entregado"} ahora={enCamino} />
                </View>
                {!enCamino && p.estado !== "entregado" ? (
                  <View style={estilos.cocina}>
                    <Text style={estilos.cocinaTexto}>
                      {p.estado === "listo_recojo"
                        ? "La cocina ya lo tiene listo."
                        : p.estado === "preparando"
                          ? "La cocina lo está preparando."
                          : "El local todavía no empezó a prepararlo."}
                      {esperandoCocina ? " Podrás salir cuando lo marquen listo para recoger." : ""}
                    </Text>
                    <ChipEstado estado={p.estado} />
                  </View>
                ) : null}
              </Hoja>
            </Aparece>

            <TituloSeccion titulo={enCamino ? "Entrega" : "Recojo"} />
            <Aparece indice={1}>
              <Hoja relleno={12}>
                <OpcionHoja
                  icono={enCamino ? "home-outline" : "storefront-outline"}
                  titulo={enCamino ? p.direccion_entrega_titulo || "Cliente" : p.restaurante_nombre || "Restaurante"}
                  detalle={destino || "Sin dirección"}
                  derecha={destino ? <Ionicons name="navigate" size={20} color={colores.carmesi} /> : undefined}
                  onPress={destino ? () => abrirMapa(destino) : undefined}
                />
                <OpcionHoja
                  icono={efectivo ? "cash-outline" : "card-outline"}
                  titulo={efectivo ? `Cobrar ${formatoMonto(Number(p.total_final) || 0)}` : "Pagado con tarjeta"}
                  detalle={efectivo ? "En efectivo al entregar" : "No cobres nada al cliente"}
                  ultima={!p.notas}
                />
                {p.notas ? <OpcionHoja icono="chatbubble-ellipses-outline" titulo={`«${p.notas}»`} detalle="Nota del cliente" ultima /> : null}
              </Hoja>
            </Aparece>

            <TituloSeccion titulo="Pedido" />
            <Aparece indice={2}>
              <Hoja relleno={16}>
                {(p.items ?? []).map((it: any) => (
                  <View key={it.id} style={estilos.item}>
                    <Text style={estilos.cantidad}>{it.cantidad}×</Text>
                    <Text style={estilos.nombre}>{it.nombre_producto_snapshot || "Plato"}</Text>
                  </View>
                ))}
                <View style={estilos.separador} />
                <View style={estilos.item}>
                  <Text style={[estilos.nombre, { color: colores.gris }]}>Tu ganancia</Text>
                  <Text style={estilos.ganancia}>{formatoMonto(Number(p.costo_envio) || 0)}</Text>
                </View>
              </Hoja>
            </Aparece>
            {error ? (
              <View style={{ marginTop: 14 }}>
                <Aviso tipo="error" texto={error} />
              </View>
            ) : null}
          </>
        )}
      </Pantalla>

      <DialogoApp
        visible={preguntar}
        icono={enCamino ? "checkmark-done-outline" : "bag-check-outline"}
        titulo={enCamino ? "¿Entregaste el pedido?" : "¿Ya tienes el pedido?"}
        mensaje={enCamino ? (efectivo ? `Confirma que cobraste ${formatoMonto(Number(p?.total_final) || 0)}.` : "El cliente recibirá el aviso de entrega.") : "Revisa que estén todos los platos antes de salir."}
        textoAceptar={enCamino ? "Sí, entregado" : "Sí, salgo"}
        textoCancelar="Todavía no"
        onCancelar={() => setPreguntar(false)}
        onAceptar={avanzar}
      />
      <DialogoApp
        visible={terminado}
        icono="trophy-outline"
        titulo="¡Entrega completada!"
        mensaje={`Ganaste ${formatoMonto(Number(p?.costo_envio) || 0)} con este pedido.`}
        textoAceptar="Volver al inicio"
        onAceptar={() => {
          setTerminado(false);
          router.replace("/(driver-tabs)" as any);
        }}
      />
    </>
  );
}

function Paso({ texto, hecho, ahora }: { texto: string; hecho?: boolean; ahora?: boolean }) {
  return (
    <View style={estilos.paso} accessible accessibilityLabel={`${texto}${hecho ? ", listo" : ahora ? ", ahora" : ""}`}>
      <View style={[estilos.punto, hecho && { backgroundColor: colores.exito }, ahora && { backgroundColor: colores.carmesi }]}>
        <Ionicons name={hecho ? "checkmark" : ahora ? "ellipse" : "ellipse-outline"} size={14} color={colores.blanco} />
      </View>
      <Text style={[estilos.pasoTexto, (hecho || ahora) && { color: colores.tinta }]}>{texto}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  cocina: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: 14, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colores.linea },
  cocinaTexto: { flex: 1, fontSize: 13, color: colores.gris },
  ilustracion: { width: "100%", height: 160 },
  pasos: { flexDirection: "row", alignItems: "center", marginTop: 12 },
  paso: { alignItems: "center", gap: 6 },
  punto: { width: 28, height: 28, borderRadius: 14, backgroundColor: colores.linea, alignItems: "center", justifyContent: "center" },
  pasoTexto: { fontSize: 13.5, fontWeight: "800", color: colores.grisClaro },
  raya: { flex: 1, height: 2, backgroundColor: colores.linea, marginHorizontal: 8, marginBottom: 22 },
  item: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 4 },
  cantidad: { width: 30, fontSize: 15, fontWeight: "800", color: colores.carmesiOscuro },
  nombre: { flex: 1, fontSize: 15, color: colores.tinta },
  ganancia: { fontSize: 17, fontWeight: "800", color: colores.exito },
  separador: { height: StyleSheet.hairlineWidth, backgroundColor: colores.linea, marginVertical: 10 },
});
