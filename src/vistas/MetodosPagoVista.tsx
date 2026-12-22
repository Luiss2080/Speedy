import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Aparece, Aviso, BotonDegradado, Campo, Cargando, DialogoApp, EstadoVacio, Hoja, HojaApp, Pantalla } from "../componentes";
import { API_URL } from "../servicios/BaseDeDatos";
import { authHeaders, useAuthStore } from "../stores/useAuthStore";
import { colores, degradadoMarca, degradadoOscuro, radios } from "../tema/tokens";

type Tarjeta = { id: number; marca: string; ultimos_digitos: string };
const MARCAS = ["Visa", "Mastercard", "Amex"] as const;

/** Solo se guardan la marca y los 4 últimos dígitos: nunca el número completo. */
export const digitosValidos = (d: string) => /^\d{4}$/.test(d);

export default function MetodosPagoVista() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [tarjetas, setTarjetas] = useState<Tarjeta[]>([]);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");
  const [formulario, setFormulario] = useState(false);
  const [marca, setMarca] = useState<string>("Visa");
  const [digitos, setDigitos] = useState("");
  const [errorDigitos, setErrorDigitos] = useState<string | undefined>();
  const [guardando, setGuardando] = useState(false);
  const [errorGuardar, setErrorGuardar] = useState<string | null>(null);
  const [borrar, setBorrar] = useState<Tarjeta | null>(null);

  const cargar = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_URL}/pagos/${user.id}`, { headers: authHeaders() });
      if (!res.ok) throw new Error(String(res.status));
      const d = await res.json();
      setTarjetas(Array.isArray(d) ? d : []);
      setEstado("listo");
    } catch {
      setEstado("error");
    }
  }, [user]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const abrir = () => {
    setMarca("Visa");
    setDigitos("");
    setErrorDigitos(undefined);
    setErrorGuardar(null);
    setFormulario(true);
  };

  const guardar = async () => {
    if (!digitosValidos(digitos)) {
      setErrorDigitos("Escribe los 4 últimos números de la tarjeta.");
      return;
    }
    setGuardando(true);
    try {
      const res = await fetch(`${API_URL}/pagos`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ marca, ultimos_digitos: digitos }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setFormulario(false);
      await cargar();
    } catch {
      setErrorGuardar("No se pudo guardar la tarjeta.");
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async () => {
    const t = borrar;
    setBorrar(null);
    if (!t) return;
    setTarjetas((l) => l.filter((x) => x.id !== t.id));
    try {
      const res = await fetch(`${API_URL}/pagos/${t.id}`, { method: "DELETE", headers: authHeaders() });
      if (!res.ok) throw new Error();
    } catch {
      cargar();
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Pantalla
        etiqueta="Tu cuenta"
        titulo="Métodos de pago"
        subtitulo="Efectivo siempre disponible"
        onAtras={() => router.back()}
        acciones={[{ icono: "add", etiqueta: "Agregar tarjeta", onPress: abrir }]}
        alto={130}
        pie={tarjetas.length ? <BotonDegradado texto="Agregar tarjeta" icono="add-circle-outline" secundario onPress={abrir} /> : undefined}
      >
        <Aparece>
          <Hoja relleno={14}>
            <View style={estilos.fila}>
              <View style={estilos.efectivo}>
                <Ionicons name="cash-outline" size={22} color={colores.exito} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={estilos.titulo}>Efectivo</Text>
                <Text style={estilos.detalle}>Pagas al recibir tu pedido</Text>
              </View>
            </View>
          </Hoja>
        </Aparece>

        <View style={{ marginTop: 16 }}>
          {estado === "cargando" ? (
            <Cargando texto="Cargando tus tarjetas…" />
          ) : estado === "error" ? (
            <Aviso tipo="error" texto="No pudimos cargar tus tarjetas." accion="Reintentar" onAccion={() => { setEstado("cargando"); cargar(); }} />
          ) : tarjetas.length === 0 ? (
            <EstadoVacio icono="card-outline" titulo="Sin tarjetas guardadas" mensaje="Agrega una tarjeta para pagar sin efectivo." accion="Agregar tarjeta" onAccion={abrir} />
          ) : (
            tarjetas.map((t, i) => (
              <Aparece key={t.id} indice={i + 1} style={{ marginBottom: 14 }}>
                <LinearGradient colors={i % 2 ? degradadoOscuro : degradadoMarca} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={estilos.tarjeta}>
                  <View style={estilos.tarjetaArriba}>
                    <Text style={estilos.marca}>{t.marca}</Text>
                    <Pressable onPress={() => setBorrar(t)} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Quitar tarjeta ${t.marca} terminada en ${t.ultimos_digitos}`}>
                      <Ionicons name="trash-outline" size={20} color={colores.blanco} />
                    </Pressable>
                  </View>
                  <Text style={estilos.numero} accessibilityLabel={`Terminada en ${t.ultimos_digitos}`}>
                    ••••  ••••  ••••  {t.ultimos_digitos}
                  </Text>
                  <Text style={estilos.titular}>{user?.nombre?.toUpperCase()}</Text>
                </LinearGradient>
              </Aparece>
            ))
          )}
        </View>
        <View style={{ marginTop: 6 }}>
          <Aviso tipo="info" texto="Por tu seguridad, Speedy solo guarda la marca y los 4 últimos números." />
        </View>
      </Pantalla>

      <HojaApp
        visible={formulario}
        titulo="Nueva tarjeta"
        onCerrar={() => setFormulario(false)}
        pie={<BotonDegradado texto="Guardar tarjeta" icono="save-outline" onPress={guardar} cargando={guardando} />}
      >
        <View style={estilos.marcas}>
          {MARCAS.map((m) => {
            const activo = marca === m;
            return (
              <Pressable key={m} onPress={() => setMarca(m)} style={[estilos.chip, activo && estilos.chipActivo]} accessibilityRole="radio" accessibilityState={{ checked: activo }}>
                <Text style={[estilos.chipTexto, activo && { color: colores.blanco }]}>{m}</Text>
              </Pressable>
            );
          })}
        </View>
        <Campo
          etiqueta="4 últimos números"
          icono="card-outline"
          keyboardType="number-pad"
          maxLength={4}
          value={digitos}
          onChangeText={(t) => {
            setDigitos(t.replace(/\D/g, ""));
            setErrorDigitos(undefined);
          }}
          error={errorDigitos}
        />
        {errorGuardar ? <Aviso tipo="error" texto={errorGuardar} /> : null}
      </HojaApp>

      <DialogoApp
        visible={!!borrar}
        icono="trash-outline"
        titulo="¿Quitar la tarjeta?"
        mensaje={borrar ? `${borrar.marca} terminada en ${borrar.ultimos_digitos}.` : ""}
        textoAceptar="Quitar"
        textoCancelar="Cancelar"
        onCancelar={() => setBorrar(null)}
        onAceptar={eliminar}
      />
    </>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: "row", alignItems: "center", gap: 12 },
  efectivo: { width: 44, height: 44, borderRadius: 14, backgroundColor: "#D1FAE5", alignItems: "center", justifyContent: "center" },
  titulo: { fontSize: 15.5, fontWeight: "800", color: colores.tinta },
  detalle: { fontSize: 13, color: colores.gris, marginTop: 2 },
  tarjeta: { borderRadius: radios.tarjeta, padding: 20, minHeight: 170, justifyContent: "space-between" },
  tarjetaArriba: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  marca: { color: colores.blanco, fontSize: 20, fontWeight: "900", fontStyle: "italic" },
  numero: { color: colores.blanco, fontSize: 20, letterSpacing: 2, fontWeight: "700", marginTop: 24 },
  titular: { color: "rgba(255,255,255,0.85)", fontSize: 13, letterSpacing: 1, marginTop: 10 },
  marcas: { flexDirection: "row", gap: 8, marginBottom: 14 },
  chip: { paddingHorizontal: 16, height: 38, borderRadius: radios.pildora, borderWidth: 1, borderColor: colores.linea, justifyContent: "center" },
  chipActivo: { backgroundColor: colores.carmesi, borderColor: colores.carmesi },
  chipTexto: { fontSize: 14, fontWeight: "700", color: colores.tinta },
});
