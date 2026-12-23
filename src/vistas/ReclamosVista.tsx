import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Animated, StyleSheet, Text, TextInput, View } from "react-native";

import { Aparece, Aviso, BotonDegradado, Cargando, Chips, EstadoVacio, Grilla, Hoja, HojaApp, Pantalla, TituloSeccion, useReducirMovimiento, useToast } from "../componentes";
import { API_URL } from "../servicios/BaseDeDatos";
import { authHeaders, useAuthStore } from "../stores/useAuthStore";
import { imagenes } from "../tema/imagenes";
import { colores, radios } from "../tema/tokens";
import { LARGO_MAXIMO, MOTIVOS, PASOS_RECLAMO, pasoReclamo, textoMotivo, validarReclamo, type Motivo } from "../utils/reclamos";

type Reclamo = {
  id: number;
  pedido_id: number | null;
  motivo: Motivo;
  detalle: string;
  estado: string;
  respuesta: string | null;
  fecha_creado: string;
  codigo_seguimiento?: string | null;
  restaurante_nombre?: string | null;
};

const fechaCorta = (f: string) => {
  const d = new Date(f);
  return Number.isFinite(d.getTime()) ? d.toLocaleDateString("es-BO", { day: "numeric", month: "short", year: "numeric" }) : "";
};

/** Reclamos del cliente con su seguimiento (recibido → en revisión → resuelto) y el formulario para uno nuevo. */
export default function ReclamosVista() {
  const router = useRouter();
  const { pedido } = useLocalSearchParams<{ pedido?: string }>();
  const { user } = useAuthStore();
  const toast = useToast((s) => s.mostrar);
  const [reclamos, setReclamos] = useState<Reclamo[]>([]);
  const [pedidos, setPedidos] = useState<any[]>([]);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");
  const [recargando, setRecargando] = useState(false);

  const [abierto, setAbierto] = useState(false);
  const [pedidoElegido, setPedidoElegido] = useState<string>("ninguno");
  const [motivo, setMotivo] = useState<Motivo | null>(null);
  const [detalle, setDetalle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const cargar = useCallback(async () => {
    if (!user) return;
    try {
      const [rr, rp] = await Promise.all([
        fetch(`${API_URL}/reclamos`, { headers: authHeaders() }),
        fetch(`${API_URL}/pedidos`, { headers: authHeaders() }),
      ]);
      if (!rr.ok) throw new Error(String(rr.status));
      const lista = await rr.json();
      const ped = rp.ok ? await rp.json() : [];
      setReclamos(Array.isArray(lista) ? lista : []);
      setPedidos(Array.isArray(ped) ? ped : []);
      setEstado("listo");
    } catch {
      setEstado("error");
    }
  }, [user]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  // Desde el historial («Tuve un problema») llega el pedido ya elegido y se abre el formulario.
  useEffect(() => {
    if (pedido) {
      setPedidoElegido(String(pedido));
      setAbierto(true);
    }
  }, [pedido]);

  const nuevo = () => {
    setMotivo(null);
    setDetalle("");
    setError(null);
    setAbierto(true);
  };

  const enviar = async () => {
    const e = validarReclamo(motivo, detalle);
    setError(e);
    if (e) return;
    setEnviando(true);
    try {
      const res = await fetch(`${API_URL}/reclamos`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ pedido_id: pedidoElegido === "ninguno" ? null : Number(pedidoElegido), motivo, detalle: detalle.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || "No pudimos enviar tu reclamo.");
      setAbierto(false);
      setPedidoElegido("ninguno");
      toast({ tipo: "exito", texto: `Reclamo #${data.id} enviado. Te avisamos cuando lo revisemos.` });
      await cargar();
    } catch (err: any) {
      setError(err?.message || "No pudimos enviar tu reclamo.");
    } finally {
      setEnviando(false);
    }
  };

  const opcionesPedido = [
    { id: "ninguno", texto: "Sin pedido" },
    ...pedidos.slice(0, 6).map((p) => ({ id: String(p.id), texto: `#${p.codigo_seguimiento || p.id} · ${p.restaurante_nombre || "Local"}` })),
  ];
  const abiertos = reclamos.filter((r) => r.estado !== "resuelto").length;

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Pantalla
        etiqueta="Soporte"
        titulo="Mis reclamos"
        subtitulo={abiertos ? `${abiertos} en curso` : "Te ayudamos con tus pedidos"}
        onAtras={() => router.back()}
        acciones={[{ icono: "add", etiqueta: "Nuevo reclamo", onPress: nuevo }]}
        alto={120}
        recargando={recargando}
        onRecargar={async () => {
          setRecargando(true);
          await cargar();
          setRecargando(false);
        }}
      >
        {estado === "cargando" ? (
          <Cargando texto="Cargando tus reclamos…" />
        ) : estado === "error" ? (
          <Aviso tipo="error" texto="No pudimos cargar tus reclamos." accion="Reintentar" onAccion={() => { setEstado("cargando"); cargar(); }} />
        ) : reclamos.length === 0 ? (
          <EstadoVacio
            icono="chatbubbles-outline"
            imagen={imagenes.vacioReclamos}
            titulo="Sin reclamos"
            mensaje="Si algo salió mal con un pedido, cuéntanos y lo resolvemos."
            accion="Hacer un reclamo"
            onAccion={nuevo}
          />
        ) : (
          <>
            <Aparece>
              <BotonDegradado texto="Hacer un reclamo" icono="add-circle-outline" onPress={nuevo} />
            </Aparece>
            <TituloSeccion titulo="Seguimiento" />
            {<Grilla>{reclamos.map((r, i) => (
              <Aparece key={r.id} indice={i + 1} style={{ marginBottom: 12 }}>
                <TarjetaReclamo r={r} />
              </Aparece>
            ))}</Grilla>}
          </>
        )}
      </Pantalla>

      <HojaApp
        visible={abierto}
        titulo="Nuevo reclamo"
        subtitulo="Lo revisa el equipo de soporte, normalmente el mismo día"
        onCerrar={() => setAbierto(false)}
        pie={<BotonDegradado texto="Enviar reclamo" icono="send-outline" onPress={enviar} cargando={enviando} />}
      >
        <Text style={estilos.rotulo}>Pedido</Text>
        <Chips opciones={opcionesPedido} valor={pedidoElegido} onCambio={setPedidoElegido} desplazable />
        <Text style={estilos.rotulo}>¿Qué pasó?</Text>
        <View style={estilos.envoltura}>
          <Chips opciones={MOTIVOS} valor={(motivo ?? "") as Motivo} onCambio={(m) => { setMotivo(m); setError(null); }} />
        </View>
        <Text style={estilos.rotulo}>Detalle</Text>
        <TextInput
          value={detalle}
          onChangeText={(t) => {
            setDetalle(t);
            if (error) setError(null);
          }}
          placeholder="Cuéntanos qué pasó con tu pedido"
          placeholderTextColor={colores.grisClaro}
          accessibilityLabel="Detalle del reclamo"
          multiline
          maxLength={LARGO_MAXIMO}
          style={estilos.area}
        />
        <Text style={estilos.contador}>
          {detalle.trim().length}/{LARGO_MAXIMO}
        </Text>
        {error ? (
          <View style={{ marginTop: 8 }}>
            <Aviso tipo="error" texto={error} />
          </View>
        ) : null}
      </HojaApp>
    </>
  );
}

function TarjetaReclamo({ r }: { r: Reclamo }) {
  const paso = pasoReclamo(r.estado);
  const resuelto = paso === 2;
  return (
    <Hoja relleno={16}>
      <View style={estilos.cabecera}>
        <View style={[estilos.icono, resuelto && { backgroundColor: "#D1FAE5" }]}>
          <Ionicons name={resuelto ? "checkmark-done" : "chatbubbles-outline"} size={20} color={resuelto ? "#047857" : colores.carmesi} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={estilos.titulo}>
            {textoMotivo(r.motivo)} · #{r.id}
          </Text>
          <Text style={estilos.sub} numberOfLines={1}>
            {r.codigo_seguimiento ? `Pedido #${r.codigo_seguimiento} · ${r.restaurante_nombre || ""}` : "Sin pedido"} · {fechaCorta(r.fecha_creado)}
          </Text>
        </View>
      </View>
      <Text style={estilos.detalle}>{r.detalle}</Text>
      <LineaPasos paso={paso} />
      {r.respuesta ? (
        <View style={estilos.respuesta}>
          <Ionicons name="chatbox-ellipses-outline" size={18} color={colores.carmesiOscuro} />
          <View style={{ flex: 1 }}>
            <Text style={estilos.respuestaTitulo}>Respuesta de soporte</Text>
            <Text style={estilos.respuestaTexto}>{r.respuesta}</Text>
          </View>
        </View>
      ) : null}
    </Hoja>
  );
}

/** Tres pasos con una barra que se llena hasta el paso actual. */
function LineaPasos({ paso }: { paso: number }) {
  const reducir = useReducirMovimiento();
  const anim = useRef(new Animated.Value(reducir ? paso / 2 : 0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: paso / 2, duration: reducir ? 0 : 700, delay: reducir ? 0 : 250, useNativeDriver: false }).start();
  }, [anim, paso, reducir]);
  const width = anim.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });

  return (
    <View style={estilos.pasos} accessibilityLabel={`Estado: ${PASOS_RECLAMO[paso].texto}`}>
      <View style={estilos.riel}>
        <Animated.View style={[estilos.relleno, { width }]} />
      </View>
      <View style={estilos.puntos}>
        {PASOS_RECLAMO.map((p, i) => {
          const hecho = i <= paso;
          return (
            <View key={p.id} style={[estilos.paso, i === 0 ? { alignItems: "flex-start" } : i === 2 ? { alignItems: "flex-end" } : null]}>
              <View style={[estilos.punto, hecho && estilos.puntoHecho]}>{hecho ? <Ionicons name="checkmark" size={12} color={colores.blanco} /> : null}</View>
              <Text style={[estilos.pasoTexto, hecho && { color: colores.tinta, fontWeight: "800" }]}>{p.texto}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  rotulo: { fontSize: 14, fontWeight: "800", color: colores.tinta, marginTop: 14, marginBottom: 8 },
  envoltura: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  area: {
    minHeight: 110,
    borderRadius: radios.campo,
    backgroundColor: colores.campo,
    padding: 14,
    fontSize: 15,
    color: colores.tinta,
    textAlignVertical: "top",
  },
  contador: { alignSelf: "flex-end", fontSize: 12, color: colores.grisClaro, marginTop: 4 },
  cabecera: { flexDirection: "row", alignItems: "center", gap: 12 },
  icono: { width: 42, height: 42, borderRadius: 14, backgroundColor: colores.carmesiSuave, alignItems: "center", justifyContent: "center" },
  titulo: { fontSize: 16, fontWeight: "800", color: colores.tinta },
  sub: { fontSize: 13, color: colores.gris, marginTop: 2 },
  detalle: { fontSize: 14, color: colores.tinta, lineHeight: 20, marginTop: 12 },
  pasos: { marginTop: 16 },
  riel: { position: "absolute", left: 9, right: 9, top: 8, height: 4, borderRadius: 2, backgroundColor: colores.linea, overflow: "hidden" },
  relleno: { height: 4, backgroundColor: colores.carmesi },
  puntos: { flexDirection: "row", justifyContent: "space-between" },
  paso: { flex: 1, alignItems: "center", gap: 6 },
  punto: { width: 20, height: 20, borderRadius: 10, backgroundColor: colores.blanco, borderWidth: 2, borderColor: colores.linea, alignItems: "center", justifyContent: "center" },
  puntoHecho: { backgroundColor: colores.carmesi, borderColor: colores.carmesi },
  pasoTexto: { fontSize: 12, color: colores.grisClaro },
  respuesta: { flexDirection: "row", gap: 10, marginTop: 16, padding: 12, borderRadius: 16, backgroundColor: colores.carmesiSuave },
  respuestaTitulo: { fontSize: 13, fontWeight: "800", color: colores.carmesiOscuro },
  respuestaTexto: { fontSize: 14, color: colores.tinta, lineHeight: 19, marginTop: 2 },
});
