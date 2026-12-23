import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Aparece, EstadoVacio, Hoja, MarcadorImagen, Pantalla, useDisposicion } from "../componentes";
import { useFavoritos } from "../context/ContextoFavoritos";
import { imagenes } from "../tema/imagenes";
import { colores, formatoMonto } from "../tema/tokens";

export default function FavoritosVista() {
  const router = useRouter();
  // 2 columnas en celular, 3 en tablet y 4 en pantallas grandes.
  const { columnas } = useDisposicion();
  const celda = columnas >= 3 ? "23.5%" : columnas === 2 ? "31.8%" : "48%";
  const { favoritos, toggleFavorito } = useFavoritos();

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Pantalla
        etiqueta="Tu lista"
        titulo="Mis favoritos"
        subtitulo={favoritos.length ? `${favoritos.length} ${favoritos.length === 1 ? "plato guardado" : "platos guardados"}` : "Guarda lo que más te gusta"}
        onAtras={() => router.back()}
        alto={120}
      >
        {favoritos.length === 0 ? (
          <EstadoVacio
            icono="heart-outline"
            imagen={imagenes.vacioFavoritos}
            titulo="Aún no tienes favoritos"
            mensaje="Toca el corazón en un plato para encontrarlo rápido aquí."
            accion="Explorar platos"
            onAccion={() => router.push("/(client-tabs)/explorar" as any)}
          />
        ) : (
          <View className="flex-row flex-wrap justify-between gap-y-[14px]">
            {favoritos.map((f, i) => (
              <Aparece key={f.id} indice={i} className="w-[48%]" style={{ width: celda }}>
                <Hoja relleno={0} onPress={() => router.push(`/producto/${f.id}` as any)} etiqueta={`${f.nombre}, ${formatoMonto(Number(f.precio) || 0)}`}>
                  <MarcadorImagen valor={f.imagen} tipo="producto" nombre={f.nombre} style={estilos.foto} />
                  <View className="p-[12px]">
                    <Text className="text-[14.5px] font-bold text-tinta min-h-[38px]" numberOfLines={2}>
                      {f.nombre}
                    </Text>
                    <Text className="mt-[4px] text-[15px] font-extrabold text-carmesi-oscuro">{formatoMonto(Number(f.precio) || 0)}</Text>
                  </View>
                </Hoja>
                {/* El corazón va fuera de la tarjeta pulsable: un botón dentro de otro no es válido en web. */}
                <Pressable
                  onPress={() => toggleFavorito({ id: f.id, nombre: f.nombre, imagen: f.imagen, precio: f.precio } as any)}
                  className="absolute top-[10px] right-[10px] w-[34px] h-[34px] rounded-[17px] bg-white items-center justify-center"
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={`Quitar ${f.nombre} de favoritos`}
                >
                  <Ionicons name="heart" size={18} color={colores.carmesi} />
                </Pressable>
              </Aparece>
            ))}
          </View>
        )}
      </Pantalla>
    </>
  );
}

const estilos = StyleSheet.create({
  foto: { width: "100%", height: 120, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
});
