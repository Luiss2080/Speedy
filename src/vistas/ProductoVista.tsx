import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { Pressable, Text, TextInput, View } from "react-native";

import { Aparece, Aviso, BotonDegradado, Cargando, EstadoVacio, Hoja, Pantalla, TituloSeccion } from "../componentes";
import { useProductoControlador } from "../controladores/useProductoControlador";
import { fuenteImagen } from "../tema/imagenes";
import { formatoMonto } from "../tema/tokens";
import { useColores } from "../tema/useColores";

export default function ProductoVista() {
  const colores = useColores();
  const router = useRouter();
  const c = useProductoControlador();
  const p = c.producto;

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Pantalla
        etiqueta={p?.restaurante}
        titulo={p?.nombre || (c.estado === "cargando" ? "Cargando…" : "Plato")}
        subtitulo={p ? formatoMonto(p.precio) : undefined}
        imagen={p ? fuenteImagen(p.imagen, "producto", `${p.nombre} ${p.descripcion ?? ""}`) : undefined}
        onAtras={() => router.back()}
        acciones={
          p
            ? [{ icono: c.esFavorito ? "heart" : "heart-outline", etiqueta: c.esFavorito ? "Quitar de favoritos" : "Guardar en favoritos", onPress: c.toggleFavorito }]
            : []
        }
        alto={220}
        solape={36}
        pie={
          p && p.disponible ? (
            <View className="flex-row items-center gap-[12px]">
              <View className="flex-row items-center gap-[6px] bg-carmesi-suave rounded-pildora p-[4px]" accessibilityLabel={`Cantidad: ${c.cantidad}`}>
                <BotonCantidad icono="remove" etiqueta="Uno menos" onPress={c.decrementarCantidad} deshabilitado={c.cantidad <= 1} />
                <Text className="min-w-[24px] text-center text-17 font-extrabold text-tinta">{c.cantidad}</Text>
                <BotonCantidad icono="add" etiqueta="Uno más" onPress={c.incrementarCantidad} />
              </View>
              <View className="flex-1">
                <BotonDegradado texto={`Agregar · ${formatoMonto(c.total)}`} icono="bag-add-outline" onPress={c.agregarAlCarrito} />
              </View>
            </View>
          ) : undefined
        }
      >
        {c.estado === "cargando" ? (
          <Cargando texto="Cargando el plato…" />
        ) : c.estado === "error" ? (
          <Aviso tipo="error" texto="No pudimos cargar este plato." accion="Reintentar" onAccion={c.reintentar} />
        ) : c.estado === "noExiste" || !p ? (
          <EstadoVacio icono="fast-food-outline" titulo="Plato no encontrado" mensaje="Puede que el restaurante lo haya quitado del menú." accion="Volver" onAccion={() => router.back()} />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={16}>
                {p.descripcion ? <Text className="text-15 text-tinta leading-22">{p.descripcion}</Text> : null}
                <View className="flex-row flex-wrap gap-[8px] mt-[12px]">
                  {p.tiempoPreparacion ? <Etiqueta icono="time-outline" texto={p.tiempoPreparacion} /> : null}
                  {p.calorias ? <Etiqueta icono="flame-outline" texto={`${p.calorias} kcal`} /> : null}
                  <Etiqueta icono="pricetag-outline" texto={formatoMonto(p.precio)} />
                </View>
                {!p.disponible ? (
                  <View className="mt-[12px]">
                    <Aviso tipo="aviso" texto="Este plato está agotado por ahora." />
                  </View>
                ) : null}
              </Hoja>
            </Aparece>

            {p.extrasDisponibles?.length ? (
              <>
                <TituloSeccion titulo="Personaliza tu plato" />
                <Aparece indice={1}>
                  <Hoja relleno={8}>
                    {p.extrasDisponibles.map((e, i) => {
                      const marcado = c.extrasSeleccionados.includes(e.id);
                      return (
                        <Pressable
                          key={e.id}
                          onPress={() => c.toggleExtra(e.id)}
                          className={`flex-row items-center gap-[12px] min-h-[52px] px-[8px] ${i < p.extrasDisponibles!.length - 1 ? 'border-b-hairline border-b-linea' : ''}`}
                          accessibilityRole="checkbox"
                          accessibilityState={{ checked: marcado }}
                          accessibilityLabel={`${e.nombre}${e.precio ? `, más ${formatoMonto(e.precio)}` : ""}`}
                        >
                          <View className={`w-[24px] h-[24px] rounded-[8px] border-[2px] items-center justify-center ${marcado ? 'bg-carmesi border-carmesi' : 'border-linea'}`}>
                            {marcado ? <Ionicons name="checkmark" size={16} color={colores.blanco} /> : null}
                          </View>
                          <Text className="flex-1 text-15 text-tinta font-semibold">{e.nombre}</Text>
                          <Text className="text-14 font-bold text-gris">{e.precio ? `+${formatoMonto(e.precio)}` : "Gratis"}</Text>
                        </Pressable>
                      );
                    })}
                  </Hoja>
                </Aparece>
              </>
            ) : null}

            <TituloSeccion titulo="Indicaciones para la cocina" />
            <Aparece indice={2}>
              <Hoja relleno={14}>
                <TextInput
                  className="min-h-[80px] text-15 text-tinta bg-campo rounded-campo p-[12px] align-top"
                  placeholder="Por ejemplo: sin cebolla, salsa aparte…"
                  placeholderTextColor={colores.grisClaro}
                  multiline
                  maxLength={200}
                  value={c.instrucciones}
                  onChangeText={c.setInstrucciones}
                  accessibilityLabel="Indicaciones para la cocina"
                />
                <Text className="self-end text-12 text-gris-claro mt-[6px]">{c.instrucciones.length}/200</Text>
              </Hoja>
            </Aparece>
          </>
        )}
      </Pantalla>
    </>
  );
}

function Etiqueta({ icono, texto }: { icono: keyof typeof Ionicons.glyphMap; texto: string }) {
  const colores = useColores();
  return (
    <View className="flex-row items-center gap-[4px] bg-carmesi-suave rounded-pildora px-[10px] py-[5px]">
      <Ionicons name={icono} size={14} color={colores.carmesiOscuro} />
      <Text className="text-13 font-bold text-carmesi-oscuro">{texto}</Text>
    </View>
  );
}

function BotonCantidad({ icono, etiqueta, onPress, deshabilitado }: { icono: "add" | "remove"; etiqueta: string; onPress: () => void; deshabilitado?: boolean }) {
  const colores = useColores();
  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitado}
      className="w-[40px] h-[40px] rounded-[20px] bg-superficie items-center justify-center" style={deshabilitado && { opacity: 0.4 }}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
    >
      <Ionicons name={icono} size={20} color={colores.carmesiOscuro} />
    </Pressable>
  );
}
