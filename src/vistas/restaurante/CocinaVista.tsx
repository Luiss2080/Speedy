import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { Aparece, Aviso, BotonDegradado, Cargando, ChipEstado, DialogoApp, EstadoVacio, Grilla, Hoja, IconoMarca, Interruptor, Pantalla, TituloSeccion } from "../../componentes";
import { panelAvanzar, panelEstadoLocal, panelPedidos, panelResumen, type EstadoCocina, type PedidoCocina } from "../../servicios/BaseDeDatos";
import { authHeaders, useAuthStore } from "../../stores/useAuthStore";
import { fuenteImagen, imagenes } from "../../tema/imagenes";
import { colores, formatoMonto } from "../../tema/tokens";
import { textoExtras } from "../../utils/extras";
import { useColores } from "../../tema/useColores";

type Filtro = "nuevos" | "cocina" | "listos" | "historial";

const FILTROS: { id: Filtro; texto: string }[] = [
  { id: "nuevos", texto: "Nuevos" },
  { id: "cocina", texto: "En cocina" },
  { id: "listos", texto: "Listos" },
  { id: "historial", texto: "Historial" },
];

/** A qué pestaña del panel va cada estado del pedido. */
export function grupoDe(estado: string): Filtro {
  if (estado === "pendiente" || estado === "confirmado") return "nuevos";
  if (estado === "preparando") return "cocina";
  if (estado === "listo_recojo") return "listos";
  return "historial";
}

const VACIOS: Record<Filtro, { titulo: string; mensaje: string; icono: "receipt-outline" | "flame-outline" | "bag-check-outline" | "time-outline" }> = {
  nuevos: { titulo: "Sin pedidos nuevos", mensaje: "Cuando un cliente pida en tu local aparecerá aquí.", icono: "receipt-outline" },
  cocina: { titulo: "Nada en la cocina", mensaje: "Acepta un pedido nuevo para empezar a prepararlo.", icono: "flame-outline" },
  listos: { titulo: "Ningún pedido esperando", mensaje: "Los pedidos listos esperan aquí al repartidor o al cliente.", icono: "bag-check-outline" },
  historial: { titulo: "Todavía no hay historial", mensaje: "Aquí verás los pedidos entregados y cancelados.", icono: "time-outline" },
};

const hora = (f: string) => {
  const d = new Date(f);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit" });
};

/** Panel del restaurante: los pedidos del local por etapa y el botón para avanzar cada uno. */
export default function CocinaVista() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [pedidos, setPedidos] = useState<PedidoCocina[]>([]);
  const [local, setLocal] = useState<{ nombre: string; estado: string; imagen_portada?: string } | null>(null);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");
  const [mensajeError, setMensajeError] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("nuevos");
  const [recargando, setRecargando] = useState(false);
  const [ocupado, setOcupado] = useState<number | null>(null);
  const [rechazar, setRechazar] = useState<PedidoCocina | null>(null);
  const [aviso, setAviso] = useState<{ tipo: "exito" | "error"; texto: string } | null>(null);
  const primeraCarga = useRef(true);

  const cargar = useCallback(async (silencioso = false) => {
    if (!silencioso) setEstado("cargando");
    const [r, p] = await Promise.all([panelResumen(authHeaders()), panelPedidos(authHeaders())]);
    if (!r.ok || !p.ok) {
      setMensajeError((!r.ok && r.message) || (!p.ok && p.message) || "");
      setEstado("error");
      return;
    }
    setLocal(r.datos.restaurante);
    setPedidos(p.datos);
    setEstado("listo");
  }, []);

  // Carga al entrar y actualiza cada 15 s mientras la pestaña está a la vista.
  useFocusEffect(
    useCallback(() => {
      cargar(!primeraCarga.current);
      primeraCarga.current = false;
      const t = setInterval(() => cargar(true), 15000);
      return () => clearInterval(t);
    }, [cargar]),
  );

  const recargar = async () => {
    setRecargando(true);
    await cargar(true);
    setRecargando(false);
  };

  const porGrupo = useMemo(() => {
    const g: Record<Filtro, PedidoCocina[]> = { nuevos: [], cocina: [], listos: [], historial: [] };
    for (const p of pedidos) g[grupoDe(p.estado)].push(p);
    // La cocina atiende primero el más antiguo; el historial va del más nuevo al más viejo.
    g.nuevos.reverse();
    g.cocina.reverse();
    g.listos.reverse();
    return g;
  }, [pedidos]);

  const ventasHoy = useMemo(() => {
    const hoy = new Date().toDateString();
    return pedidos
      .filter((p) => p.estado !== "cancelado" && new Date(p.fecha_creacion).toDateString() === hoy)
      .reduce((s, p) => s + (Number(p.total_final) || 0), 0);
  }, [pedidos]);

  const avanzar = async (p: PedidoCocina, nuevo: EstadoCocina) => {
    setOcupado(p.id);
    setAviso(null);
    const r = await panelAvanzar(p.id, nuevo, authHeaders());
    setOcupado(null);
    if (!r.ok) {
      setAviso({ tipo: "error", texto: r.message });
      return;
    }
    const textos: Record<EstadoCocina, string> = {
      preparando: `Pedido #${p.id} en la cocina.`,
      listo_recojo: `Pedido #${p.id} listo para recoger.`,
      entregado: `Pedido #${p.id} entregado al cliente.`,
      cancelado: `Pedido #${p.id} rechazado.`,
    };
    setAviso({ tipo: "exito", texto: textos[nuevo] });
    await cargar(true);
  };

  const cambiarLocal = async (abierto: boolean) => {
    const anterior = local;
    if (local) setLocal({ ...local, estado: abierto ? "abierto" : "cerrado" });
    const r = await panelEstadoLocal(abierto ? "abierto" : "cerrado", authHeaders());
    if (!r.ok) {
      setLocal(anterior);
      setAviso({ tipo: "error", texto: r.message });
    }
  };

  const abierto = local?.estado === "abierto";
  const lista = porGrupo[filtro];

  return (
    <Pantalla
      etiqueta="Panel del restaurante"
      titulo={local?.nombre || "Mi restaurante"}
      subtitulo={user?.nombre ? `Encargado: ${user.nombre}` : undefined}
      avatar={{ inicial: local?.nombre || user?.nombre }}
      acciones={[
        { icono: "stats-chart-outline", etiqueta: "Ventas del local", onPress: () => router.push("/panel/ventas" as any) },
        { icono: "refresh", etiqueta: "Actualizar pedidos", onPress: recargar },
      ]}
      imagen={local?.imagen_portada ? fuenteImagen(local.imagen_portada, "portada", local.nombre) : imagenes.cabeceraInicio}
      alto={160}
      solape={44}
      recargando={recargando}
      onRecargar={recargar}
    >
      <Aparece>
        <Hoja esquina relleno={18}>
          <View className="flex-row items-center gap-[12px]">
            <IconoMarca icono={abierto ? "storefront" : "moon-outline"} tam={52} oscuro={!abierto} />
            <View className="flex-1">
              <Text className="text-18 font-extrabold text-tinta">{abierto ? "Local abierto" : "Local cerrado"}</Text>
              <Text className="text-13.5 text-gris mt-[2px]">
                {abierto ? "Los clientes pueden hacer pedidos." : "No recibes pedidos nuevos."}
              </Text>
            </View>
            <Interruptor
              value={abierto}
              onValueChange={cambiarLocal}
              disabled={!local}
              accessibilityLabel="Local abierto"
            />
          </View>
          <View className="flex-row gap-[8px] mt-[16px]">
            <Dato icono="receipt-outline" valor={String(porGrupo.nuevos.length)} texto="Nuevos" />
            <Dato icono="flame-outline" valor={String(porGrupo.cocina.length)} texto="En cocina" />
            <Dato icono="cash-outline" valor={formatoMonto(ventasHoy)} texto="Ventas hoy" />
          </View>
        </Hoja>
      </Aparece>

      <TituloSeccion titulo="Pedidos" />
      {/* Segmentos de igual ancho: los cuatro caben en una fila (con chips sueltos el último bajaba de línea). */}
      <View className="flex-row gap-[6px] mb-[14px] bg-superficie rounded-pildora p-[4px]" accessibilityRole="tablist">
        {FILTROS.map((f) => {
          const activo = f.id === filtro;
          const n = porGrupo[f.id].length;
          return (
            <Pressable
              key={f.id}
              onPress={() => {
                setFiltro(f.id);
                setAviso(null);
              }}
              className={`flex-1 h-[38px] rounded-pildora flex-row items-center justify-center gap-[5px] ${activo ? 'bg-carmesi' : ''}`}
              accessibilityRole="tab"
              accessibilityState={{ selected: activo }}
              accessibilityLabel={`${f.texto}: ${n}`}
            >
              <Text className="text-13 font-extrabold text-tinta" style={activo && { color: colores.blanco }} numberOfLines={1}>
                {f.texto}
              </Text>
              {f.id !== "historial" && n > 0 ? (
                <View className="min-w-[18px] h-[18px] rounded-[9px] bg-carmesi items-center justify-center px-[4px]" style={activo && { backgroundColor: colores.blanco }}>
                  <Text className="text-11 font-extrabold text-white" style={activo && { color: colores.carmesi }}>{n}</Text>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {aviso ? (
        <View className="mb-[12px]">
          <Aviso tipo={aviso.tipo} texto={aviso.texto} />
        </View>
      ) : null}

      {estado === "cargando" ? (
        <Cargando texto="Cargando pedidos…" />
      ) : estado === "error" ? (
        <Aviso tipo="error" texto={mensajeError || "No pudimos cargar los pedidos."} accion="Reintentar" onAccion={() => cargar()} />
      ) : lista.length === 0 ? (
        <EstadoVacio icono={VACIOS[filtro].icono} imagen={imagenes.vacioPedidos} titulo={VACIOS[filtro].titulo} mensaje={VACIOS[filtro].mensaje} />
      ) : (
        <Grilla>{lista.map((p, i) => (
          <Aparece key={p.id} indice={i} className="mb-[12px]">
            <TarjetaPedido p={p} ocupado={ocupado === p.id} onAvanzar={(e) => avanzar(p, e)} onRechazar={() => setRechazar(p)} />
          </Aparece>
        ))}</Grilla>
      )}

      <DialogoApp
        visible={!!rechazar}
        icono="close-circle-outline"
        titulo={`¿Rechazar el pedido #${rechazar?.id ?? ""}?`}
        mensaje="El cliente verá el pedido como cancelado. Hazlo solo si no puedes prepararlo."
        textoAceptar="Rechazar"
        textoCancelar="Volver"
        onCancelar={() => setRechazar(null)}
        onAceptar={() => {
          const p = rechazar;
          setRechazar(null);
          if (p) avanzar(p, "cancelado");
        }}
      />
    </Pantalla>
  );
}

function TarjetaPedido({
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

function Dato({ icono, valor, texto }: { icono: keyof typeof Ionicons.glyphMap; valor: string; texto: string }) {
  return (
    <View className="flex-1 bg-fondo rounded-boton px-[10px] py-[10px] gap-[2px]">
      <Ionicons name={icono} size={18} color={colores.carmesi} />
      <Text className="text-16 font-extrabold text-tinta" numberOfLines={1} adjustsFontSizeToFit>
        {valor}
      </Text>
      <Text className="text-12 text-gris">{texto}</Text>
    </View>
  );
}
