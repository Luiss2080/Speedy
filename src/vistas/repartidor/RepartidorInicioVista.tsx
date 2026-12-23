import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { AccesoRapido, Aparece, Aviso, BotonDegradado, Cargando, ChipEstado, EstadoVacio, Grilla, Hoja, IconoMarca, Interruptor, Pantalla, TituloSeccion } from "../../componentes";
import { API_URL } from "../../servicios/BaseDeDatos";
import { authHeaders, useAuthStore } from "../../stores/useAuthStore";
import { colores, formatoMonto, radios } from "../../tema/tokens";
import { saludoPorHora } from "../../utils/saludo";
import { imagenes } from "../../tema/imagenes";

export default function RepartidorInicioVista() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [conectado, setConectado] = useState(true);
  const [pedidos, setPedidos] = useState<any[]>([]);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");
  const [recargando, setRecargando] = useState(false);

  const cargar = useCallback(async (silencioso = false) => {
    if (!silencioso) setEstado("cargando");
    try {
      // Pedidos de delivery pendientes que todavía no tomó ningún repartidor.
      const res = await fetch(`${API_URL}/pedidos?disponibles=1`, { headers: authHeaders() });
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      setPedidos(Array.isArray(data) ? data : []);
      setEstado("listo");
    } catch {
      setEstado("error");
    }
  }, []);

  useEffect(() => {
    if (user) cargar();
  }, [user, cargar]);

  const recargar = async () => {
    setRecargando(true);
    await cargar(true);
    setRecargando(false);
  };

  const nombre = (user?.nombre || "").split(" ")[0] || "repartidor";
  const totalDisponible = pedidos.reduce((s, p) => s + (parseFloat(p.total_final) || 0), 0);

  return (
    <Pantalla
      etiqueta={saludoPorHora()}
      titulo={nombre}
      subtitulo={conectado ? "Estás conectado y recibiendo pedidos" : "Estás desconectado"}
      avatar={{ inicial: nombre, uri: user?.avatar }}
      acciones={[{ icono: "refresh", etiqueta: "Actualizar pedidos", onPress: recargar }]}
      imagen={imagenes.cabeceraRepartidor}
      alto={160}
      solape={44}
      recargando={recargando}
      onRecargar={recargar}
    >
      <Aparece>
        <Hoja esquina relleno={18}>
          <View style={estilos.filaEstado}>
            <IconoMarca icono={conectado ? "bicycle" : "moon-outline"} tam={52} oscuro={!conectado} />
            <View style={{ flex: 1 }}>
              <Text style={estilos.estadoTitulo}>{conectado ? "Disponible" : "Fuera de turno"}</Text>
              <Text style={estilos.estadoDetalle}>
                {conectado ? "Te avisaremos cuando haya pedidos cerca." : "Conéctate para ver pedidos nuevos."}
              </Text>
            </View>
            <Interruptor
              value={conectado}
              onValueChange={setConectado}
              accessibilityLabel="Recibir pedidos"
            />
          </View>
          <View style={estilos.datos}>
            <Dato icono="cube-outline" valor={String(pedidos.length)} texto="Pedidos disponibles" />
            <Dato icono="cash-outline" valor={formatoMonto(totalDisponible)} texto="En pedidos abiertos" />
          </View>
        </Hoja>
      </Aparece>

      <TituloSeccion titulo="Accesos rápidos" />
      <Aparece indice={1} style={estilos.accesos}>
        <View style={{ flex: 1 }}>
          <AccesoRapido icono="navigate-outline" titulo="Entrega" detalle="Pedido en curso" onPress={() => router.push("/repartidor/entrega" as any)} />
        </View>
        <View style={{ flex: 1 }}>
          <AccesoRapido icono="wallet-outline" titulo="Ganancias" detalle="Tu semana" onPress={() => router.push("/(driver-tabs)/ganancias" as any)} />
        </View>
        <View style={{ flex: 1 }}>
          <AccesoRapido icono="person-outline" titulo="Perfil" detalle="Tus datos" onPress={() => router.push("/(driver-tabs)/perfil" as any)} />
        </View>
      </Aparece>

      <TituloSeccion titulo="Pedidos disponibles" />
      {!conectado ? (
        <EstadoVacio icono="moon-outline" titulo="Estás fuera de turno" mensaje="Activa «Disponible» para ver y aceptar pedidos." />
      ) : estado === "cargando" ? (
        <Cargando texto="Buscando pedidos…" />
      ) : estado === "error" ? (
        <Aviso tipo="error" texto="No pudimos cargar los pedidos." accion="Reintentar" onAccion={() => cargar()} />
      ) : pedidos.length === 0 ? (
        <EstadoVacio icono="cafe-outline" imagen={imagenes.buscandoPedidos} titulo="Buscando pedidos cerca de ti" mensaje="Tira hacia abajo para actualizar." />
      ) : (
        <Grilla>{pedidos.map((p, i) => (
          <Aparece key={p.id} indice={i} style={{ marginBottom: 12 }}>
            <Hoja relleno={16}>
              <View style={estilos.filaPedido}>
                <View style={{ flex: 1 }}>
                  <Text style={estilos.pedidoTitulo}>Pedido #{p.id}</Text>
                  <Text style={estilos.pedidoDetalle} numberOfLines={1}>
                    {p.restaurante_nombre || "Restaurante"}
                  </Text>
                </View>
                <Text style={estilos.pedidoMonto}>{formatoMonto(parseFloat(p.total_final) || 0)}</Text>
              </View>
              {/* Cómo va la cocina: así el repartidor sabe si el pedido ya está listo para recoger. */}
              <View style={estilos.filaChip}>
                <ChipEstado estado={p.estado} />
              </View>
              <View style={{ marginTop: 14 }}>
                <BotonDegradado
                  texto="Ver y aceptar"
                  icono="checkmark-circle-outline"
                  onPress={() => router.push({ pathname: "/repartidor/pedido", params: { id: String(p.id) } } as any)}
                />
              </View>
            </Hoja>
          </Aparece>
        ))}</Grilla>
      )}
    </Pantalla>
  );
}

function Dato({ icono, valor, texto }: { icono: keyof typeof Ionicons.glyphMap; valor: string; texto: string }) {
  return (
    <View style={estilos.dato}>
      <Ionicons name={icono} size={22} color={colores.carmesi} />
      <View>
        <Text style={estilos.datoValor}>{valor}</Text>
        <Text style={estilos.datoTexto}>{texto}</Text>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  filaEstado: { flexDirection: "row", alignItems: "center", gap: 12 },
  estadoTitulo: { fontSize: 18, fontWeight: "800", color: colores.tinta },
  estadoDetalle: { fontSize: 13.5, color: colores.gris, marginTop: 2 },
  datos: { flexDirection: "row", gap: 10, marginTop: 16 },
  dato: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#EDF1F4",
    borderRadius: radios.tarjeta,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  datoValor: { fontSize: 17, fontWeight: "800", color: colores.tinta },
  datoTexto: { fontSize: 12, color: colores.gris },
  accesos: { flexDirection: "row", gap: 10 },
  filaPedido: { flexDirection: "row", alignItems: "center" },
  pedidoTitulo: { fontSize: 16.5, fontWeight: "800", color: colores.tinta },
  pedidoDetalle: { fontSize: 13.5, color: colores.gris, marginTop: 2 },
  filaChip: { flexDirection: "row", marginTop: 8 },
  pedidoMonto: { fontSize: 18, fontWeight: "800", color: colores.carmesiOscuro },
});
