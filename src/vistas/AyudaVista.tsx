import { Stack, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Linking, StyleSheet, Text, View } from "react-native";

import { Acordeon, Aparece, Campo, Chips, EstadoVacio, Hoja, OpcionHoja, Pantalla, TituloSeccion, useToast } from "../componentes";
import { colores } from "../tema/tokens";
import { normalizar } from "../utils/listas";

type Tema = "todas" | "pedidos" | "pagos" | "cuenta";

const TEMAS: { id: Tema; texto: string }[] = [
  { id: "todas", texto: "Todas" },
  { id: "pedidos", texto: "Pedidos" },
  { id: "pagos", texto: "Pagos" },
  { id: "cuenta", texto: "Cuenta" },
];

const PREGUNTAS: { tema: Exclude<Tema, "todas">; p: string; r: string }[] = [
  {
    tema: "pedidos",
    p: "¿Cómo sigo mi pedido?",
    r: "Entra a Pedidos y toca el pedido en curso. Verás en qué paso va (en la cocina, en camino o entregado), quién es tu repartidor y su teléfono. La pantalla se actualiza sola y te llega una notificación en cada cambio.",
  },
  {
    tema: "pedidos",
    p: "¿Puedo cancelar un pedido?",
    r: "Sí, mientras el restaurante no lo haya aceptado. Después, haz un reclamo desde el pedido y lo revisamos contigo.",
  },
  {
    tema: "pedidos",
    p: "Me llegó algo mal o incompleto",
    r: "En Pedidos, toca los tres puntos del pedido y elige «Tuve un problema». Puedes seguir el estado del reclamo en Mis reclamos; te respondemos el mismo día.",
  },
  {
    tema: "pedidos",
    p: "¿Cómo repito un pedido?",
    r: "En Pedidos, toca «Repetir pedido». Lo agregamos al carrito con los precios de hoy y te avisamos si algún plato ya no está disponible.",
  },
  {
    tema: "pagos",
    p: "¿Cómo me devuelven el dinero?",
    r: "Si pagaste con tarjeta, el reembolso vuelve a la misma tarjeta en 3 a 7 días hábiles. En efectivo no se cobra hasta la entrega.",
  },
  {
    tema: "pagos",
    p: "¿Qué guardan de mi tarjeta?",
    r: "Solo si es de crédito o débito y sus 4 últimos números, para que la reconozcas. Nunca guardamos el número completo ni el código de seguridad.",
  },
  {
    tema: "pagos",
    p: "¿Cómo uso un cupón?",
    r: "En el carrito, escribe el código en «Cupón» y toca Aplicar. El descuento nunca supera el subtotal de los platos.",
  },
  {
    tema: "cuenta",
    p: "¿Cómo apago las notificaciones de promociones?",
    r: "En Perfil → Preferencias, apaga «Promociones». Seguirás recibiendo los avisos de tus pedidos, salvo que también los apagues.",
  },
  {
    tema: "cuenta",
    p: "¿Cómo cambio mi contraseña?",
    r: "En Perfil → Cambiar contraseña. Te pedimos la actual y una nueva de al menos 8 caracteres, con letras y números.",
  },
];

export default function AyudaVista() {
  const router = useRouter();
  const toast = useToast((s) => s.mostrar);
  const [abierta, setAbierta] = useState<string | null>(PREGUNTAS[0].p);
  const [tema, setTema] = useState<Tema>("todas");
  const [busqueda, setBusqueda] = useState("");

  const visibles = useMemo(() => {
    const q = normalizar(busqueda);
    return PREGUNTAS.filter((x) => (tema === "todas" || x.tema === tema) && (!q || normalizar(`${x.p} ${x.r}`).includes(q)));
  }, [tema, busqueda]);

  const abrir = (url: string, que: string) => () =>
    Linking.openURL(url).catch(() => toast({ tipo: "error", texto: `Este dispositivo no puede abrir ${que}.` }));

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Pantalla etiqueta="Soporte" titulo="Centro de ayuda" subtitulo="Estamos para ayudarte" onAtras={() => router.back()} alto={120}>
        <Aparece>
          <Hoja relleno={12} esquina>
            <OpcionHoja icono="chatbubbles-outline" titulo="Mis reclamos" detalle="Sigue el estado o haz uno nuevo" onPress={() => router.push("/perfil/reclamos" as any)} ultima />
          </Hoja>
        </Aparece>

        <TituloSeccion titulo="Preguntas frecuentes" />
        <Aparece indice={1}>
          <Campo etiqueta="Buscar en la ayuda" icono="search-outline" value={busqueda} onChangeText={setBusqueda} returnKeyType="search" />
        </Aparece>
        <Aparece indice={2} style={{ marginBottom: 12 }}>
          <Chips opciones={TEMAS} valor={tema} onCambio={setTema} desplazable />
        </Aparece>
        <Aparece indice={3}>
          {visibles.length ? (
            <Hoja relleno={6}>
              {visibles.map((q, i) => (
                <Acordeon key={q.p} titulo={q.p} abierto={abierta === q.p} onCambio={() => setAbierta(abierta === q.p ? null : q.p)} ultima={i === visibles.length - 1}>
                  <Text style={estilos.respuesta}>{q.r}</Text>
                </Acordeon>
              ))}
            </Hoja>
          ) : (
            <EstadoVacio icono="search-outline" titulo="Sin resultados" mensaje="Prueba con otras palabras o escríbenos." />
          )}
        </Aparece>

        <TituloSeccion titulo="Contáctanos" />
        <Aparece indice={4}>
          <Hoja relleno={12}>
            <OpcionHoja icono="call-outline" titulo="Llámanos" detalle="De 8:00 a 23:00, todos los días" onPress={abrir("tel:+59170000000", "llamadas")} />
            <OpcionHoja icono="chatbubble-ellipses-outline" titulo="Mensaje de texto" detalle="Respuesta en minutos" onPress={abrir("sms:+59170000000", "mensajes")} />
            <OpcionHoja icono="mail-outline" titulo="Correo" detalle="soporte@speedy.app" onPress={abrir("mailto:soporte@speedy.app", "el correo")} ultima />
          </Hoja>
        </Aparece>
        <View style={{ alignItems: "center", marginTop: 16 }}>
          <Text style={estilos.pie}>Términos, privacidad y versión en Perfil → Acerca de Speedy.</Text>
        </View>
      </Pantalla>
    </>
  );
}

const estilos = StyleSheet.create({
  respuesta: { fontSize: 14, color: colores.gris, lineHeight: 20 },
  pie: { fontSize: 12.5, color: colores.grisClaro, textAlign: "center" },
});
