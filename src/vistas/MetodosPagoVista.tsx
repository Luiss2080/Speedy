import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { Aparece, Aviso, BotonDegradado, Campo, Cargando, DialogoApp, EstadoVacio, Grilla, Hoja, HojaApp, Pantalla } from "../componentes";
import { API_URL } from "../servicios/BaseDeDatos";
import { authHeaders, useAuthStore } from "../stores/useAuthStore";
import { degradadoMarca, degradadoOscuro } from "../tema/tokens";
import { CLASES_TARJETA, type ClaseTarjeta, digitosValidos, nombreClase, type Tarjeta, textoTarjeta } from "../utils/tarjetas";
import { useColores } from "../tema/useColores";

/** Solo se guardan el tipo (crédito o débito) y los 4 últimos dígitos: nunca el número completo ni la red. */

export default function MetodosPagoVista() {
  const colores = useColores();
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
            <View className="flex-row items-center gap-[12px]">
              <View className="w-[44px] h-[44px] rounded-[14px] bg-exito/15 items-center justify-center">
                <Ionicons name="cash-outline" size={22} color={colores.exito} />
              </View>
              <View className="flex-1">
                <Text className="text-15.5 font-extrabold text-tinta">Efectivo</Text>
                <Text className="text-13 text-gris mt-[2px]">Pagas al recibir tu pedido</Text>
              </View>
            </View>
          </Hoja>
        </Aparece>

        <View className="mt-[16px]">
          {estado === "cargando" ? (
            <Cargando texto="Cargando tus tarjetas…" />
          ) : estado === "error" ? (
            <Aviso tipo="error" texto="No pudimos cargar tus tarjetas." accion="Reintentar" onAccion={() => { setEstado("cargando"); cargar(); }} />
          ) : tarjetas.length === 0 ? (
            <EstadoVacio icono="card-outline" titulo="Sin tarjetas guardadas" mensaje="Agrega una tarjeta para pagar sin efectivo." accion="Agregar tarjeta" onAccion={abrir} />
          ) : (
            <Grilla>{tarjetas.map((t, i) => (
              <Aparece key={t.id} indice={i + 1} className="mb-[14px]">
                <LinearGradient colors={i % 2 ? degradadoOscuro : degradadoMarca} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} className="rounded-tarjeta p-[20px] min-h-[170px] justify-between">
                  <View className="flex-row justify-between items-center">
                    <View className="flex-row items-center gap-[8px]">
                      <Ionicons name="card" size={22} color={colores.blanco} />
                      <Text className="text-white text-18 font-extrabold">{nombreClase(t.clase)}</Text>
                    </View>
                    <Pressable onPress={() => setBorrar(t)} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Quitar tarjeta de ${nombreClase(t.clase).toLowerCase()} terminada en ${t.ultimos_digitos}`}>
                      <Ionicons name="trash-outline" size={20} color={colores.blanco} />
                    </Pressable>
                  </View>
                  <Text className="text-white text-20 tracking-[2px] font-bold mt-[24px]" accessibilityLabel={`Terminada en ${t.ultimos_digitos}`}>
                    ••••  ••••  ••••  {t.ultimos_digitos}
                  </Text>
                  <View className="flex-row items-end justify-between mt-[10px]">
                    <Text className="flex-1 text-[rgba(255,255,255,0.85)] text-13 tracking-[1px]">{user?.nombre?.toUpperCase()}</Text>
                    <View className="w-[38px] h-[28px] rounded-[6px] bg-[rgba(255,255,255,0.35)] border border-[rgba(255,255,255,0.55)]" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
                  </View>
                </LinearGradient>
              </Aparece>
            ))}</Grilla>
          )}
        </View>
        <View className="mt-[6px]">
          <Aviso tipo="info" texto="Por tu seguridad, Speedy solo guarda si es de crédito o débito y los 4 últimos números." />
        </View>
      </Pantalla>

      <HojaApp
        visible={formulario}
        titulo="Nueva tarjeta"
        onCerrar={() => setFormulario(false)}
        pie={<BotonDegradado texto="Guardar tarjeta" icono="save-outline" onPress={guardar} cargando={guardando} />}
      >
        <Text className="text-13 font-bold text-gris mb-[8px]">Tipo de tarjeta</Text>
        <View className="flex-row gap-[10px] mb-[14px]" accessibilityRole="radiogroup">
          {CLASES_TARJETA.map((c) => {
            const activo = clase === c.id;
            return (
              <Pressable key={c.id} onPress={() => setClase(c.id)} className={`flex-1 flex-row gap-[8px] h-[44px] rounded-pildora border items-center justify-center ${activo ? 'bg-carmesi border-carmesi' : 'border-linea'}`} accessibilityRole="radio" accessibilityState={{ checked: activo }} accessibilityLabel={c.texto}>
                <Ionicons name={activo ? "card" : "card-outline"} size={18} color={activo ? colores.blanco : colores.carmesiOscuro} />
                <Text className="text-14 font-bold text-tinta" style={activo && { color: colores.blanco }}>{c.texto}</Text>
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
