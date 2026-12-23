import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Aparece, Aviso, BotonDegradado, Cargando, EstadoVacio, Grilla, Pantalla, useToast } from "../componentes";
import { useCarrito } from "../context/ContextoCarrito";
import { API_URL } from "../servicios/BaseDeDatos";
import { colores, degradadoMarca, degradadoOscuro, formatoMonto, radios } from "../tema/tokens";

type Cupon = { codigo: string; descripcion: string; tipo: "porcentaje" | "monto_fijo" | "envio_gratis"; descuento: number; pedido_minimo: number };

const ICONO: Record<Cupon["tipo"], keyof typeof Ionicons.glyphMap> = { porcentaje: "pricetag", monto_fijo: "cash", envio_gratis: "bicycle" };
const valorCorto = (c: Cupon) => (c.tipo === "porcentaje" ? `${c.descuento}%` : c.tipo === "monto_fijo" ? formatoMonto(c.descuento) : "Envío");

/** Cupones vigentes de la base, con un botón para usarlos en el carrito. */
export default function PromocionesVista() {
  const router = useRouter();
  const toast = useToast((s) => s.mostrar);
  const { aplicarCupon, cupon, cantidadItems } = useCarrito();
  const [lista, setLista] = useState<Cupon[]>([]);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");
  const [usando, setUsando] = useState<string | null>(null);
  const [recargando, setRecargando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/cupones`);
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      setLista(Array.isArray(data) ? data : []);
      setEstado("listo");
    } catch {
      setEstado("error");
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const usar = async (c: Cupon) => {
    if (!cantidadItems) {
      toast({ texto: "Agrega platos al carrito y vuelve a usar el cupón.", accion: "Buscar comida", onAccion: () => router.push("/(client-tabs)/inicio" as any) });
      return;
    }
    setUsando(c.codigo);
    const ok = await aplicarCupon(c.codigo);
    setUsando(null);
    if (ok) {
      toast({ tipo: "exito", texto: `Cupón ${c.codigo} aplicado.`, accion: "Ver carrito", onAccion: () => router.push("/carrito" as any) });
    } else {
      toast({ tipo: "error", texto: c.pedido_minimo ? `Este cupón es para pedidos desde ${formatoMonto(c.pedido_minimo)}.` : "No pudimos aplicar el cupón." });
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Pantalla
        etiqueta="Ahorra"
        titulo="Promociones"
        subtitulo="Cupones vigentes"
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
          <Cargando texto="Cargando promociones…" />
        ) : estado === "error" ? (
          <Aviso tipo="error" texto="No pudimos cargar las promociones." accion="Reintentar" onAccion={() => { setEstado("cargando"); cargar(); }} />
        ) : !lista.length ? (
          <EstadoVacio icono="pricetags-outline" titulo="Sin promociones por ahora" mensaje="Vuelve pronto: los locales suben cupones nuevos cada semana." />
        ) : (
          <Grilla>
            {lista.map((c, i) => {
              const activo = cupon?.codigo === c.codigo;
              return (
                <Aparece key={c.codigo} indice={i} style={{ marginBottom: 14 }}>
                  <View style={estilos.tarjeta}>
                    <LinearGradient colors={i % 2 ? degradadoOscuro : degradadoMarca} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={estilos.franja}>
                      <Ionicons name={ICONO[c.tipo] ?? "pricetag"} size={22} color={colores.blanco} />
                      <Text style={estilos.valor}>{valorCorto(c)}</Text>
                    </LinearGradient>
                    <View style={estilos.cuerpo}>
                      <Text style={estilos.codigo}>{c.codigo}</Text>
                      <Text style={estilos.descripcion}>{c.descripcion}</Text>
                      <Text style={estilos.condicion}>{c.pedido_minimo ? `Pedido mínimo ${formatoMonto(c.pedido_minimo)}` : "Sin pedido mínimo"}</Text>
                      <View style={{ marginTop: 10 }}>
                        <BotonDegradado
                          texto={activo ? "Aplicado en tu carrito" : "Usar en mi carrito"}
                          icono={activo ? "checkmark-circle" : "bag-add-outline"}
                          onPress={() => usar(c)}
                          cargando={usando === c.codigo}
                          deshabilitado={activo}
                          secundario
                        />
                      </View>
                    </View>
                  </View>
                </Aparece>
              );
            })}
          </Grilla>
        )}
      </Pantalla>
    </>
  );
}

const estilos = StyleSheet.create({
  tarjeta: { flexDirection: "row", backgroundColor: colores.blanco, borderRadius: radios.tarjeta, overflow: "hidden", minHeight: 150 },
  franja: { width: 92, alignItems: "center", justifyContent: "center", gap: 6, padding: 8 },
  valor: { color: colores.blanco, fontSize: 18, fontWeight: "800", textAlign: "center" },
  cuerpo: { flex: 1, padding: 14 },
  codigo: { fontSize: 17, fontWeight: "800", color: colores.tinta, letterSpacing: 1 },
  descripcion: { fontSize: 14, color: colores.gris, marginTop: 2 },
  condicion: { fontSize: 12.5, color: colores.grisClaro, marginTop: 4 },
});
