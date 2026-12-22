import { Stack, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Aparece, Aviso, Cargando, EstadoVacio, Hoja, IconoMarca, Pantalla } from "../componentes";
import { API_URL } from "../servicios/BaseDeDatos";
import { authHeaders, useAuthStore } from "../stores/useAuthStore";
import { imagenes } from "../tema/imagenes";
import { colores } from "../tema/tokens";

type Notificacion = { id: number; titulo: string; mensaje: string; fecha: string; leido?: number | boolean };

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

export default function NotificacionesVista() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [lista, setLista] = useState<Notificacion[]>([]);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");
  const [recargando, setRecargando] = useState(false);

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

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Pantalla
        etiqueta="Novedades"
        titulo="Notificaciones"
        subtitulo="Pedidos, promos y avisos"
        onAtras={() => router.back()}
        alto={120}
        recargando={recargando}
        onRecargar={async () => {
          setRecargando(true);
          await cargar();
          setRecargando(false);
        }}
      >
        {estado === "cargando" ? (
          <Cargando />
        ) : estado === "error" ? (
          <Aviso tipo="error" texto="No pudimos cargar tus notificaciones." accion="Reintentar" onAccion={() => { setEstado("cargando"); cargar(); }} />
        ) : lista.length === 0 ? (
          <EstadoVacio
            icono="notifications-outline"
            imagen={imagenes.vacioNotificaciones}
            titulo="Estás al día"
            mensaje="Aquí verás el estado de tus pedidos y las promos nuevas."
          />
        ) : (
          lista.map((n, i) => (
            <Aparece key={n.id} indice={i} style={{ marginBottom: 12 }}>
              <Hoja relleno={14}>
                <View style={estilos.fila}>
                  <IconoMarca icono="notifications" tam={44} oscuro={!!n.leido} />
                  <View style={{ flex: 1 }}>
                    <View style={estilos.cabecera}>
                      <Text style={estilos.titulo} numberOfLines={1}>
                        {n.titulo}
                      </Text>
                      <Text style={estilos.tiempo}>{haceCuanto(n.fecha)}</Text>
                    </View>
                    <Text style={estilos.mensaje}>{n.mensaje}</Text>
                  </View>
                  {!n.leido ? <View style={estilos.punto} accessibilityLabel="Sin leer" /> : null}
                </View>
              </Hoja>
            </Aparece>
          ))
        )}
      </Pantalla>
    </>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  cabecera: { flexDirection: "row", alignItems: "center", gap: 8 },
  titulo: { flex: 1, fontSize: 15.5, fontWeight: "800", color: colores.tinta },
  tiempo: { fontSize: 12, color: colores.grisClaro },
  mensaje: { marginTop: 3, fontSize: 14, color: colores.gris, lineHeight: 19 },
  punto: { width: 10, height: 10, borderRadius: 5, backgroundColor: colores.carmesi, marginTop: 6 },
});
