import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Aparece, Aviso, BotonDegradado, Cargando, ChipEstado, EstadoVacio, Hoja, MarcadorImagen, Pantalla } from "../../componentes";
import { API_URL } from "../../servicios/BaseDeDatos";
import { authHeaders, useAuthStore } from "../../stores/useAuthStore";
import { imagenes } from "../../tema/imagenes";
import { colores, formatoMonto, radios } from "../../tema/tokens";
import { pedidoActivo } from "../../utils/estadosPedido";

type Filtro = "todos" | "activos" | "pasados";
const FILTROS: { id: Filtro; texto: string }[] = [
  { id: "todos", texto: "Todos" },
  { id: "activos", texto: "En curso" },
  { id: "pasados", texto: "Anteriores" },
];

export default function HistorialPedidosVista() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [pedidos, setPedidos] = useState<any[]>([]);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [recargando, setRecargando] = useState(false);

  const cargar = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_URL}/pedidos`, { headers: authHeaders() });
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      const lista = Array.isArray(data) ? data : [];
      lista.sort((a, b) => new Date(b.fecha_creacion).getTime() - new Date(a.fecha_creacion).getTime());
      setPedidos(lista);
      setEstado("listo");
    } catch {
      setEstado("error");
    }
  }, [user]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const visibles = useMemo(
    () => pedidos.filter((p) => filtro === "todos" || (filtro === "activos") === pedidoActivo(p.estado)),
    [pedidos, filtro],
  );
  const enCurso = pedidos.filter((p) => pedidoActivo(p.estado)).length;

  return (
    <Pantalla
      etiqueta="Historial"
      titulo="Mis pedidos"
      subtitulo={enCurso ? `${enCurso} en curso` : "Tus pedidos de siempre"}
      imagen={imagenes.cabeceraInicio}
      alto={130}
      recargando={recargando}
      onRecargar={async () => {
        setRecargando(true);
        await cargar();
        setRecargando(false);
      }}
    >
      <Aparece style={estilos.chips}>
        {FILTROS.map((f) => {
          const activo = f.id === filtro;
          return (
            <Pressable
              key={f.id}
              onPress={() => setFiltro(f.id)}
              style={[estilos.chip, activo && estilos.chipActivo]}
              accessibilityRole="button"
              accessibilityState={{ selected: activo }}
            >
              <Text style={[estilos.chipTexto, activo && { color: colores.blanco }]}>{f.texto}</Text>
            </Pressable>
          );
        })}
      </Aparece>

      <View style={{ marginTop: 16 }}>
        {estado === "cargando" ? (
          <Cargando texto="Cargando tus pedidos…" />
        ) : estado === "error" ? (
          <Aviso tipo="error" texto="No pudimos cargar tus pedidos." accion="Reintentar" onAccion={() => { setEstado("cargando"); cargar(); }} />
        ) : visibles.length === 0 ? (
          <EstadoVacio
            icono="receipt-outline"
            imagen={imagenes.vacioPedidos}
            titulo={pedidos.length ? "Nada por aquí" : "Aún no pediste nada"}
            mensaje={pedidos.length ? "No hay pedidos con este filtro." : "Cuando hagas tu primer pedido, lo vas a seguir desde aquí."}
            accion={pedidos.length ? undefined : "Buscar comida"}
            onAccion={() => router.push("/(client-tabs)/inicio" as any)}
          />
        ) : (
          visibles.map((p, i) => <TarjetaPedido key={p.id} p={p} indice={i} onPress={() => router.push(`/seguimiento/${p.id}` as any)} />)
        )}
      </View>
    </Pantalla>
  );
}

function TarjetaPedido({ p, indice, onPress }: { p: any; indice: number; onPress: () => void }) {
  const fecha = new Date(p.fecha_creacion);
  const activo = pedidoActivo(p.estado);
  const cuando = Number.isFinite(fecha.getTime())
    ? `${fecha.toLocaleDateString("es-BO", { day: "numeric", month: "short" })} · ${fecha.toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit" })}`
    : "";
  return (
    <Aparece indice={indice} style={{ marginBottom: 12 }}>
      {/* Los pedidos en curso se abren con su botón (un botón dentro de otro no es válido en web). */}
      <Hoja
        relleno={14}
        onPress={activo ? undefined : onPress}
        etiqueta={activo ? undefined : `Pedido ${p.codigo_seguimiento || p.id} de ${p.restaurante_nombre || "restaurante"}`}
      >
        <View style={estilos.fila}>
          <MarcadorImagen valor={p.restaurante_logo} tipo="portada" nombre={p.restaurante_nombre} style={estilos.logo} />
          <View style={{ flex: 1 }}>
            <Text style={estilos.restaurante} numberOfLines={1}>
              {p.restaurante_nombre || "Restaurante"}
            </Text>
            <Text style={estilos.fecha}>{cuando}</Text>
          </View>
          <ChipEstado estado={p.estado} />
        </View>
        <View style={estilos.separador} />
        <View style={estilos.fila}>
          <Text style={estilos.codigo}>Pedido #{p.codigo_seguimiento || p.id}</Text>
          <Text style={estilos.total}>{formatoMonto(parseFloat(p.total_final ?? p.total) || 0)}</Text>
        </View>
        {activo ? (
          <View style={{ marginTop: 12 }}>
            <BotonDegradado texto="Seguir pedido" icono="navigate-outline" onPress={onPress} />
          </View>
        ) : null}
      </Hoja>
    </Aparece>
  );
}

const estilos = StyleSheet.create({
  chips: { flexDirection: "row", gap: 8 },
  chip: { paddingHorizontal: 16, height: 38, borderRadius: radios.pildora, backgroundColor: colores.blanco, justifyContent: "center", borderWidth: 1, borderColor: colores.linea },
  chipActivo: { backgroundColor: colores.carmesi, borderColor: colores.carmesi },
  chipTexto: { fontSize: 14, fontWeight: "700", color: colores.tinta },
  fila: { flexDirection: "row", alignItems: "center", gap: 12 },
  logo: { width: 48, height: 48, borderRadius: 14 },
  restaurante: { fontSize: 16, fontWeight: "800", color: colores.tinta },
  fecha: { fontSize: 13, color: colores.gris, marginTop: 2 },
  separador: { height: StyleSheet.hairlineWidth, backgroundColor: colores.linea, marginVertical: 12 },
  codigo: { flex: 1, fontSize: 14, color: colores.gris, fontWeight: "600" },
  total: { fontSize: 17, fontWeight: "800", color: colores.tinta },
});
