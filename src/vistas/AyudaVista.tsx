import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";

import { Aparece, Hoja, OpcionHoja, Pantalla, TituloSeccion } from "../componentes";
import { colores } from "../tema/tokens";

const PREGUNTAS = [
  {
    p: "¿Cómo sigo mi pedido?",
    r: "Entra a Pedidos y toca el pedido en curso. Verás en qué paso va (en la cocina, en camino o entregado), quién es tu repartidor y su teléfono. La pantalla se actualiza sola.",
  },
  {
    p: "¿Puedo cancelar un pedido?",
    r: "Sí, mientras el restaurante no lo haya aceptado. Después, escríbenos y lo revisamos contigo.",
  },
  {
    p: "¿Cómo me devuelven el dinero?",
    r: "Si pagaste con tarjeta, el reembolso vuelve a la misma tarjeta en 3 a 7 días hábiles. En efectivo no se cobra hasta la entrega.",
  },
  {
    p: "Me llegó algo mal o incompleto",
    r: "Escríbenos desde aquí con el número de pedido y una foto. Te respondemos el mismo día.",
  },
];

export default function AyudaVista() {
  const router = useRouter();
  const [abierta, setAbierta] = useState<number | null>(0);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Pantalla etiqueta="Soporte" titulo="Centro de ayuda" subtitulo="Estamos para ayudarte" onAtras={() => router.back()} alto={120}>
        <TituloSeccion titulo="Preguntas frecuentes" />
        <Aparece>
          <Hoja relleno={6}>
            {PREGUNTAS.map((q, i) => {
              const abierto = abierta === i;
              return (
                <View key={q.p} style={[estilos.pregunta, i < PREGUNTAS.length - 1 && estilos.linea]}>
                  <Pressable
                    onPress={() => setAbierta(abierto ? null : i)}
                    style={estilos.preguntaFila}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: abierto }}
                    accessibilityLabel={q.p}
                  >
                    <Text style={estilos.preguntaTexto}>{q.p}</Text>
                    <Ionicons name={abierto ? "chevron-up" : "chevron-down"} size={18} color={colores.gris} />
                  </Pressable>
                  {abierto ? <Text style={estilos.respuesta}>{q.r}</Text> : null}
                </View>
              );
            })}
          </Hoja>
        </Aparece>

        <TituloSeccion titulo="Contáctanos" />
        <Aparece indice={1}>
          <Hoja relleno={12}>
            <OpcionHoja icono="call-outline" titulo="Llámanos" detalle="De 8:00 a 23:00, todos los días" onPress={() => Linking.openURL("tel:+59170000000")} />
            <OpcionHoja icono="chatbubbles-outline" titulo="Mensaje de texto" detalle="Respuesta en minutos" onPress={() => Linking.openURL("sms:+59170000000")} />
            <OpcionHoja icono="mail-outline" titulo="Correo" detalle="soporte@speedy.app" onPress={() => Linking.openURL("mailto:soporte@speedy.app")} ultima />
          </Hoja>
        </Aparece>
      </Pantalla>
    </>
  );
}

const estilos = StyleSheet.create({
  pregunta: { paddingHorizontal: 12, paddingVertical: 4 },
  linea: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colores.linea },
  preguntaFila: { flexDirection: "row", alignItems: "center", minHeight: 52, gap: 10 },
  preguntaTexto: { flex: 1, fontSize: 15.5, fontWeight: "700", color: colores.tinta },
  respuesta: { fontSize: 14, color: colores.gris, lineHeight: 20, paddingBottom: 12 },
});
