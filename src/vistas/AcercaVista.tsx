import Constants from "expo-constants";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";

import { Aparece, Chips, Hoja, OpcionHoja, Pantalla, TituloSeccion } from "../componentes";
import { colores } from "../tema/tokens";

type Seccion = "acerca" | "terminos" | "privacidad";

const SECCIONES: { id: Seccion; texto: string }[] = [
  { id: "acerca", texto: "Acerca de" },
  { id: "terminos", texto: "Términos" },
  { id: "privacidad", texto: "Privacidad" },
];

const TERMINOS: [string, string][] = [
  ["Uso del servicio", "Speedy conecta a clientes, restaurantes y repartidores. Al hacer un pedido aceptas pagar el total que ves en el carrito antes de confirmar."],
  ["Pedidos y cancelaciones", "Puedes cancelar mientras el restaurante no haya aceptado el pedido. Si algo llega mal, haz un reclamo desde el pedido en las 24 horas siguientes."],
  ["Precios y cupones", "Los precios los fija cada restaurante y pueden cambiar. Un cupón nunca descuenta más que el subtotal de los platos."],
  ["Cuenta", "Eres responsable de cuidar tu contraseña. Si crees que alguien entró a tu cuenta, cámbiala desde Perfil."],
];

const PRIVACIDAD: [string, string][] = [
  ["Qué guardamos", "Tu nombre, correo, teléfono, direcciones de entrega, tus pedidos, reclamos y preferencias. De las tarjetas, solo si son de crédito o débito y sus 4 últimos números."],
  ["Para qué", "Para entregar tus pedidos, avisarte de su estado, atender tus reclamos y mostrarte tus estadísticas. No vendemos tus datos."],
  ["Quién los ve", "El restaurante y el repartidor ven solo lo necesario para tu pedido: tu nombre, la dirección y el teléfono de contacto."],
  ["Tus decisiones", "Puedes apagar las notificaciones de promociones o de pedidos en Preferencias y editar tus datos en Perfil."],
];

/** Acerca de Speedy, términos y privacidad, con la versión de la app. */
export default function AcercaVista() {
  const router = useRouter();
  const { seccion: inicial } = useLocalSearchParams<{ seccion?: Seccion }>();
  const [seccion, setSeccion] = useState<Seccion>(SECCIONES.some((s) => s.id === inicial) ? (inicial as Seccion) : "acerca");
  const version = Constants.expoConfig?.version ?? "1.0.0";

  const textos = seccion === "terminos" ? TERMINOS : PRIVACIDAD;
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Pantalla etiqueta="Speedy" titulo="Acerca de" subtitulo={`Versión ${version}`} onAtras={() => router.back()} alto={120}>
        <Aparece>
          <Chips opciones={SECCIONES} valor={seccion} onCambio={setSeccion} desplazable />
        </Aparece>

        {seccion === "acerca" ? (
          <>
            <Aparece indice={1} style={{ marginTop: 16 }}>
              <Hoja esquina>
                <View style={estilos.marca}>
                  <Image source={require("../../assets/images/marca/icon.png")} style={estilos.logo} accessibilityIgnoresInvertColors accessibilityElementsHidden />
                  <View style={{ flex: 1 }}>
                    <Text style={estilos.nombre}>Speedy</Text>
                    <Text style={estilos.lema}>Tu delivery, al instante</Text>
                  </View>
                </View>
                <Text style={estilos.parrafo}>
                  Pide a los restaurantes de tu ciudad, sigue tu pedido en vivo y paga en efectivo o con tarjeta. Los repartidores y los locales trabajan
                  desde la misma app.
                </Text>
              </Hoja>
            </Aparece>
            <TituloSeccion titulo="Información" />
            <Aparece indice={2}>
              <Hoja relleno={12}>
                <OpcionHoja icono="information-circle-outline" titulo="Versión" detalle={`${version} (${Constants.expoConfig?.sdkVersion ? `Expo ${Constants.expoConfig.sdkVersion}` : "Expo"})`} />
                <OpcionHoja icono="document-text-outline" titulo="Términos y condiciones" onPress={() => setSeccion("terminos")} />
                <OpcionHoja icono="shield-checkmark-outline" titulo="Privacidad" onPress={() => setSeccion("privacidad")} />
                <OpcionHoja icono="help-circle-outline" titulo="Centro de ayuda" onPress={() => router.push("/perfil/ayuda" as any)} ultima />
              </Hoja>
            </Aparece>
          </>
        ) : (
          <Aparece indice={1} style={{ marginTop: 16 }}>
            <Hoja>
              {textos.map(([t, p], i) => (
                <View key={t} style={[estilos.bloque, i < textos.length - 1 && estilos.linea]}>
                  <Text style={estilos.subtitulo}>{t}</Text>
                  <Text style={estilos.parrafo}>{p}</Text>
                </View>
              ))}
            </Hoja>
          </Aparece>
        )}
      </Pantalla>
    </>
  );
}

const estilos = StyleSheet.create({
  marca: { flexDirection: "row", alignItems: "center", gap: 14 },
  logo: { width: 64, height: 64, borderRadius: 18 },
  nombre: { fontSize: 22, fontWeight: "800", color: colores.tinta },
  lema: { fontSize: 14, color: colores.gris },
  parrafo: { fontSize: 14, color: colores.gris, lineHeight: 21, marginTop: 10 },
  bloque: { paddingVertical: 12 },
  linea: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colores.linea },
  subtitulo: { fontSize: 15.5, fontWeight: "800", color: colores.tinta },
});
