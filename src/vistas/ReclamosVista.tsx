import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Animated, Text, TextInput, View } from "react-native";

import { Aparece, Aviso, BotonDegradado, Cargando, Chips, EstadoVacio, Grilla, Hoja, HojaApp, Pantalla, TituloSeccion, useReducirMovimiento, useToast } from "../componentes";
import { API_URL } from "../servicios/BaseDeDatos";
import { authHeaders, useAuthStore } from "../stores/useAuthStore";
import { imagenes } from "../tema/imagenes";
import { LARGO_MAXIMO, MOTIVOS, PASOS_RECLAMO, pasoReclamo, textoMotivo, validarReclamo, type Motivo } from "../utils/reclamos";
import { useColores } from "../tema/useColores";
import type { PedidoApi } from "../modelos/tipos";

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
  const colores = useColores();
  const router = useRouter();
  const { pedido } = useLocalSearchParams<{ pedido?: string }>();
  const { user } = useAuthStore();
  const toast = useToast((s) => s.mostrar);
  const [reclamos, setReclamos] = useState<Reclamo[]>([]);
  const [pedidos, setPedidos] = useState<PedidoApi[]>([]);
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
    } catch (err) {
      setError(err instanceof Error ? err.message : "No pudimos enviar tu reclamo.");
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
        subtitulo={abiertos ? `${abiertos} en curso · respuesta en menos de 24 h` : "Respuesta en menos de 24 h"}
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
              <Aparece key={r.id} indice={i + 1} className="mb-[12px]">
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
        <Text className="text-14 font-extrabold text-tinta mt-[14px] mb-[8px]">Pedido</Text>
        <Chips opciones={opcionesPedido} valor={pedidoElegido} onCambio={setPedidoElegido} desplazable />
        <Text className="text-14 font-extrabold text-tinta mt-[14px] mb-[8px]">¿Qué pasó?</Text>
        <View className="flex-row flex-wrap gap-[8px]">
          <Chips opciones={MOTIVOS} valor={(motivo ?? "") as Motivo} onCambio={(m) => { setMotivo(m); setError(null); }} />
        </View>
        <Text className="text-14 font-extrabold text-tinta mt-[14px] mb-[8px]">Detalle</Text>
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
          className="min-h-[110px] rounded-campo bg-campo p-[14px] text-15 text-tinta align-top"
        />
        <Text className="self-end text-12 text-gris-claro mt-[4px]">
          {detalle.trim().length}/{LARGO_MAXIMO}
        </Text>
        {error ? (
          <View className="mt-[8px]">
            <Aviso tipo="error" texto={error} />
          </View>
        ) : null}
      </HojaApp>
    </>
  );
}

function TarjetaReclamo({ r }: { r: Reclamo }) {
  const colores = useColores();
  const paso = pasoReclamo(r.estado);
  const resuelto = paso === 2;
  return (
    <Hoja relleno={16}>
      <View className="flex-row items-center gap-[12px]">
        <View className="w-[42px] h-[42px] rounded-[14px] bg-carmesi-suave items-center justify-center" style={resuelto && { backgroundColor: "#D1FAE5" }}>
          <Ionicons name={resuelto ? "checkmark-done" : "chatbubbles-outline"} size={20} color={resuelto ? "#047857" : colores.carmesi} />
        </View>
        <View className="flex-1">
          <Text className="text-16 font-extrabold text-tinta">
            {textoMotivo(r.motivo)} · #{r.id}
          </Text>
          <Text className="text-13 text-gris mt-[2px]" numberOfLines={1}>
            {r.codigo_seguimiento ? `Pedido #${r.codigo_seguimiento} · ${r.restaurante_nombre || ""}` : "Sin pedido"} · {fechaCorta(r.fecha_creado)}
          </Text>
        </View>
      </View>
      <Text className="text-14 text-tinta leading-20 mt-[12px]">{r.detalle}</Text>
      <LineaPasos paso={paso} />
      {r.respuesta ? (
        <View className="flex-row gap-[10px] mt-[16px] p-[12px] rounded-campo bg-carmesi-suave">
          <Ionicons name="chatbox-ellipses-outline" size={18} color={colores.carmesiOscuro} />
          <View className="flex-1">
            <Text className="text-13 font-extrabold text-carmesi-oscuro">Respuesta de soporte</Text>
            <Text className="text-14 text-tinta leading-19 mt-[2px]">{r.respuesta}</Text>
          </View>
        </View>
      ) : null}
    </Hoja>
  );
}

/** Tres pasos con una barra que se llena hasta el paso actual. */
function LineaPasos({ paso }: { paso: number }) {
  const colores = useColores();
  const reducir = useReducirMovimiento();
  const anim = useRef(new Animated.Value(reducir ? paso / 2 : 0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: paso / 2, duration: reducir ? 0 : 700, delay: reducir ? 0 : 250, useNativeDriver: false }).start();
  }, [anim, paso, reducir]);
  const width = anim.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });

  return (
    <View className="mt-[16px]" accessibilityLabel={`Estado: ${PASOS_RECLAMO[paso].texto}`}>
      <View className="absolute left-[9px] right-[9px] top-[8px] h-[4px] rounded-[2px] bg-linea overflow-hidden">
        <Animated.View className="h-[4px] bg-carmesi" style={{ width }} />
      </View>
      <View className="flex-row justify-between">
        {PASOS_RECLAMO.map((p, i) => {
          const hecho = i <= paso;
          return (
            <View key={p.id} className="flex-1 items-center gap-[6px]" style={i === 0 ? { alignItems: "flex-start" } : i === 2 ? { alignItems: "flex-end" } : null}>
              <View className={`w-[20px] h-[20px] rounded-[10px] border-[2px] items-center justify-center ${hecho ? 'bg-carmesi border-carmesi' : 'bg-superficie border-linea'}`}>{hecho ? <Ionicons name="checkmark" size={12} color={colores.blanco} /> : null}</View>
              <Text className="text-12 text-gris-claro" style={hecho && { color: colores.tinta, fontWeight: "800" }}>{p.texto}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}
