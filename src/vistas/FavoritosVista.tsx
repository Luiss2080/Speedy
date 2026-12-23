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
          <View style={estilos.grilla}>
            {favoritos.map((f, i) => (
              <Aparece key={f.id} indice={i} style={[estilos.celda, { width: celda }]}>
                <Hoja relleno={0} onPress={() => router.push(`/producto/${f.id}` as any)} etiqueta={`${f.nombre}, ${formatoMonto(Number(f.precio) || 0)}`}>
                  <MarcadorImagen valor={f.imagen} tipo="producto" nombre={f.nombre} style={estilos.foto} />
                  <View style={{ padding: 12 }}>
                    <Text style={estilos.nombre} numberOfLines={2}>
                      {f.nombre}
                    </Text>
                    <Text style={estilos.precio}>{formatoMonto(Number(f.precio) || 0)}</Text>
                  </View>
                </Hoja>
                {/* El corazón va fuera de la tarjeta pulsable: un botón dentro de otro no es válido en web. */}
                <Pressable
                  onPress={() => toggleFavorito({ id: f.id, nombre: f.nombre, imagen: f.imagen, precio: f.precio } as any)}
                  style={estilos.corazon}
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
  grilla: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 14 },
  celda: { width: "48%" },
  foto: { width: "100%", height: 120, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  corazon: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colores.blanco,
    alignItems: "center",
    justifyContent: "center",
  },
  nombre: { fontSize: 14.5, fontWeight: "700", color: colores.tinta, minHeight: 38 },
  precio: { marginTop: 4, fontSize: 15, fontWeight: "800", color: colores.carmesiOscuro },
});
