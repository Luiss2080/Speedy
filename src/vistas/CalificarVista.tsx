import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Image, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { Aparece, Aviso, BotonDegradado, Cargando, DialogoApp, EstadoVacio, Hoja, Pantalla, TituloSeccion } from "../componentes";
import { API_URL, calificarPedido } from "../servicios/BaseDeDatos";
import { authHeaders } from "../stores/useAuthStore";
import { imagenes } from "../tema/imagenes";
import { useColores } from "../tema/useColores";
import type { PedidoApi } from "../modelos/tipos";

const TEXTO = ["", "Muy mal", "Mal", "Normal", "Bien", "¡Excelente!"];

function Estrellas({ valor, onCambio, tam = 40, etiqueta }: { valor: number; onCambio: (n: number) => void; tam?: number; etiqueta: string }) {
  const colores = useColores();
  return (
    <View className="flex-row justify-center gap-[8px]" accessibilityRole="adjustable" accessibilityLabel={`${etiqueta}: ${valor} de 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable
          key={n}
          onPress={() => {
            Haptics.selectionAsync().catch(() => {});
            onCambio(n);
          }}
          hitSlop={4}
          accessibilityRole="button"
          accessibilityLabel={`${n} ${n === 1 ? "estrella" : "estrellas"}`}
          accessibilityState={{ selected: n <= valor }}
        >
          <Ionicons name={n <= valor ? "star" : "star-outline"} size={tam} color={n <= valor ? colores.aviso : colores.linea} />
        </Pressable>
      ))}
    </View>
  );
}

export default function CalificarVista() {
  const colores = useColores();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [pedido, setPedido] = useState<PedidoApi | null>(null);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");
  const [estrellas, setEstrellas] = useState(0);
  const [estrellasRep, setEstrellasRep] = useState(0);
  const [comentario, setComentario] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [gracias, setGracias] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/pedidos/${id}`, { headers: authHeaders() });
      if (!res.ok) throw new Error(String(res.status));
      setPedido(await res.json());
      setEstado("listo");
    } catch {
      setEstado("error");
    }
  }, [id]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const conRepartidor = pedido?.tipo_servicio !== "retiro" && !!pedido?.repartidor_nombre;
  const puede = pedido?.estado === "entregado" && !pedido?.resena;

  const enviar = async () => {
    if (!estrellas) {
      setError("Elige de 1 a 5 estrellas para el restaurante.");
      return;
    }
    setEnviando(true);
    setError(null);
    const r = await calificarPedido(id, { estrellas, comentario: comentario.trim(), estrellas_repartidor: conRepartidor && estrellasRep ? estrellasRep : null }, authHeaders());
    setEnviando(false);
    if (!r.success) {
      setError(r.message || "No se pudo guardar la calificación.");
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setGracias(true);
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Pantalla
        etiqueta={pedido ? `Pedido #${pedido.codigo_seguimiento || pedido.id}` : "Tu opinión"}
        titulo="Calificar pedido"
        subtitulo={pedido?.restaurante_nombre ?? undefined}
        onAtras={() => router.back()}
        alto={130}
        pie={puede ? <BotonDegradado texto="Enviar calificación" icono="send-outline" onPress={enviar} cargando={enviando} deshabilitado={!estrellas} /> : undefined}
      >
        {estado === "cargando" ? (
          <Cargando texto="Cargando el pedido…" />
        ) : estado === "error" || !pedido ? (
          <Aviso tipo="error" texto="No pudimos cargar el pedido." accion="Reintentar" onAccion={() => { setEstado("cargando"); cargar(); }} />
        ) : pedido.resena ? (
          <EstadoVacio
            icono="star"
            imagen={imagenes.pedidoEntregado}
            titulo="Ya calificaste este pedido"
            mensaje={`Le diste ${pedido.resena.calificacion_restaurante} de 5 estrellas. ¡Gracias!`}
            accion="Volver"
            onAccion={() => router.back()}
          />
        ) : pedido.estado !== "entregado" ? (
          <EstadoVacio icono="time-outline" titulo="Todavía no llegó" mensaje="Podrás calificar el pedido cuando lo recibas." accion="Volver" onAccion={() => router.back()} />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={18}>
                <Image source={imagenes.pedidoEntregado} style={estilos.ilustracion} resizeMode="contain" accessibilityElementsHidden />
                <Text className="text-17 font-extrabold text-tinta text-center mb-[12px]">¿Qué tal estuvo {pedido.restaurante_nombre || "la comida"}?</Text>
                <Estrellas valor={estrellas} onCambio={setEstrellas} etiqueta="Restaurante" />
                <Text className="text-center text-14 font-bold text-gris mt-[8px]">{TEXTO[estrellas] || "Toca las estrellas"}</Text>
              </Hoja>
            </Aparece>

            {conRepartidor ? (
              <>
                <TituloSeccion titulo={`Repartidor: ${pedido.repartidor_nombre}`} />
                <Aparece indice={1}>
                  <Hoja relleno={16}>
                    <Estrellas valor={estrellasRep} onCambio={setEstrellasRep} tam={32} etiqueta="Repartidor" />
                    <Text className="text-center text-14 font-bold text-gris mt-[8px]">{TEXTO[estrellasRep] || "Opcional"}</Text>
                  </Hoja>
                </Aparece>
              </>
            ) : null}

            <TituloSeccion titulo="Cuéntanos más (opcional)" />
            <Aparece indice={2}>
              <Hoja relleno={14}>
                <TextInput
                  className="min-h-[90px] text-15 text-tinta bg-campo rounded-campo p-[12px] align-top"
                  placeholder="¿Qué te gustó? ¿Qué podemos mejorar?"
                  placeholderTextColor={colores.grisClaro}
                  multiline
                  maxLength={500}
                  value={comentario}
                  onChangeText={setComentario}
                  accessibilityLabel="Comentario"
                />
                <Text className="self-end text-12 text-gris-claro mt-[6px]">{comentario.length}/500</Text>
              </Hoja>
            </Aparece>
            {error ? (
              <View className="mt-[14px]">
                <Aviso tipo="error" texto={error} />
              </View>
            ) : null}
          </>
        )}
      </Pantalla>
      <DialogoApp
        visible={gracias}
        icono="heart"
        titulo="¡Gracias por tu opinión!"
        mensaje="Nos ayuda a que cada pedido salga mejor."
        textoAceptar="Listo"
        onAceptar={() => {
          setGracias(false);
          router.back();
        }}
      />
    </>
  );
}

const estilos = StyleSheet.create({
  ilustracion: { width: "100%", height: 140, marginBottom: 6 },
});
