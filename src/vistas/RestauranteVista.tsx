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
                <View style={estilos.datos}>
                  <Dato icono="star" color={colores.aviso} valor={Number(r.calificacion || 0).toFixed(1)} texto="Calificación" />
                  <View style={estilos.divisor} />
                  <Dato icono="time-outline" valor={tiempo} texto="Entrega" />
                  <View style={estilos.divisor} />
                  <Dato icono="bicycle-outline" color={colores.exito} valor={envio ? formatoMonto(envio) : "Gratis"} texto="Envío" />
                </View>
                {r.direccion_texto ? (
                  <View style={estilos.direccion}>
                    <Ionicons name="location-outline" size={16} color={colores.gris} />
                    <Text style={estilos.direccionTexto} numberOfLines={1}>
                      {r.direccion_texto}
                    </Text>
                  </View>
                ) : null}
              </Hoja>
            </Aparece>

            {cerrado ? (
              <View style={{ marginTop: 14 }}>
                <Aviso tipo="aviso" texto="El restaurante está cerrado. Puedes ver el menú, pero no recibirá pedidos ahora." />
              </View>
            ) : null}

            {secciones.length > 2 ? (
              <Aparece indice={1} style={{ marginTop: 16 }}>
                <Chips opciones={secciones.map((s) => ({ id: s, texto: s }))} valor={seccion} onCambio={setSeccion} desplazable />
              </Aparece>
            ) : null}

            <View style={{ marginTop: 16 }}>
              {productos.length === 0 ? (
                <EstadoVacio icono="restaurant-outline" titulo="Menú vacío" mensaje="Este restaurante todavía no cargó sus platos." />
              ) : (
                <Grilla>{productos.map((p, i) => (
                  <Aparece key={p.id} indice={i} style={{ marginBottom: 12 }}>
                    <Hoja
                      relleno={12}
                      onPress={p.disponible ? () => router.push(`/producto/${p.id}` as any) : undefined}
                      etiqueta={`${p.nombre}, ${formatoMonto(p.precio)}${p.disponible ? "" : ", agotado"}`}
                    >
                      <View style={[estilos.plato, !p.disponible && { opacity: 0.5 }]}>
                        <View style={{ flex: 1 }}>
                          <Text style={estilos.platoNombre} numberOfLines={2}>
                            {p.nombre}
                          </Text>
                          {p.descripcion ? (
                            <Text style={estilos.platoDesc} numberOfLines={2}>
                              {p.descripcion}
                            </Text>
                          ) : null}
                          <Text style={estilos.platoPrecio}>{p.disponible ? formatoMonto(p.precio) : "Agotado"}</Text>
                        </View>
                        <View>
                          <MarcadorImagen valor={p.imagen} tipo="producto" nombre={`${p.nombre} ${p.descripcion}`} style={estilos.platoFoto} />
                          {p.disponible ? (
                            <View style={estilos.mas}>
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
    <View style={estilos.dato} accessible accessibilityLabel={`${texto}: ${valor}`}>
      <View style={estilos.datoFila}>
        <Ionicons name={icono} size={16} color={color} />
        <Text style={estilos.datoValor}>{valor}</Text>
      </View>
      <Text style={estilos.datoTexto}>{texto}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  datos: { flexDirection: "row", alignItems: "center" },
  dato: { flex: 1, alignItems: "center" },
  datoFila: { flexDirection: "row", alignItems: "center", gap: 4 },
  datoValor: { fontSize: 15, fontWeight: "800", color: colores.tinta },
  datoTexto: { fontSize: 12, color: colores.gris, marginTop: 2 },
  divisor: { width: StyleSheet.hairlineWidth, height: 32, backgroundColor: colores.linea },
  direccion: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 12, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colores.linea },
  direccionTexto: { flex: 1, fontSize: 13.5, color: colores.gris },
  plato: { flexDirection: "row", gap: 12, alignItems: "center" },
  platoNombre: { fontSize: 15.5, fontWeight: "800", color: colores.tinta },
  platoDesc: { fontSize: 13, color: colores.gris, marginTop: 3, lineHeight: 18 },
  platoPrecio: { fontSize: 15.5, fontWeight: "800", color: colores.carmesiOscuro, marginTop: 6 },
  platoFoto: { width: 96, height: 96, borderRadius: radios.campo },
  mas: {
    position: "absolute",
    right: -4,
    bottom: -4,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colores.carmesi,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colores.blanco,
  },
});
