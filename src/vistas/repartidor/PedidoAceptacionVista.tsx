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
              <View style={{ marginBottom: 14 }}>
                <Aviso tipo="aviso" texto="Este pedido ya no está disponible." />
              </View>
            ) : null}
            <Aparece>
              <Hoja relleno={16}>
                <Parada icono="storefront" color={colores.carmesi} titulo={p.restaurante_nombre || "Restaurante"} detalle={p.restaurante_direccion || "Recoges aquí"} etiqueta="Recoger" />
                <View style={estilos.raya} />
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
                  <View key={it.id} style={estilos.item}>
                    <Text style={estilos.cantidad}>{it.cantidad}×</Text>
                    <Text style={estilos.nombre}>{it.nombre_producto_snapshot || "Plato"}</Text>
                  </View>
                ))}
                <View style={estilos.separador} />
                <View style={estilos.item}>
                  <Ionicons name={/tarjeta/i.test(p.metodo_pago || "") ? "card-outline" : "cash-outline"} size={18} color={colores.gris} />
                  <Text style={estilos.nombre}>{/tarjeta/i.test(p.metodo_pago || "") ? "Ya pagado con tarjeta" : `Cobrar ${formatoMonto(Number(p.total_final) || 0)} en efectivo`}</Text>
                </View>
                {p.notas ? (
                  <View style={estilos.item}>
                    <Ionicons name="chatbubble-ellipses-outline" size={18} color={colores.gris} />
                    <Text style={estilos.nombre}>«{p.notas}»</Text>
                  </View>
                ) : null}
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
    <View style={estilos.parada} accessible accessibilityLabel={`${etiqueta}: ${titulo}, ${detalle}`}>
      <View style={[estilos.paradaIcono, { backgroundColor: color }]}>
        <Ionicons name={icono} size={18} color={colores.blanco} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={estilos.paradaEtiqueta}>{etiqueta}</Text>
        <Text style={estilos.paradaTitulo}>{titulo}</Text>
        <Text style={estilos.paradaDetalle}>{detalle}</Text>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  parada: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  paradaIcono: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  paradaEtiqueta: { fontSize: 12, fontWeight: "800", color: colores.grisClaro, textTransform: "uppercase", letterSpacing: 0.5 },
  paradaTitulo: { fontSize: 16, fontWeight: "800", color: colores.tinta, marginTop: 1 },
  paradaDetalle: { fontSize: 13.5, color: colores.gris, marginTop: 2 },
  raya: { width: 2, height: 22, backgroundColor: colores.linea, marginLeft: 18, marginVertical: 4 },
  item: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 4 },
  cantidad: { width: 30, fontSize: 15, fontWeight: "800", color: colores.carmesiOscuro },
  nombre: { flex: 1, fontSize: 15, color: colores.tinta },
  separador: { height: StyleSheet.hairlineWidth, backgroundColor: colores.linea, marginVertical: 10 },
});
