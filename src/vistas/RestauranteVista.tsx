import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Aparece, Aviso, BotonDegradado, Cargando, Chips, EstadoVacio, Grilla, Hoja, MarcadorImagen, Pantalla } from "../componentes";
import { useCarrito } from "../context/ContextoCarrito";
import { useRestauranteControlador } from "../controladores/useRestauranteControlador";
import { fuenteImagen } from "../tema/imagenes";
import { colores, formatoMonto, radios } from "../tema/tokens";

export default function RestauranteVista() {
  const router = useRouter();
  const { restaurante: r, secciones, seccion, setSeccion, productos, estado, reintentar, recargar } = useRestauranteControlador();
  const { cantidadItems, total } = useCarrito();
  const [recargando, setRecargando] = useState(false);

  const tiempo = r?.tiempo_estimado_min ? `${r.tiempo_estimado_min}–${r.tiempo_estimado_max ?? r.tiempo_estimado_min + 15} min` : "30–45 min";
  const envio = Number(r?.costo_envio_base) || 0;
  const cerrado = r?.estado && r.estado !== "abierto";

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Pantalla
        etiqueta={cerrado ? "Cerrado ahora" : "Abierto"}
        titulo={r?.nombre || (estado === "cargando" ? "Cargando…" : "Restaurante")}
        subtitulo={r?.descripcion}
        imagen={r ? fuenteImagen(r.imagen_portada, "portada", r.nombre) : undefined}
        onAtras={() => router.back()}
        acciones={[{ icono: "bag-handle-outline", etiqueta: "Ver carrito", insignia: cantidadItems, onPress: () => router.push("/carrito" as any) }]}
        alto={190}
        solape={40}
        recargando={recargando}
        onRecargar={async () => {
          setRecargando(true);
          await recargar();
          setRecargando(false);
        }}
        pie={
          cantidadItems > 0 ? (
            <BotonDegradado
              texto={`Ver carrito · ${cantidadItems} ${cantidadItems === 1 ? "plato" : "platos"} · ${formatoMonto(total)}`}
              icono="bag-check-outline"
              onPress={() => router.push("/carrito" as any)}
            />
          ) : undefined
        }
      >
        {estado === "cargando" ? (
          <Cargando texto="Cargando el menú…" />
        ) : estado === "error" ? (
          <Aviso tipo="error" texto="No pudimos cargar este restaurante." accion="Reintentar" onAccion={reintentar} />
        ) : estado === "noExiste" || !r ? (
          <EstadoVacio icono="storefront-outline" titulo="Restaurante no encontrado" mensaje="Puede que ya no esté en Speedy." accion="Volver" onAccion={() => router.back()} />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={14}>
                <View className="flex-row items-center">
                  <Dato icono="star" color={colores.aviso} valor={Number(r.calificacion || 0).toFixed(1)} texto="Calificación" />
                  <View className="h-[32px] bg-linea" style={estilos.divisor} />
                  <Dato icono="time-outline" valor={tiempo} texto="Entrega" />
                  <View className="h-[32px] bg-linea" style={estilos.divisor} />
                  <Dato icono="bicycle-outline" color={colores.exito} valor={envio ? formatoMonto(envio) : "Gratis"} texto="Envío" />
                </View>
                {r.direccion_texto ? (
                  <View className="flex-row items-center gap-[6px] mt-[12px] pt-[12px]" style={estilos.direccion}>
                    <Ionicons name="location-outline" size={16} color={colores.gris} />
                    <Text className="flex-1 text-[13.5px] text-gris" numberOfLines={1}>
                      {r.direccion_texto}
                    </Text>
                  </View>
                ) : null}
              </Hoja>
            </Aparece>

            {cerrado ? (
              <View className="mt-[14px]">
                <Aviso tipo="aviso" texto="El restaurante está cerrado. Puedes ver el menú, pero no recibirá pedidos ahora." />
              </View>
            ) : null}

            {secciones.length > 2 ? (
              <Aparece indice={1} className="mt-[16px]">
                <Chips opciones={secciones.map((s) => ({ id: s, texto: s }))} valor={seccion} onCambio={setSeccion} desplazable />
              </Aparece>
            ) : null}

            <View className="mt-[16px]">
              {productos.length === 0 ? (
                <EstadoVacio icono="restaurant-outline" titulo="Menú vacío" mensaje="Este restaurante todavía no cargó sus platos." />
              ) : (
                <Grilla>{productos.map((p, i) => (
                  <Aparece key={p.id} indice={i} className="mb-[12px]">
                    <Hoja
                      relleno={12}
                      onPress={p.disponible ? () => router.push(`/producto/${p.id}` as any) : undefined}
                      etiqueta={`${p.nombre}, ${formatoMonto(p.precio)}${p.disponible ? "" : ", agotado"}`}
                    >
                      <View className="flex-row gap-[12px] items-center" style={!p.disponible && { opacity: 0.5 }}>
                        <View className="flex-1">
                          <Text className="text-[15.5px] font-extrabold text-tinta" numberOfLines={2}>
                            {p.nombre}
                          </Text>
                          {p.descripcion ? (
                            <Text className="text-[13px] text-gris mt-[3px] leading-[18px]" numberOfLines={2}>
                              {p.descripcion}
                            </Text>
                          ) : null}
                          <Text className="text-[15.5px] font-extrabold text-carmesi-oscuro mt-[6px]">{p.disponible ? formatoMonto(p.precio) : "Agotado"}</Text>
                        </View>
                        <View>
                          <MarcadorImagen valor={p.imagen} tipo="producto" nombre={`${p.nombre} ${p.descripcion}`} style={estilos.platoFoto} />
                          {p.disponible ? (
                            <View className="absolute -right-[4px] -bottom-[4px] w-[32px] h-[32px] rounded-campo bg-carmesi items-center justify-center border-[2px] border-white">
                              <Ionicons name="add" size={18} color={colores.blanco} />
                            </View>
                          ) : null}
                        </View>
                      </View>
                    </Hoja>
                  </Aparece>
                ))}</Grilla>
              )}
            </View>
          </>
        )}
      </Pantalla>
    </>
  );
}

function Dato({ icono, valor, texto, color = colores.carmesi }: { icono: keyof typeof Ionicons.glyphMap; valor: string; texto: string; color?: string }) {
  return (
    <View className="flex-1 items-center" accessible accessibilityLabel={`${texto}: ${valor}`}>
      <View className="flex-row items-center gap-[4px]">
        <Ionicons name={icono} size={16} color={color} />
        <Text className="text-[15px] font-extrabold text-tinta">{valor}</Text>
      </View>
      <Text className="text-[12px] text-gris mt-[2px]">{texto}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  divisor: { width: StyleSheet.hairlineWidth },
  direccion: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colores.linea },
  platoFoto: { width: 96, height: 96, borderRadius: radios.campo },
});
