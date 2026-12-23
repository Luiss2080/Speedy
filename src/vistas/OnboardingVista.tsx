import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
import { Animated, Image, Pressable, Text, useWindowDimensions, View, type ImageSourcePropType, type ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BotonDegradado, useReducirMovimiento } from "../componentes";
import { usePreferencias } from "../stores/usePreferencias";
import { imagenes } from "../tema/imagenes";
import { useColores } from "../tema/useColores";

const PASOS: { imagen: ImageSourcePropType; titulo: string; texto: string }[] = [
  { imagen: imagenes.onboarding1, titulo: "Todo lo que te gusta", texto: "Hamburguesas, pizza, sopas, sushi y café de los locales de tu ciudad, en un solo lugar." },
  { imagen: imagenes.onboarding2, titulo: "Síguelo en vivo", texto: "Mira en qué paso va tu pedido y recibe un aviso cuando sale de la cocina y cuando llega." },
  { imagen: imagenes.onboarding3, titulo: "Paga como quieras", texto: "En efectivo al recibir o con tu tarjeta guardada. Repite tus pedidos favoritos con un toque." },
];

/** Bienvenida de tres pasos la primera vez que se abre la app (con «Saltar» y puntos de paginación). */
export default function OnboardingVista() {
  const colores = useColores();
  const router = useRouter();
  const { repaso } = useLocalSearchParams<{ repaso?: string }>();
  const marcar = usePreferencias((s) => s.marcarOnboarding);
  const reducir = useReducirMovimiento();
  const { width, height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const x = useRef(new Animated.Value(0)).current;
  const lista = useRef<ScrollView>(null);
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
    <View className="flex-1 bg-superficie" style={{ paddingTop: top + 8, paddingBottom: bottom + 20 }}>
      <Stack.Screen options={{ headerShown: false }} />
      <View className="flex-row items-center justify-between px-[24px] h-[44px]">
        <Text className="text-20 font-extrabold text-carmesi-oscuro">Speedy</Text>
        {paso < PASOS.length - 1 ? (
          <Pressable onPress={terminar} hitSlop={12} accessibilityRole="button" accessibilityLabel="Saltar la bienvenida">
            <Text className="text-15.5 font-bold text-gris">Saltar</Text>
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
            <View key={p.titulo} className="items-center justify-center px-[28px]" style={{ width }} accessibilityLabel={`Paso ${i + 1} de ${PASOS.length}: ${p.titulo}`}>
              <View className="bg-naranja/10" style={{ width: tamImagen * 1.05, height: tamImagen * 1.05, borderRadius: tamImagen }} />
              <Animated.View style={{ transform: [{ scale: escala }], opacity: opacidad, marginTop: -tamImagen * 1.05 }}>
                <Image source={p.imagen} style={{ width: tamImagen, height: tamImagen }} resizeMode="contain" accessibilityElementsHidden />
              </Animated.View>
              <View className="mt-[28px] max-w-[520px] items-center">
                <Text className="text-26 font-extrabold text-tinta text-center" accessibilityRole="header">
                  {p.titulo}
                </Text>
                <Text className="mt-[10px] text-16 text-gris text-center leading-23">{p.texto}</Text>
              </View>
            </View>
          );
        })}
      </Animated.ScrollView>

      <View className="flex-row justify-center gap-[8px] mb-[20px]" accessibilityLabel={`Paso ${paso + 1} de ${PASOS.length}`}>
        {PASOS.map((p, i) => {
          const rango = [(i - 1) * width, i * width, (i + 1) * width];
          const ancho = x.interpolate({ inputRange: rango, outputRange: [8, 26, 8], extrapolate: "clamp" });
          const color = x.interpolate({ inputRange: rango, outputRange: [colores.linea, colores.carmesi, colores.linea], extrapolate: "clamp" });
          return <Animated.View key={p.titulo} className="h-[8px] rounded-[4px]" style={{ width: ancho, backgroundColor: color }} />;
        })}
      </View>
      <View className="px-[24px] w-full max-w-[520px] self-center">
        <BotonDegradado texto={paso >= PASOS.length - 1 ? "Empezar" : "Siguiente"} icono={paso >= PASOS.length - 1 ? "rocket-outline" : "arrow-forward"} onPress={siguiente} />
      </View>
    </View>
  );
}
