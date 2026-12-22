import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { Aparece, Aviso, BotonDegradado, Cargando, EstadoVacio, Hoja, Pantalla, TituloSeccion } from "../componentes";
import { useProductoControlador } from "../controladores/useProductoControlador";
import { fuenteImagen } from "../tema/imagenes";
import { colores, formatoMonto, radios } from "../tema/tokens";

export default function ProductoVista() {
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
            <View style={estilos.pie}>
              <View style={estilos.contador} accessibilityLabel={`Cantidad: ${c.cantidad}`}>
                <BotonCantidad icono="remove" etiqueta="Uno menos" onPress={c.decrementarCantidad} deshabilitado={c.cantidad <= 1} />
                <Text style={estilos.cantidad}>{c.cantidad}</Text>
                <BotonCantidad icono="add" etiqueta="Uno más" onPress={c.incrementarCantidad} />
              </View>
              <View style={{ flex: 1 }}>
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
                {p.descripcion ? <Text style={estilos.descripcion}>{p.descripcion}</Text> : null}
                <View style={estilos.etiquetas}>
                  {p.tiempoPreparacion ? <Etiqueta icono="time-outline" texto={p.tiempoPreparacion} /> : null}
                  {p.calorias ? <Etiqueta icono="flame-outline" texto={`${p.calorias} kcal`} /> : null}
                  <Etiqueta icono="pricetag-outline" texto={formatoMonto(p.precio)} />
                </View>
                {!p.disponible ? (
                  <View style={{ marginTop: 12 }}>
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
                          style={[estilos.extra, i < p.extrasDisponibles!.length - 1 && estilos.linea]}
                          accessibilityRole="checkbox"
                          accessibilityState={{ checked: marcado }}
                          accessibilityLabel={`${e.nombre}${e.precio ? `, más ${formatoMonto(e.precio)}` : ""}`}
                        >
                          <View style={[estilos.casilla, marcado && estilos.casillaMarcada]}>
                            {marcado ? <Ionicons name="checkmark" size={16} color={colores.blanco} /> : null}
                          </View>
                          <Text style={estilos.extraNombre}>{e.nombre}</Text>
                          <Text style={estilos.extraPrecio}>{e.precio ? `+${formatoMonto(e.precio)}` : "Gratis"}</Text>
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
                  style={estilos.notas}
                  placeholder="Por ejemplo: sin cebolla, salsa aparte…"
                  placeholderTextColor={colores.grisClaro}
                  multiline
                  maxLength={200}
                  value={c.instrucciones}
                  onChangeText={c.setInstrucciones}
                  accessibilityLabel="Indicaciones para la cocina"
                />
                <Text style={estilos.contadorTexto}>{c.instrucciones.length}/200</Text>
              </Hoja>
            </Aparece>
          </>
        )}
      </Pantalla>
    </>
  );
}

function Etiqueta({ icono, texto }: { icono: keyof typeof Ionicons.glyphMap; texto: string }) {
  return (
    <View style={estilos.etiqueta}>
      <Ionicons name={icono} size={14} color={colores.carmesiOscuro} />
      <Text style={estilos.etiquetaTexto}>{texto}</Text>
    </View>
  );
}

function BotonCantidad({ icono, etiqueta, onPress, deshabilitado }: { icono: "add" | "remove"; etiqueta: string; onPress: () => void; deshabilitado?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitado}
      style={[estilos.botonCantidad, deshabilitado && { opacity: 0.4 }]}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
    >
      <Ionicons name={icono} size={20} color={colores.carmesiOscuro} />
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  descripcion: { fontSize: 15, color: colores.tinta, lineHeight: 22 },
  etiquetas: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  etiqueta: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: colores.carmesiSuave, borderRadius: radios.pildora, paddingHorizontal: 10, paddingVertical: 5 },
  etiquetaTexto: { fontSize: 13, fontWeight: "700", color: colores.carmesiOscuro },
  extra: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 52, paddingHorizontal: 8 },
  linea: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colores.linea },
  casilla: { width: 24, height: 24, borderRadius: 8, borderWidth: 2, borderColor: colores.linea, alignItems: "center", justifyContent: "center" },
  casillaMarcada: { backgroundColor: colores.carmesi, borderColor: colores.carmesi },
  extraNombre: { flex: 1, fontSize: 15, color: colores.tinta, fontWeight: "600" },
  extraPrecio: { fontSize: 14, fontWeight: "700", color: colores.gris },
  notas: { minHeight: 80, fontSize: 15, color: colores.tinta, textAlignVertical: "top", backgroundColor: colores.campo, borderRadius: radios.campo, padding: 12 },
  contadorTexto: { alignSelf: "flex-end", fontSize: 12, color: colores.grisClaro, marginTop: 6 },
  pie: { flexDirection: "row", alignItems: "center", gap: 12 },
  contador: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: colores.carmesiSuave, borderRadius: radios.pildora, padding: 4 },
  botonCantidad: { width: 40, height: 40, borderRadius: 20, backgroundColor: colores.blanco, alignItems: "center", justifyContent: "center" },
  cantidad: { minWidth: 24, textAlign: "center", fontSize: 17, fontWeight: "800", color: colores.tinta },
});
