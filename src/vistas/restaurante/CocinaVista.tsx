import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Aparece, Aviso, BotonDegradado, Cargando, ChipEstado, DialogoApp, EstadoVacio, Grilla, Hoja, IconoMarca, Interruptor, Pantalla, TituloSeccion } from "../../componentes";
import {
  panelAvanzar,
  panelEstadoLocal,
  panelPedidos,
  panelResumen,
  type EstadoCocina,
  type PedidoCocina,
} from "../../servicios/BaseDeDatos";
import { authHeaders, useAuthStore } from "../../stores/useAuthStore";
import { fuenteImagen, imagenes } from "../../tema/imagenes";
import { colores, formatoMonto, radios } from "../../tema/tokens";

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
          <View style={estilos.filaEstado}>
            <IconoMarca icono={abierto ? "storefront" : "moon-outline"} tam={52} oscuro={!abierto} />
            <View style={{ flex: 1 }}>
              <Text style={estilos.estadoTitulo}>{abierto ? "Local abierto" : "Local cerrado"}</Text>
              <Text style={estilos.estadoDetalle}>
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
          <View style={estilos.datos}>
            <Dato icono="receipt-outline" valor={String(porGrupo.nuevos.length)} texto="Nuevos" />
            <Dato icono="flame-outline" valor={String(porGrupo.cocina.length)} texto="En cocina" />
            <Dato icono="cash-outline" valor={formatoMonto(ventasHoy)} texto="Ventas hoy" />
          </View>
        </Hoja>
      </Aparece>

      <TituloSeccion titulo="Pedidos" />
      {/* Segmentos de igual ancho: los cuatro caben en una fila (con chips sueltos el último bajaba de línea). */}
      <View style={estilos.segmentos} accessibilityRole="tablist">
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
              style={[estilos.segmento, activo && estilos.segmentoActivo]}
              accessibilityRole="tab"
              accessibilityState={{ selected: activo }}
              accessibilityLabel={`${f.texto}: ${n}`}
            >
              <Text style={[estilos.segmentoTexto, activo && { color: colores.blanco }]} numberOfLines={1}>
                {f.texto}
              </Text>
              {f.id !== "historial" && n > 0 ? (
                <View style={[estilos.burbuja, activo && { backgroundColor: colores.blanco }]}>
                  <Text style={[estilos.burbujaTexto, activo && { color: colores.carmesi }]}>{n}</Text>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {aviso ? (
        <View style={{ marginBottom: 12 }}>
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
          <Aparece key={p.id} indice={i} style={{ marginBottom: 12 }}>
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
  const retiro = p.tipo_servicio === "retiro";
  return (
    <Hoja relleno={16}>
      <View style={estilos.cabeza}>
        <View style={{ flex: 1 }}>
          <Text style={estilos.numero}>Pedido #{p.id}</Text>
          <Text style={estilos.detalle} numberOfLines={1}>
            {p.cliente_nombre} · {hora(p.fecha_creacion)}
          </Text>
        </View>
        <ChipEstado estado={p.estado} />
      </View>

      <View style={estilos.items}>
        {(p.items || []).map((it, i) => (
          <View key={i} style={estilos.item}>
            <View style={estilos.cantidad}>
              <Text style={estilos.cantidadTexto}>{it.cantidad}×</Text>
            </View>
            <Text style={estilos.itemNombre} numberOfLines={1}>
              {it.nombre}
            </Text>
          </View>
        ))}
      </View>

      {p.notas ? (
        <View style={estilos.nota}>
          <Ionicons name="chatbubble-ellipses-outline" size={15} color={colores.carmesiOscuro} />
          <Text style={estilos.notaTexto}>{p.notas}</Text>
        </View>
      ) : null}

      <View style={estilos.pie}>
        <View style={estilos.servicio}>
          <Ionicons name={retiro ? "storefront-outline" : "bicycle-outline"} size={15} color={colores.gris} />
          <Text style={estilos.servicioTexto}>
            {retiro ? "Retira en el local" : p.repartidor_nombre ? `Repartidor: ${p.repartidor_nombre}` : "A domicilio · sin repartidor"}
          </Text>
        </View>
        <Text style={estilos.monto}>{formatoMonto(Number(p.total_final) || 0)}</Text>
      </View>

      {grupoDe(p.estado) === "nuevos" ? (
        <View style={estilos.botones}>
          <View style={{ flex: 1 }}>
            <BotonDegradado texto="Rechazar" secundario onPress={onRechazar} deshabilitado={ocupado} />
          </View>
          <View style={{ flex: 1.4 }}>
            <BotonDegradado texto="Preparar" icono="flame-outline" onPress={() => onAvanzar("preparando")} cargando={ocupado} />
          </View>
        </View>
      ) : p.estado === "preparando" ? (
        <View style={estilos.botones}>
          <View style={{ flex: 1 }}>
            <BotonDegradado texto="Marcar como listo" icono="bag-check-outline" onPress={() => onAvanzar("listo_recojo")} cargando={ocupado} />
          </View>
        </View>
      ) : p.estado === "listo_recojo" && retiro ? (
        <View style={estilos.botones}>
          <View style={{ flex: 1 }}>
            <BotonDegradado texto="Entregado al cliente" icono="checkmark-done-outline" onPress={() => onAvanzar("entregado")} cargando={ocupado} />
          </View>
        </View>
      ) : p.estado === "listo_recojo" ? (
        <Text style={estilos.espera}>Esperando que el repartidor lo recoja.</Text>
      ) : null}
    </Hoja>
  );
}

function Dato({ icono, valor, texto }: { icono: keyof typeof Ionicons.glyphMap; valor: string; texto: string }) {
  return (
    <View style={estilos.dato}>
      <Ionicons name={icono} size={18} color={colores.carmesi} />
      <Text style={estilos.datoValor} numberOfLines={1} adjustsFontSizeToFit>
        {valor}
      </Text>
      <Text style={estilos.datoTexto}>{texto}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  filaEstado: { flexDirection: "row", alignItems: "center", gap: 12 },
  estadoTitulo: { fontSize: 18, fontWeight: "800", color: colores.tinta },
  estadoDetalle: { fontSize: 13.5, color: colores.gris, marginTop: 2 },
  datos: { flexDirection: "row", gap: 8, marginTop: 16 },
  dato: { flex: 1, backgroundColor: colores.fondo, borderRadius: 18, paddingHorizontal: 10, paddingVertical: 10, gap: 2 },
  datoValor: { fontSize: 16, fontWeight: "800", color: colores.tinta },
  datoTexto: { fontSize: 12, color: colores.gris },
  segmentos: { flexDirection: "row", gap: 6, marginBottom: 14, backgroundColor: colores.blanco, borderRadius: radios.pildora, padding: 4 },
  segmento: { flex: 1, height: 38, borderRadius: radios.pildora, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5 },
  segmentoActivo: { backgroundColor: colores.carmesi },
  segmentoTexto: { fontSize: 13, fontWeight: "800", color: colores.tinta },
  burbuja: { minWidth: 18, height: 18, borderRadius: 9, backgroundColor: colores.carmesi, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
  burbujaTexto: { fontSize: 11, fontWeight: "800", color: colores.blanco },
  cabeza: { flexDirection: "row", alignItems: "center", gap: 10 },
  numero: { fontSize: 16.5, fontWeight: "800", color: colores.tinta },
  detalle: { fontSize: 13, color: colores.gris, marginTop: 2 },
  items: { marginTop: 12, gap: 6 },
  item: { flexDirection: "row", alignItems: "center", gap: 10 },
  cantidad: { minWidth: 34, height: 26, borderRadius: radios.pildora, backgroundColor: colores.carmesiSuave, alignItems: "center", justifyContent: "center", paddingHorizontal: 6 },
  cantidadTexto: { fontSize: 13, fontWeight: "800", color: colores.carmesiOscuro },
  itemNombre: { flex: 1, fontSize: 14.5, color: colores.tinta, fontWeight: "600" },
  nota: { flexDirection: "row", gap: 6, marginTop: 10, backgroundColor: "#FFF4EC", borderRadius: 14, padding: 10 },
  notaTexto: { flex: 1, fontSize: 13, color: colores.tinta },
  pie: { flexDirection: "row", alignItems: "center", marginTop: 12, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colores.linea },
  servicio: { flex: 1, flexDirection: "row", alignItems: "center", gap: 6 },
  servicioTexto: { fontSize: 13, color: colores.gris },
  monto: { fontSize: 17, fontWeight: "800", color: colores.carmesiOscuro },
  botones: { flexDirection: "row", gap: 10, marginTop: 14 },
  espera: { marginTop: 12, fontSize: 13, color: colores.gris, fontStyle: "italic" },
});
