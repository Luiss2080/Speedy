import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Aparece, Aviso, BotonDegradado, Campo, Cargando, DialogoApp, EstadoVacio, Grilla, Hoja, HojaApp, Pantalla } from "../componentes";
import { API_URL } from "../servicios/BaseDeDatos";
import { authHeaders, useAuthStore } from "../stores/useAuthStore";
import { colores, degradadoMarca, degradadoOscuro, radios } from "../tema/tokens";
import { CLASES_TARJETA, type ClaseTarjeta, digitosValidos, nombreClase, type Tarjeta, textoTarjeta } from "../utils/tarjetas";

/** Solo se guardan el tipo (crédito o débito) y los 4 últimos dígitos: nunca el número completo ni la red. */

export default function MetodosPagoVista() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [tarjetas, setTarjetas] = useState<Tarjeta[]>([]);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");
  const [formulario, setFormulario] = useState(false);
  const [clase, setClase] = useState<ClaseTarjeta>("credito");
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
    setClase("credito");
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
        body: JSON.stringify({ clase, ultimos_digitos: digitos }),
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
            <Grilla>{tarjetas.map((t, i) => (
              <Aparece key={t.id} indice={i + 1} style={{ marginBottom: 14 }}>
                <LinearGradient colors={i % 2 ? degradadoOscuro : degradadoMarca} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={estilos.tarjeta}>
                  <View style={estilos.tarjetaArriba}>
                    <View style={estilos.tipo}>
                      <Ionicons name="card" size={22} color={colores.blanco} />
                      <Text style={estilos.tipoTexto}>{nombreClase(t.clase)}</Text>
                    </View>
                    <Pressable onPress={() => setBorrar(t)} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Quitar tarjeta de ${nombreClase(t.clase).toLowerCase()} terminada en ${t.ultimos_digitos}`}>
                      <Ionicons name="trash-outline" size={20} color={colores.blanco} />
                    </Pressable>
                  </View>
                  <Text style={estilos.numero} accessibilityLabel={`Terminada en ${t.ultimos_digitos}`}>
                    ••••  ••••  ••••  {t.ultimos_digitos}
                  </Text>
                  <View style={estilos.tarjetaAbajo}>
                    <Text style={estilos.titular}>{user?.nombre?.toUpperCase()}</Text>
                    <View style={estilos.chipTarjeta} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
                  </View>
                </LinearGradient>
              </Aparece>
            ))}</Grilla>
          )}
        </View>
        <View style={{ marginTop: 6 }}>
          <Aviso tipo="info" texto="Por tu seguridad, Speedy solo guarda si es de crédito o débito y los 4 últimos números." />
        </View>
      </Pantalla>

      <HojaApp
        visible={formulario}
        titulo="Nueva tarjeta"
        onCerrar={() => setFormulario(false)}
        pie={<BotonDegradado texto="Guardar tarjeta" icono="save-outline" onPress={guardar} cargando={guardando} />}
      >
        <Text style={estilos.etiqueta}>Tipo de tarjeta</Text>
        <View style={estilos.clases} accessibilityRole="radiogroup">
          {CLASES_TARJETA.map((c) => {
            const activo = clase === c.id;
            return (
              <Pressable key={c.id} onPress={() => setClase(c.id)} style={[estilos.chip, activo && estilos.chipActivo]} accessibilityRole="radio" accessibilityState={{ checked: activo }} accessibilityLabel={c.texto}>
                <Ionicons name={activo ? "card" : "card-outline"} size={18} color={activo ? colores.blanco : colores.carmesiOscuro} />
                <Text style={[estilos.chipTexto, activo && { color: colores.blanco }]}>{c.texto}</Text>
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
        mensaje={borrar ? `${textoTarjeta(borrar)}.` : ""}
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
  tipo: { flexDirection: "row", alignItems: "center", gap: 8 },
  tipoTexto: { color: colores.blanco, fontSize: 18, fontWeight: "800" },
  tarjetaAbajo: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginTop: 10 },
  chipTarjeta: { width: 38, height: 28, borderRadius: 6, backgroundColor: "rgba(255,255,255,0.35)", borderWidth: 1, borderColor: "rgba(255,255,255,0.55)" },
  numero: { color: colores.blanco, fontSize: 20, letterSpacing: 2, fontWeight: "700", marginTop: 24 },
  titular: { flex: 1, color: "rgba(255,255,255,0.85)", fontSize: 13, letterSpacing: 1 },
  etiqueta: { fontSize: 13, fontWeight: "700", color: colores.gris, marginBottom: 8 },
  clases: { flexDirection: "row", gap: 10, marginBottom: 14 },
  chip: { flex: 1, flexDirection: "row", gap: 8, height: 44, borderRadius: radios.pildora, borderWidth: 1, borderColor: colores.linea, alignItems: "center", justifyContent: "center" },
  chipActivo: { backgroundColor: colores.carmesi, borderColor: colores.carmesi },
  chipTexto: { fontSize: 14, fontWeight: "700", color: colores.tinta },
});
