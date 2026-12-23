import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Aparece, Aviso, Cargando, Chips, EstadoVacio, FilaDeslizable, Grilla, Hoja, HojaApp, OpcionHoja, Pantalla, Pulsa, TituloSeccion, useToast } from "../componentes";
import { API_URL } from "../servicios/BaseDeDatos";
import { authHeaders, useAuthStore } from "../stores/useAuthStore";
import { usePreferencias } from "../stores/usePreferencias";
import { imagenes } from "../tema/imagenes";
import { colores } from "../tema/tokens";
import { agruparPorFecha } from "../utils/listas";
import { tipoNotificacion, type Notificacion } from "../utils/notificaciones";

/** «Hace 5 min», «Hace 3 h», «Ayer» o la fecha. */
export function haceCuanto(fecha: string, ahora = Date.now()): string {
  const t = new Date(fecha).getTime();
  if (!Number.isFinite(t)) return "";
  const min = Math.round((ahora - t) / 60000);
  if (min < 1) return "Ahora";
  if (min < 60) return `Hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `Hace ${h} h`;
  if (h < 48) return "Ayer";
  return new Date(t).toLocaleDateString("es-BO", { day: "numeric", month: "short" });
}

const ICONOS: Record<ReturnType<typeof tipoNotificacion>, keyof typeof Ionicons.glyphMap> = {
  pedido: "bicycle",
  promo: "pricetag",
  reclamo: "chatbubbles",
  general: "notifications",
};

const porFecha = (a: Notificacion, b: Notificacion) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime();

type Filtro = "todas" | "sin_leer" | "pedido" | "promo";

export default function NotificacionesVista() {
  const router = useRouter();
  const { user } = useAuthStore();
  const verPromos = usePreferencias((s) => s.notif_promos);
  const toast = useToast((s) => s.mostrar);
  const [lista, setLista] = useState<Notificacion[]>([]);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");
  const [recargando, setRecargando] = useState(false);
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [menu, setMenu] = useState<Notificacion | null>(null);

  const cargar = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_URL}/notificaciones`, { headers: authHeaders() });
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      setLista(Array.isArray(data) ? data : []);
      setEstado("listo");
    } catch {
      setEstado("error");
    }
  }, [user]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const pedir = async (ruta: string, metodo: string, cuerpo?: object) => {
    const res = await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    });
    if (!res.ok) throw new Error(String(res.status));
    return res.json().catch(() => ({}));
  };

  const marcar = async (n: Notificacion, leido: boolean) => {
    setLista((l) => l.map((x) => (x.id === n.id ? { ...x, leido } : x)));
    try {
      await pedir(`/notificaciones/${n.id}/leida`, "PUT", { leido });
    } catch {
      setLista((l) => l.map((x) => (x.id === n.id ? n : x)));
      toast({ tipo: "error", texto: "No pudimos guardar el cambio." });
    }
  };

  const marcarTodas = async () => {
    const antes = lista;
    setLista((l) => l.map((x) => ({ ...x, leido: true })));
    try {
      await pedir("/notificaciones/leidas", "PUT");
      toast({ tipo: "exito", texto: "Todas marcadas como leídas." });
    } catch {
      setLista(antes);
      toast({ tipo: "error", texto: "No pudimos marcarlas. Inténtalo de nuevo." });
    }
  };

  const borrar = async (n: Notificacion) => {
    setLista((l) => l.filter((x) => x.id !== n.id));
    try {
      await pedir(`/notificaciones/${n.id}`, "DELETE");
      toast({
        texto: "Notificación borrada.",
        accion: "Deshacer",
        onAccion: async () => {
          try {
            const r = await pedir("/notificaciones/restaurar", "POST", { titulo: n.titulo, mensaje: n.mensaje, fecha: n.fecha, leido: !!n.leido });
            setLista((l) => [...l, { ...n, id: r.id ?? n.id }].sort(porFecha));
          } catch {
            toast({ tipo: "error", texto: "No pudimos recuperarla." });
          }
        },
      });
    } catch {
      setLista((l) => [...l, n].sort(porFecha));
      toast({ tipo: "error", texto: "No pudimos borrarla." });
    }
  };

  // Con las promociones apagadas en Preferencias, no se muestran en la lista.
  const propias = useMemo(() => lista.filter((n) => verPromos || tipoNotificacion(n) !== "promo"), [lista, verPromos]);
  const sinLeer = propias.filter((n) => !n.leido).length;
  const visibles = useMemo(
    () =>
      propias.filter((n) => {
        if (filtro === "sin_leer") return !n.leido;
        if (filtro === "pedido" || filtro === "promo") return tipoNotificacion(n) === filtro;
        return true;
      }),
    [propias, filtro],
  );
  const grupos = useMemo(() => agruparPorFecha(visibles, (n) => n.fecha), [visibles]);

  const filtros: { id: Filtro; texto: string }[] = [
    { id: "todas", texto: "Todas" },
    { id: "sin_leer", texto: sinLeer ? `Sin leer (${sinLeer})` : "Sin leer" },
    { id: "pedido", texto: "Pedidos" },
    ...(verPromos ? [{ id: "promo" as const, texto: "Promos" }] : []),
  ];

  let indice = 0;
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Pantalla
        etiqueta="Novedades"
        titulo="Notificaciones"
        subtitulo={sinLeer ? `${sinLeer} sin leer` : "Estás al día"}
        onAtras={() => router.back()}
        acciones={[
          ...(sinLeer ? [{ icono: "checkmark-done" as const, etiqueta: "Marcar todas como leídas", onPress: marcarTodas }] : []),
          { icono: "options-outline", etiqueta: "Preferencias de avisos", onPress: () => router.push("/perfil/preferencias" as any) },
        ]}
        alto={120}
        recargando={recargando}
        onRecargar={async () => {
          setRecargando(true);
          await cargar();
          setRecargando(false);
        }}
      >
        <Aparece>
          <Chips opciones={filtros} valor={filtro} onCambio={setFiltro} desplazable />
        </Aparece>
        {estado === "listo" && visibles.length ? (
          <Text style={estilos.ayuda}>Desliza una notificación a la izquierda para marcarla o borrarla.</Text>
        ) : null}

        <View style={{ marginTop: 4 }}>
          {estado === "cargando" ? (
            <View style={{ marginTop: 12 }}>
              <Cargando texto="Cargando tus notificaciones…" />
            </View>
          ) : estado === "error" ? (
            <View style={{ marginTop: 12 }}>
              <Aviso tipo="error" texto="No pudimos cargar tus notificaciones." accion="Reintentar" onAccion={() => { setEstado("cargando"); cargar(); }} />
            </View>
          ) : visibles.length === 0 ? (
            <EstadoVacio
              icono="notifications-outline"
              imagen={imagenes.vacioNotificaciones}
              titulo={propias.length ? "Nada con este filtro" : "Estás al día"}
              mensaje={propias.length ? "Prueba con «Todas»." : "Aquí verás el estado de tus pedidos y las promos nuevas."}
              accion={propias.length ? "Ver todas" : undefined}
              onAccion={() => setFiltro("todas")}
            />
          ) : (
            grupos.map((g) => (
              <View key={g.titulo}>
                <TituloSeccion titulo={g.titulo} />
                {<Grilla>{g.items.map((n) => (
                  <Aparece key={n.id} indice={indice++} style={{ marginBottom: 12 }}>
                    <FilaDeslizable
                      acciones={[
                        {
                          icono: n.leido ? "mail-unread-outline" : "mail-open-outline",
                          texto: n.leido ? "No leída" : "Leída",
                          color: colores.tinta,
                          onPress: () => marcar(n, !n.leido),
                        },
                        { icono: "trash-outline", texto: "Borrar", color: colores.peligro, onPress: () => borrar(n) },
                      ]}
                    >
                      <FilaNotificacion n={n} onPress={() => !n.leido && marcar(n, true)} onMenu={() => setMenu(n)} />
                    </FilaDeslizable>
                  </Aparece>
                ))}</Grilla>}
              </View>
            ))
          )}
        </View>
      </Pantalla>

      <HojaApp visible={!!menu} titulo={menu?.titulo || ""} subtitulo={menu ? haceCuanto(menu.fecha) : undefined} onCerrar={() => setMenu(null)}>
        {menu ? (
          <>
            <OpcionHoja
              icono={menu.leido ? "mail-unread-outline" : "mail-open-outline"}
              titulo={menu.leido ? "Marcar como no leída" : "Marcar como leída"}
              onPress={() => {
                marcar(menu, !menu.leido);
                setMenu(null);
              }}
            />
            {tipoNotificacion(menu) === "pedido" ? (
              <OpcionHoja
                icono="receipt-outline"
                titulo="Ver mis pedidos"
                onPress={() => {
                  setMenu(null);
                  router.push("/(client-tabs)/pedidos" as any);
                }}
              />
            ) : null}
            {tipoNotificacion(menu) === "promo" ? (
              <OpcionHoja
                icono="pricetags-outline"
                titulo="Ver promociones"
                onPress={() => {
                  setMenu(null);
                  router.push("/promociones" as any);
                }}
              />
            ) : null}
            {tipoNotificacion(menu) === "reclamo" ? (
              <OpcionHoja
                icono="chatbubbles-outline"
                titulo="Ver mis reclamos"
                onPress={() => {
                  setMenu(null);
                  router.push("/perfil/reclamos" as any);
                }}
              />
            ) : null}
            <OpcionHoja
              icono="trash-outline"
              titulo="Borrar"
              peligro
              ultima
              onPress={() => {
                borrar(menu);
                setMenu(null);
              }}
            />
          </>
        ) : null}
      </HojaApp>
    </>
  );
}

function FilaNotificacion({ n, onPress, onMenu }: { n: Notificacion; onPress: () => void; onMenu: () => void }) {
  const tipo = tipoNotificacion(n);
  return (
    <Hoja relleno={14}>
      <View style={estilos.fila}>
        {/* El toque marca como leída; las opciones van en su propio botón (un botón dentro de otro no es válido en web). */}
        <Pulsa onPress={onPress} escala={0.98} estiloBoton={{ flex: 1 }} style={estilos.contenido} accessibilityLabel={`${n.leido ? "" : "Sin leer. "}${n.titulo}. ${n.mensaje}`}>
          <View style={[estilos.icono, n.leido ? estilos.iconoLeido : null]}>
            <Ionicons name={ICONOS[tipo]} size={20} color={n.leido ? colores.gris : colores.carmesi} />
          </View>
          <View style={{ flex: 1 }}>
            <View style={estilos.cabecera}>
              <Text style={[estilos.titulo, !!n.leido && { fontWeight: "700", color: colores.gris }]} numberOfLines={1}>
                {n.titulo}
              </Text>
              <Text style={estilos.tiempo}>{haceCuanto(n.fecha)}</Text>
            </View>
            <Text style={estilos.mensaje}>{n.mensaje}</Text>
          </View>
        </Pulsa>
        <View style={{ alignItems: "center", gap: 10 }}>
          {!n.leido ? <View style={estilos.punto} /> : <View style={{ height: 10 }} />}
          <Pressable onPress={onMenu} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Opciones de ${n.titulo}`}>
            <Ionicons name="ellipsis-vertical" size={18} color={colores.grisClaro} />
          </Pressable>
        </View>
      </View>
    </Hoja>
  );
}

const estilos = StyleSheet.create({
  ayuda: { fontSize: 12.5, color: colores.grisClaro, marginTop: 10 },
  fila: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  contenido: { flex: 1, flexDirection: "row", gap: 12, alignItems: "flex-start" },
  icono: { width: 44, height: 44, borderRadius: 14, backgroundColor: colores.carmesiSuave, alignItems: "center", justifyContent: "center" },
  iconoLeido: { backgroundColor: "#EDF1F4" },
  cabecera: { flexDirection: "row", alignItems: "center", gap: 8 },
  titulo: { flex: 1, fontSize: 15.5, fontWeight: "800", color: colores.tinta },
  tiempo: { fontSize: 12, color: colores.grisClaro },
  mensaje: { marginTop: 3, fontSize: 14, color: colores.gris, lineHeight: 19 },
  punto: { width: 10, height: 10, borderRadius: 5, backgroundColor: colores.carmesi, marginTop: 4 },
});
