import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Aparece, Aviso, BotonDegradado, Campo, Cargando, EstadoVacio, Hoja, HojaApp, IconoMarca, Pantalla } from "../componentes";
import { useCarrito } from "../context/ContextoCarrito";
import { API_URL } from "../servicios/BaseDeDatos";
import { authHeaders, useAuthStore } from "../stores/useAuthStore";
import { imagenes } from "../tema/imagenes";
import { colores, radios } from "../tema/tokens";

type Direccion = { id: number; titulo: string; direccion: string; referencia?: string | null };

const ETIQUETAS = ["Casa", "Trabajo", "Otra"] as const;

const iconoDe = (titulo: string): keyof typeof Ionicons.glyphMap =>
  /casa|hogar/i.test(titulo) ? "home" : /trabajo|oficina/i.test(titulo) ? "briefcase" : "location";

/** Errores del formulario de dirección. */
export function validarDireccion(titulo: string, direccion: string): { titulo?: string; direccion?: string } {
  const e: { titulo?: string; direccion?: string } = {};
  if (!titulo.trim()) e.titulo = "Ponle un nombre, por ejemplo Casa.";
  if (direccion.trim().length < 6) e.direccion = "Escribe la calle y el número.";
  return e;
}

export default function DireccionesVista() {
  const router = useRouter();
  const { modo } = useLocalSearchParams<{ modo?: string }>();
  const seleccion = modo === "seleccion";
  const { user } = useAuthStore();
  const { setDireccionEntrega, direccionEntrega } = useCarrito();
  const [lista, setLista] = useState<Direccion[]>([]);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");
  const [formulario, setFormulario] = useState(false);
  const [titulo, setTitulo] = useState("Casa");
  const [direccion, setDireccion] = useState("");
  const [referencia, setReferencia] = useState("");
  const [errores, setErrores] = useState<{ titulo?: string; direccion?: string }>({});
  const [guardando, setGuardando] = useState(false);
  const [errorGuardar, setErrorGuardar] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_URL}/direcciones?usuario_id=${user.id}`, { headers: authHeaders() });
      if (!res.ok) throw new Error(String(res.status));
      const d = await res.json();
      setLista(Array.isArray(d) ? d : []);
      setEstado("listo");
    } catch {
      setEstado("error");
    }
  }, [user]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const elegir = (d: Direccion) => {
    if (!seleccion) return;
    setDireccionEntrega(d);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    router.back();
  };

  const abrir = () => {
    setTitulo("Casa");
    setDireccion("");
    setReferencia("");
    setErrores({});
    setErrorGuardar(null);
    setFormulario(true);
  };

  const guardar = async () => {
    const e = validarDireccion(titulo, direccion);
    setErrores(e);
    if (e.titulo || e.direccion || !user) return;
    setGuardando(true);
    setErrorGuardar(null);
    try {
      const res = await fetch(`${API_URL}/direcciones`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ usuario_id: user.id, titulo: titulo.trim(), direccion: direccion.trim(), referencia: referencia.trim() }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const { id } = await res.json();
      setFormulario(false);
      await cargar();
      if (seleccion && id) elegir({ id, titulo: titulo.trim(), direccion: direccion.trim(), referencia: referencia.trim() });
    } catch {
      setErrorGuardar("No se pudo guardar la dirección. Inténtalo de nuevo.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Pantalla
        etiqueta={seleccion ? "Entrega" : "Tu cuenta"}
        titulo={seleccion ? "¿A dónde lo llevamos?" : "Mis direcciones"}
        subtitulo={lista.length ? `${lista.length} ${lista.length === 1 ? "dirección guardada" : "direcciones guardadas"}` : "Guarda tus lugares de siempre"}
        onAtras={() => router.back()}
        acciones={[{ icono: "add", etiqueta: "Agregar dirección", onPress: abrir }]}
        alto={130}
        pie={lista.length ? <BotonDegradado texto="Agregar dirección" icono="add-circle-outline" secundario onPress={abrir} /> : undefined}
      >
        {estado === "cargando" ? (
          <Cargando texto="Cargando tus direcciones…" />
        ) : estado === "error" ? (
          <Aviso tipo="error" texto="No pudimos cargar tus direcciones." accion="Reintentar" onAccion={() => { setEstado("cargando"); cargar(); }} />
        ) : lista.length === 0 ? (
          <EstadoVacio
            icono="location-outline"
            imagen={imagenes.vacioDirecciones}
            titulo="Sin direcciones"
            mensaje="Agrega tu casa o tu trabajo para pedir más rápido."
            accion="Agregar dirección"
            onAccion={abrir}
          />
        ) : (
          lista.map((d, i) => {
            const activa = seleccion && direccionEntrega?.id === d.id;
            return (
              <Aparece key={d.id} indice={i} style={{ marginBottom: 12 }}>
                <Hoja relleno={14} onPress={seleccion ? () => elegir(d) : undefined} etiqueta={`${d.titulo}: ${d.direccion}`} style={activa ? estilos.activa : undefined}>
                  <View style={estilos.fila}>
                    <IconoMarca icono={iconoDe(d.titulo)} tam={44} />
                    <View style={{ flex: 1 }}>
                      <Text style={estilos.titulo}>{d.titulo}</Text>
                      <Text style={estilos.direccion}>{d.direccion}</Text>
                      {d.referencia ? <Text style={estilos.referencia}>{d.referencia}</Text> : null}
                    </View>
                    {seleccion ? <Ionicons name={activa ? "radio-button-on" : "radio-button-off"} size={22} color={activa ? colores.carmesi : colores.grisClaro} /> : null}
                  </View>
                </Hoja>
              </Aparece>
            );
          })
        )}
      </Pantalla>

      <HojaApp
        visible={formulario}
        titulo="Nueva dirección"
        subtitulo="El repartidor la verá al llevar tu pedido"
        onCerrar={() => setFormulario(false)}
        pie={<BotonDegradado texto="Guardar dirección" icono="save-outline" onPress={guardar} cargando={guardando} />}
      >
        <View style={estilos.etiquetas}>
          {ETIQUETAS.map((t) => {
            const activo = t === "Otra" ? !ETIQUETAS.slice(0, 2).includes(titulo as any) : titulo === t;
            return (
              <Pressable
                key={t}
                onPress={() => setTitulo(t === "Otra" ? "" : t)}
                style={[estilos.etiqueta, activo && estilos.etiquetaActiva]}
                accessibilityRole="radio"
                accessibilityState={{ checked: activo }}
              >
                <Ionicons name={iconoDe(t)} size={16} color={activo ? colores.blanco : colores.gris} />
                <Text style={[estilos.etiquetaTexto, activo && { color: colores.blanco }]}>{t}</Text>
              </Pressable>
            );
          })}
        </View>
        {!["Casa", "Trabajo"].includes(titulo) ? (
          <Campo etiqueta="Nombre del lugar" icono="bookmark-outline" value={titulo} onChangeText={setTitulo} error={errores.titulo} />
        ) : null}
        <Campo etiqueta="Calle y número" icono="location-outline" value={direccion} onChangeText={setDireccion} error={errores.direccion} textContentType="fullStreetAddress" />
        <Campo etiqueta="Referencia (opcional)" icono="information-circle-outline" value={referencia} onChangeText={setReferencia} />
        {errorGuardar ? <Aviso tipo="error" texto={errorGuardar} /> : null}
      </HojaApp>
    </>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: "row", alignItems: "center", gap: 12 },
  activa: { borderWidth: 2, borderColor: colores.carmesi },
  titulo: { fontSize: 15.5, fontWeight: "800", color: colores.tinta },
  direccion: { fontSize: 14, color: colores.tinta, marginTop: 2 },
  referencia: { fontSize: 13, color: colores.gris, marginTop: 2 },
  etiquetas: { flexDirection: "row", gap: 8, marginBottom: 14 },
  etiqueta: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, height: 38, borderRadius: radios.pildora, borderWidth: 1, borderColor: colores.linea },
  etiquetaActiva: { backgroundColor: colores.carmesi, borderColor: colores.carmesi },
  etiquetaTexto: { fontSize: 14, fontWeight: "700", color: colores.tinta },
});
