import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, Share, StyleSheet, Text, View } from "react-native";

import {
  Aparece,
  Aviso,
  BotonDegradado,
  Campo,
  Cargando,
  ChipEstado,
  Chips,
  DialogoApp,
  EstadoVacio,
  Hoja,
  HojaApp,
  MarcadorImagen,
  OpcionHoja,
  Pantalla,
  Pulsa,
  TituloSeccion,
  useToast,
} from "../../componentes";
import { useCarrito } from "../../context/ContextoCarrito";
import type { ItemCarrito } from "../../modelos/tipos";
import { API_URL } from "../../servicios/BaseDeDatos";
import { authHeaders, useAuthStore } from "../../stores/useAuthStore";
import { imagenes } from "../../tema/imagenes";
import { colores, formatoMonto } from "../../tema/tokens";
import { infoEstado, pedidoActivo } from "../../utils/estadosPedido";
import { agruparPorFecha, normalizar, totalPedido } from "../../utils/listas";
import { armarRepeticion } from "../../utils/repetir";

type Filtro = "todos" | "activos" | "entregados" | "cancelados";
type Orden = "recientes" | "antiguos" | "mayor" | "menor";

const ORDENES: { id: Orden; texto: string; icono: keyof typeof Ionicons.glyphMap }[] = [
  { id: "recientes", texto: "Más recientes primero", icono: "arrow-down-outline" },
  { id: "antiguos", texto: "Más antiguos primero", icono: "arrow-up-outline" },
  { id: "mayor", texto: "Mayor monto", icono: "trending-up-outline" },
  { id: "menor", texto: "Menor monto", icono: "trending-down-outline" },
];

const fechaDe = (p: any) => new Date(p.fecha_creacion).getTime() || 0;

const coincideFiltro = (p: any, f: Filtro) => {
  const paso = infoEstado(p.estado).paso;
  if (f === "activos") return pedidoActivo(p.estado);
  if (f === "entregados") return paso === 3;
  if (f === "cancelados") return paso === -1;
  return true;
};

export default function HistorialPedidosVista() {
  const router = useRouter();
  const { user } = useAuthStore();
  const carrito = useCarrito();
  const toast = useToast((s) => s.mostrar);
  const [pedidos, setPedidos] = useState<any[]>([]);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [orden, setOrden] = useState<Orden>("recientes");
  const [busqueda, setBusqueda] = useState("");
  const [recargando, setRecargando] = useState(false);
  const [menu, setMenu] = useState<any | null>(null);
  const [elegirOrden, setElegirOrden] = useState(false);
  const [repitiendo, setRepitiendo] = useState<number | null>(null);
  const [reemplazar, setReemplazar] = useState<{ items: ItemCarrito[]; faltan: string[] } | null>(null);

  const cargar = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_URL}/pedidos`, { headers: authHeaders() });
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      setPedidos(Array.isArray(data) ? data : []);
      setEstado("listo");
    } catch {
      setEstado("error");
    }
  }, [user]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const visibles = useMemo(() => {
    const q = normalizar(busqueda);
    const lista = pedidos.filter(
      (p) => coincideFiltro(p, filtro) && (!q || normalizar(`${p.restaurante_nombre || ""} ${p.codigo_seguimiento || ""} ${p.id}`).includes(q)),
    );
    const ordenar: Record<Orden, (a: any, b: any) => number> = {
      recientes: (a, b) => fechaDe(b) - fechaDe(a),
      antiguos: (a, b) => fechaDe(a) - fechaDe(b),
      mayor: (a, b) => totalPedido(b) - totalPedido(a),
      menor: (a, b) => totalPedido(a) - totalPedido(b),
    };
    return lista.sort(ordenar[orden]);
  }, [pedidos, filtro, busqueda, orden]);

  // Agrupados por fecha cuando se ordena por fecha; por monto, una sola lista.
  const grupos = useMemo(
    () => (orden === "recientes" || orden === "antiguos" ? agruparPorFecha(visibles, (p) => p.fecha_creacion) : [{ titulo: "", items: visibles }]),
    [visibles, orden],
  );

  const enCurso = pedidos.filter((p) => pedidoActivo(p.estado)).length;
  const filtros = (
    [
      ["todos", "Todos"],
      ["activos", "En curso"],
      ["entregados", "Entregados"],
      ["cancelados", "Cancelados"],
    ] as [Filtro, string][]
  ).map(([id, texto]) => {
    const n = pedidos.filter((p) => coincideFiltro(p, id)).length;
    return { id, texto: id === "todos" || !n ? texto : `${texto} (${n})` };
  });

  const llevarAlCarrito = (items: ItemCarrito[], faltan: string[], limpiar: boolean) => {
    if (limpiar) carrito.limpiarCarrito();
    items.forEach((it) => carrito.agregarItem(it));
    toast({
      tipo: faltan.length ? "info" : "exito",
      texto: faltan.length ? `Agregamos lo que hay hoy. Ya no está: ${faltan.join(", ")}.` : "Listo, tu pedido está en el carrito.",
      duracion: faltan.length ? 5000 : 2800,
    });
    router.push("/carrito" as any);
  };

  const repetir = async (p: any) => {
    setMenu(null);
    setRepitiendo(p.id);
    try {
      const [rd, rp] = await Promise.all([
        fetch(`${API_URL}/pedidos/${p.id}`, { headers: authHeaders() }),
        fetch(`${API_URL}/productos?restaurante_id=${p.restaurante_id}`),
      ]);
      if (!rd.ok || !rp.ok) throw new Error("red");
      const detalle = await rd.json();
      const productos = await rp.json();
      const r = armarRepeticion(detalle.items || [], Array.isArray(productos) ? productos : [], {
        id: Number(p.restaurante_id),
        nombre: p.restaurante_nombre || "Restaurante",
      });
      if (!r.items.length) {
        toast({ tipo: "error", texto: "Ninguno de esos platos está disponible hoy." });
        return;
      }
      const otroLocal = carrito.items.some((it) => Number(it.restaurante_id) !== Number(p.restaurante_id));
      if (otroLocal) setReemplazar(r);
      else llevarAlCarrito(r.items, r.faltan, false);
    } catch {
      toast({ tipo: "error", texto: "No pudimos repetir el pedido. Revisa tu conexión." });
    } finally {
      setRepitiendo(null);
    }
  };

  const compartir = async (p: any) => {
    setMenu(null);
    const texto = `Mi pedido #${p.codigo_seguimiento || p.id} de ${p.restaurante_nombre || "Speedy"}: ${infoEstado(p.estado).texto.toLowerCase()}, total ${formatoMonto(totalPedido(p))}. Pedido con Speedy.`;
    try {
      await Share.share({ message: texto });
    } catch {
      toast({ tipo: "error", texto: "Este navegador no permite compartir desde aquí." });
    }
  };

  let indice = 0;
  return (
    <Pantalla
      etiqueta="Historial"
      titulo="Mis pedidos"
      subtitulo={enCurso ? `${enCurso} en curso` : `${pedidos.length} ${pedidos.length === 1 ? "pedido" : "pedidos"} en total`}
      imagen={imagenes.cabeceraInicio}
      alto={130}
      acciones={[
        { icono: "stats-chart-outline", etiqueta: "Mis estadísticas", onPress: () => router.push("/perfil/estadisticas" as any) },
        { icono: "swap-vertical-outline", etiqueta: "Ordenar", onPress: () => setElegirOrden(true) },
      ]}
      recargando={recargando}
      onRecargar={async () => {
        setRecargando(true);
        await cargar();
        setRecargando(false);
      }}
    >
      <Aparece>
        <Campo etiqueta="Buscar por local o número de pedido" icono="search-outline" value={busqueda} onChangeText={setBusqueda} returnKeyType="search" />
      </Aparece>
      <Aparece indice={1} style={{ marginTop: 12 }}>
        <Chips opciones={filtros} valor={filtro} onCambio={setFiltro} desplazable />
      </Aparece>

      <View style={{ marginTop: 4 }}>
        {estado === "cargando" ? (
          <View style={{ marginTop: 12 }}>
            <Cargando texto="Cargando tus pedidos…" />
          </View>
        ) : estado === "error" ? (
          <View style={{ marginTop: 12 }}>
            <Aviso tipo="error" texto="No pudimos cargar tus pedidos." accion="Reintentar" onAccion={() => { setEstado("cargando"); cargar(); }} />
          </View>
        ) : visibles.length === 0 ? (
          <EstadoVacio
            icono="receipt-outline"
            imagen={imagenes.vacioPedidos}
            titulo={pedidos.length ? "Nada por aquí" : "Aún no pediste nada"}
            mensaje={pedidos.length ? "No hay pedidos con esta búsqueda o filtro." : "Cuando hagas tu primer pedido, lo vas a seguir desde aquí."}
            accion={pedidos.length ? "Quitar filtros" : "Buscar comida"}
            onAccion={() => {
              if (pedidos.length) {
                setFiltro("todos");
                setBusqueda("");
              } else router.push("/(client-tabs)/inicio" as any);
            }}
          />
        ) : (
          grupos.map((g) => (
            <View key={g.titulo || "lista"}>
              {g.titulo ? <TituloSeccion titulo={g.titulo} /> : <View style={{ height: 16 }} />}
              {g.items.map((p) => (
                <TarjetaPedido
                  key={p.id}
                  p={p}
                  indice={indice++}
                  repitiendo={repitiendo === p.id}
                  onAbrir={() => router.push(`/seguimiento/${p.id}` as any)}
                  onMenu={() => setMenu(p)}
                  onRepetir={() => repetir(p)}
                />
              ))}
            </View>
          ))
        )}
      </View>

      <HojaApp
        visible={!!menu}
        titulo={menu ? `Pedido #${menu.codigo_seguimiento || menu.id}` : ""}
        subtitulo={menu ? `${menu.restaurante_nombre || "Restaurante"} · ${formatoMonto(totalPedido(menu))}` : undefined}
        onCerrar={() => setMenu(null)}
      >
        {menu ? (
          <>
            <OpcionHoja
              icono={pedidoActivo(menu.estado) ? "navigate-outline" : "document-text-outline"}
              titulo={pedidoActivo(menu.estado) ? "Seguir pedido" : "Ver detalle"}
              onPress={() => {
                setMenu(null);
                router.push(`/seguimiento/${menu.id}` as any);
              }}
            />
            <OpcionHoja icono="repeat-outline" titulo="Repetir pedido" detalle="Con los precios de hoy" onPress={() => repetir(menu)} />
            {infoEstado(menu.estado).paso === 3 ? (
              <OpcionHoja
                icono="star-outline"
                titulo="Calificar"
                detalle="Cuéntanos qué tal estuvo"
                onPress={() => {
                  setMenu(null);
                  router.push(`/calificar/${menu.id}` as any);
                }}
              />
            ) : null}
            <OpcionHoja
              icono="alert-circle-outline"
              titulo="Tuve un problema"
              detalle="Haz un reclamo sobre este pedido"
              onPress={() => {
                setMenu(null);
                router.push({ pathname: "/perfil/reclamos", params: { pedido: String(menu.id) } } as any);
              }}
            />
            <OpcionHoja icono="share-social-outline" titulo="Compartir" onPress={() => compartir(menu)} ultima />
          </>
        ) : null}
      </HojaApp>

      <HojaApp visible={elegirOrden} titulo="Ordenar pedidos" onCerrar={() => setElegirOrden(false)}>
        {ORDENES.map((o, i) => (
          <OpcionHoja
            key={o.id}
            icono={o.icono}
            titulo={o.texto}
            ultima={i === ORDENES.length - 1}
            derecha={orden === o.id ? <Ionicons name="checkmark-circle" size={22} color={colores.carmesi} /> : <View />}
            onPress={() => {
              setOrden(o.id);
              setElegirOrden(false);
            }}
          />
        ))}
      </HojaApp>

      <DialogoApp
        visible={!!reemplazar}
        icono="bag-handle-outline"
        titulo="¿Vaciar el carrito?"
        mensaje="Tu carrito tiene platos de otro local. Para repetir este pedido lo vaciamos primero."
        textoAceptar="Vaciar y repetir"
        textoCancelar="Mantener mi carrito"
        onCancelar={() => setReemplazar(null)}
        onAceptar={() => {
          const r = reemplazar;
          setReemplazar(null);
          if (r) llevarAlCarrito(r.items, r.faltan, true);
        }}
      />
    </Pantalla>
  );
}

function TarjetaPedido({
  p,
  indice,
  repitiendo,
  onAbrir,
  onMenu,
  onRepetir,
}: {
  p: any;
  indice: number;
  repitiendo: boolean;
  onAbrir: () => void;
  onMenu: () => void;
  onRepetir: () => void;
}) {
  const fecha = new Date(p.fecha_creacion);
  const activo = pedidoActivo(p.estado);
  const cuando = Number.isFinite(fecha.getTime())
    ? `${fecha.toLocaleDateString("es-BO", { day: "numeric", month: "short" })} · ${fecha.toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit" })}`
    : "";
  return (
    <Aparece indice={indice} style={{ marginBottom: 12 }}>
      <Hoja relleno={14}>
        <View style={estilos.fila}>
          {/* La cabecera abre el pedido; el menú y los botones van aparte (un botón dentro de otro no es válido en web). */}
          <Pulsa
            onPress={onAbrir}
            escala={0.98}
            estiloBoton={{ flex: 1 }}
            style={estilos.fila}
            accessibilityLabel={`Pedido ${p.codigo_seguimiento || p.id} de ${p.restaurante_nombre || "restaurante"}`}
          >
            <MarcadorImagen valor={p.restaurante_logo} tipo="portada" nombre={p.restaurante_nombre} style={estilos.logo} />
            <View style={{ flex: 1 }}>
              <Text style={estilos.restaurante} numberOfLines={1}>
                {p.restaurante_nombre || "Restaurante"}
              </Text>
              <Text style={estilos.fecha}>{cuando}</Text>
            </View>
          </Pulsa>
          <ChipEstado estado={p.estado} />
          <Pressable onPress={onMenu} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Opciones del pedido ${p.codigo_seguimiento || p.id}`}>
            <Ionicons name="ellipsis-vertical" size={18} color={colores.grisClaro} />
          </Pressable>
        </View>
        <View style={estilos.separador} />
        <View style={estilos.fila}>
          <Text style={estilos.codigo}>Pedido #{p.codigo_seguimiento || p.id}</Text>
          <Text style={estilos.total}>{formatoMonto(totalPedido(p))}</Text>
        </View>
        <View style={{ marginTop: 12 }}>
          {activo ? (
            <BotonDegradado texto="Seguir pedido" icono="navigate-outline" onPress={onAbrir} />
          ) : (
            <BotonDegradado texto="Repetir pedido" icono="repeat-outline" onPress={onRepetir} cargando={repitiendo} secundario />
          )}
        </View>
      </Hoja>
    </Aparece>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: "row", alignItems: "center", gap: 12 },
  logo: { width: 48, height: 48, borderRadius: 14 },
  restaurante: { fontSize: 16, fontWeight: "800", color: colores.tinta },
  fecha: { fontSize: 13, color: colores.gris, marginTop: 2 },
  separador: { height: StyleSheet.hairlineWidth, backgroundColor: colores.linea, marginVertical: 12 },
  codigo: { flex: 1, fontSize: 14, color: colores.gris, fontWeight: "600" },
  total: { fontSize: 17, fontWeight: "800", color: colores.tinta },
});
