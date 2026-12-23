import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
import { Animated, Image, Pressable, StyleSheet, Text, useWindowDimensions, View, type ImageSourcePropType } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BotonDegradado, useReducirMovimiento } from "../componentes";
import { usePreferencias } from "../stores/usePreferencias";
import { imagenes } from "../tema/imagenes";
import { colores } from "../tema/tokens";

const PASOS: { imagen: ImageSourcePropType; titulo: string; texto: string }[] = [
  { imagen: imagenes.onboarding1, titulo: "Todo lo que te gusta", texto: "Hamburguesas, pizza, sopas, sushi y café de los locales de tu ciudad, en un solo lugar." },
  { imagen: imagenes.onboarding2, titulo: "Síguelo en vivo", texto: "Mira en qué paso va tu pedido y recibe un aviso cuando sale de la cocina y cuando llega." },
  { imagen: imagenes.onboarding3, titulo: "Paga como quieras", texto: "En efectivo al recibir o con tu tarjeta guardada. Repite tus pedidos favoritos con un toque." },
];

/** Bienvenida de tres pasos la primera vez que se abre la app (con «Saltar» y puntos de paginación). */
export default function OnboardingVista() {
  const router = useRouter();
  const { repaso } = useLocalSearchParams<{ repaso?: string }>();
  const marcar = usePreferencias((s) => s.marcarOnboarding);
  const reducir = useReducirMovimiento();
  const { width, height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const x = useRef(new Animated.Value(0)).current;
  const lista = useRef<any>(null);
  const [paso, setPaso] = useState(0);
  const tamImagen = Math.min(width * 0.72, height * 0.42, 380);

  const terminar = () => {
    marcar();
    if (repaso && router.canGoBack()) router.back();
    else router.replace("/");
  };
  const siguiente = () => {
    if (paso >= PASOS.length - 1) return terminar();
    lista.current?.scrollTo({ x: (paso + 1) * width, animated: !reducir });
    setPaso(paso + 1);
  };

  return (
    <View style={[estilos.raiz, { paddingTop: top + 8, paddingBottom: bottom + 20 }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={estilos.barra}>
        <Text style={estilos.marca}>Speedy</Text>
        {paso < PASOS.length - 1 ? (
          <Pressable onPress={terminar} hitSlop={12} accessibilityRole="button" accessibilityLabel="Saltar la bienvenida">
            <Text style={estilos.saltar}>Saltar</Text>
          </Pressable>
        ) : null}
      </View>

      <Animated.ScrollView
        ref={lista}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x } } }], { useNativeDriver: false })}
        onMomentumScrollEnd={(e) => setPaso(Math.round(e.nativeEvent.contentOffset.x / width))}
        style={{ flex: 1 }}
      >
        {PASOS.map((p, i) => {
          const rango = [(i - 1) * width, i * width, (i + 1) * width];
          const escala = reducir ? 1 : x.interpolate({ inputRange: rango, outputRange: [0.8, 1, 0.8], extrapolate: "clamp" });
          const opacidad = reducir ? 1 : x.interpolate({ inputRange: rango, outputRange: [0.3, 1, 0.3], extrapolate: "clamp" });
          return (
            <View key={p.titulo} style={[estilos.pagina, { width }]} accessibilityLabel={`Paso ${i + 1} de ${PASOS.length}: ${p.titulo}`}>
              <View style={[estilos.halo, { width: tamImagen * 1.05, height: tamImagen * 1.05, borderRadius: tamImagen }]} />
              <Animated.View style={{ transform: [{ scale: escala }], opacity: opacidad, marginTop: -tamImagen * 1.05 }}>
                <Image source={p.imagen} style={{ width: tamImagen, height: tamImagen }} resizeMode="contain" accessibilityElementsHidden />
              </Animated.View>
              <View style={estilos.textos}>
                <Text style={estilos.titulo} accessibilityRole="header">
                  {p.titulo}
                </Text>
                <Text style={estilos.texto}>{p.texto}</Text>
              </View>
            </View>
          );
        })}
      </Animated.ScrollView>

      <View style={estilos.puntos} accessibilityLabel={`Paso ${paso + 1} de ${PASOS.length}`}>
        {PASOS.map((p, i) => {
          const rango = [(i - 1) * width, i * width, (i + 1) * width];
          const ancho = x.interpolate({ inputRange: rango, outputRange: [8, 26, 8], extrapolate: "clamp" });
          const color = x.interpolate({ inputRange: rango, outputRange: [colores.linea, colores.carmesi, colores.linea], extrapolate: "clamp" });
          return <Animated.View key={p.titulo} style={[estilos.punto, { width: ancho, backgroundColor: color }]} />;
        })}
      </View>
      <View style={estilos.pie}>
        <BotonDegradado texto={paso >= PASOS.length - 1 ? "Empezar" : "Siguiente"} icono={paso >= PASOS.length - 1 ? "rocket-outline" : "arrow-forward"} onPress={siguiente} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: colores.blanco },
  barra: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 24, height: 44 },
  marca: { fontSize: 20, fontWeight: "800", color: colores.carmesiOscuro },
  saltar: { fontSize: 15.5, fontWeight: "700", color: colores.gris },
  pagina: { alignItems: "center", justifyContent: "center", paddingHorizontal: 28 },
  halo: { backgroundColor: "#FFF4EC" },
  textos: { marginTop: 28, maxWidth: 520, alignItems: "center" },
  titulo: { fontSize: 26, fontWeight: "800", color: colores.tinta, textAlign: "center" },
  texto: { marginTop: 10, fontSize: 16, color: colores.gris, textAlign: "center", lineHeight: 23 },
  puntos: { flexDirection: "row", justifyContent: "center", gap: 8, marginBottom: 20 },
  punto: { height: 8, borderRadius: 4 },
  pie: { paddingHorizontal: 24, width: "100%", maxWidth: 520, alignSelf: "center" },
});
