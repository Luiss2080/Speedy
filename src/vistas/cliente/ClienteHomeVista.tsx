import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";

import { AccesoRapido, Aparece, Aviso, BannerPromo, Cargando, EstadoVacio, Grilla, Hoja, MarcadorImagen, Pantalla, Pulsa, TituloSeccion } from "../../componentes";
import { useCarrito } from "../../context/ContextoCarrito";
import { useSinLeer } from "../../controladores/useSinLeer";
import { cargarInicio } from "../../servicios/BaseDeDatos";
import { useAuthStore } from "../../stores/useAuthStore";
import { usePreferencias } from "../../stores/usePreferencias";
import { colores, formatoMonto, radios, sombra } from "../../tema/tokens";
import { saludoPorHora } from "../../utils/saludo";
import { fuenteImagen, imagenes } from "../../tema/imagenes";

const PROMOS = [
  { etiqueta: "HOY", titulo: "Envío gratis", detalle: "En tu primer pedido", icono: "motorcycle", colores: ["#FF7A18", "#E11D48"] as const, imagen: imagenes.bannerPromo1 },
  { etiqueta: "MARTES", titulo: "2x1 en pizzas", detalle: "Todos los martes", icono: "pizza-slice", colores: ["#E11D48", "#9F1239"] as const, imagen: imagenes.bannerPromo2 },
  { etiqueta: "NUEVO", titulo: "Postres y café", detalle: "Algo dulce para la tarde", icono: "coffee", colores: ["#1E293B", "#C21833"] as const },
];

export default function ClienteHomeVista() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { user } = useAuthStore();
  const { cantidadItems } = useCarrito();
  const sinLeer = useSinLeer();
  const cargarPreferencias = usePreferencias((s) => s.cargar);

  // Las preferencias de la cuenta (avisos, vibración, animaciones) se traen al entrar.
  useEffect(() => {
    if (user) cargarPreferencias();
  }, [user, cargarPreferencias]);

  const [categorias, setCategorias] = useState<any[]>([]);
  const [restaurantes, setRestaurantes] = useState<any[]>([]);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");
  const [recargando, setRecargando] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState<number | null>(null);

  const cargar = useCallback(async (silencioso = false) => {
    if (!silencioso) setEstado("cargando");
    try {
      const datos = await cargarInicio();
      setCategorias(Array.isArray(datos.categorias) ? datos.categorias : []);
      setRestaurantes(Array.isArray(datos.restaurantes) ? datos.restaurantes : []);
      setEstado("listo");
    } catch {
      setEstado("error");
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const recargar = async () => {
    setRecargando(true);
    await cargar(true);
    setRecargando(false);
  };

  const visibles = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return restaurantes.filter(
      (r) =>
        (categoria === null || r.categoria_id === categoria) &&
        (!q || `${r.nombre} ${r.descripcion ?? ""}`.toLowerCase().includes(q)),
    );
  }, [restaurantes, busqueda, categoria]);

  const nombre = (user?.nombre || "").split(" ")[0] || "invitado";
  const anchoBanner = Math.min(width - 56, 360);

  return (
    <Pantalla
      etiqueta={saludoPorHora()}
      titulo={nombre}
      subtitulo="¿Qué se te antoja hoy?"
      avatar={{ inicial: nombre, uri: user?.avatar }}
      acciones={[
        { icono: "notifications-outline", etiqueta: "Notificaciones", onPress: () => router.push("/notificaciones" as any), insignia: sinLeer },
        { icono: "bag-handle-outline", etiqueta: "Carrito", onPress: () => router.push("/carrito" as any), insignia: cantidadItems },
      ]}
      imagen={imagenes.cabeceraInicio}
      alto={170}
      solape={48}
      recargando={recargando}
      onRecargar={recargar}
    >
      <Aparece>
        <View style={estilos.buscador}>
          <Ionicons name="search" size={20} color={colores.gris} />
          <TextInput
            style={estilos.buscadorTexto}
            placeholder="Busca un restaurante o un plato"
            placeholderTextColor={colores.grisClaro}
            value={busqueda}
            onChangeText={setBusqueda}
            returnKeyType="search"
            accessibilityLabel="Buscar restaurantes"
          />
          {busqueda ? (
            <Pressable onPress={() => setBusqueda("")} hitSlop={10} accessibilityRole="button" accessibilityLabel="Borrar búsqueda">
              <Ionicons name="close-circle" size={20} color={colores.grisClaro} />
            </Pressable>
          ) : null}
        </View>
      </Aparece>

      <Aparece indice={1}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={anchoBanner + 12}
          decelerationRate="fast"
          contentContainerStyle={{ gap: 12, paddingVertical: 4 }}
          style={{ marginHorizontal: -20, paddingHorizontal: 20, marginTop: 16 }}
        >
          {PROMOS.map((p) => (
            <BannerPromo key={p.titulo} {...p} ancho={anchoBanner} onPress={() => router.push("/(client-tabs)/explorar" as any)} />
          ))}
          <View style={{ width: 28 }} />
        </ScrollView>
        <Pressable onPress={() => router.push("/promociones" as any)} style={estilos.verCupones} hitSlop={8} accessibilityRole="link" accessibilityLabel="Ver todos los cupones">
          <Ionicons name="pricetags-outline" size={16} color={colores.carmesiOscuro} />
          <Text style={estilos.verCuponesTexto}>Ver todos los cupones</Text>
        </Pressable>
      </Aparece>

      <TituloSeccion titulo="Accesos rápidos" />
      <Aparece indice={2} style={estilos.accesos}>
        <View style={estilos.acceso}>
          <AccesoRapido icono="compass-outline" titulo="Explorar" detalle="Todos los locales" onPress={() => router.push("/(client-tabs)/explorar" as any)} />
        </View>
        <View style={estilos.acceso}>
          <AccesoRapido icono="receipt-outline" titulo="Mis pedidos" detalle="Sigue tu pedido" onPress={() => router.push("/(client-tabs)/pedidos" as any)} />
        </View>
        <View style={estilos.acceso}>
          <AccesoRapido icono="heart-outline" titulo="Favoritos" detalle="Lo que te gusta" onPress={() => router.push("/favoritos" as any)} />
        </View>
      </Aparece>

      {estado === "cargando" ? (
        <Cargando texto="Buscando restaurantes cerca de ti…" />
      ) : estado === "error" ? (
        <View style={{ marginTop: 20 }}>
          <Aviso tipo="error" texto="No pudimos conectar con el servidor." accion="Reintentar" onAccion={() => cargar()} />
        </View>
      ) : (
        <>
          {categorias.length ? (
            <>
              <TituloSeccion titulo="Categorías" accion="Ver todo" onAccion={() => router.push("/(client-tabs)/explorar" as any)} />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 10 }}
                style={{ marginHorizontal: -20, paddingHorizontal: 20 }}
              >
                {categorias.map((c, i) => {
                  const activa = categoria === c.id;
                  return (
                    <Aparece key={c.id} indice={i}>
                      <Pulsa
                        onPress={() => setCategoria(activa ? null : c.id)}
                        accessibilityLabel={`Categoría ${c.nombre}`}
                        accessibilityState={{ selected: activa }}
                        style={[estilos.categoria, activa && estilos.categoriaActiva]}
                      >
                        <View style={[estilos.categoriaIcono, { backgroundColor: activa ? colores.blanco : c.color || colores.carmesiSuave }]}>
                          <Image source={fuenteImagen(c.imagen_cover ?? c.imagen, "categoria", `${c.nombre} ${c.slug ?? ""}`)} style={estilos.categoriaImagen} />
                        </View>
                        <Text style={[estilos.categoriaTexto, activa && { color: colores.blanco }]} numberOfLines={1}>
                          {c.nombre}
                        </Text>
                      </Pulsa>
                    </Aparece>
                  );
                })}
                <View style={{ width: 30 }} />
              </ScrollView>
            </>
          ) : null}

          <TituloSeccion titulo={busqueda || categoria !== null ? `Resultados (${visibles.length})` : "Recomendados para ti"} />
          {visibles.length === 0 ? (
            <EstadoVacio
              icono="search-outline"
              titulo={restaurantes.length ? "No encontramos coincidencias" : "Aún no hay restaurantes"}
              mensaje={restaurantes.length ? "Prueba con otra palabra o quita el filtro de categoría." : "Vuelve en un rato: estamos sumando locales."}
              accion={restaurantes.length ? "Ver todos" : undefined}
              onAccion={() => {
                setBusqueda("");
                setCategoria(null);
              }}
            />
          ) : (
            <Grilla>{visibles.map((r, i) => (
              <Aparece key={r.id} indice={i} style={{ marginBottom: 14 }}>
                <TarjetaRestaurante r={r} onPress={() => router.push(`/restaurante/${r.id}` as any)} />
              </Aparece>
            ))}</Grilla>
          )}
        </>
      )}
    </Pantalla>
  );
}

function TarjetaRestaurante({ r, onPress }: { r: any; onPress: () => void }) {
  const envio = parseFloat(r.costo_envio_base);
  const tiempo = r.tiempo_estimado_min ? `${r.tiempo_estimado_min}-${r.tiempo_estimado_max} min` : r.tiempo_estimado;
  return (
    <Hoja relleno={0} onPress={onPress} etiqueta={`${r.nombre}. ${tiempo ?? ""}`}>
      <View>
        <MarcadorImagen valor={r.imagen_portada || r.imagen} tipo="portada" nombre={`${r.nombre} ${r.descripcion ?? ""}`} style={estilos.portada} />
        {tiempo ? (
          <View style={estilos.tiempo}>
            <Ionicons name="time-outline" size={13} color={colores.tinta} />
            <Text style={estilos.tiempoTexto}>{tiempo}</Text>
          </View>
        ) : null}
      </View>
      <View style={{ padding: 14 }}>
        <View style={estilos.filaNombre}>
          <Text style={estilos.nombre} numberOfLines={1}>
            {r.nombre}
          </Text>
          {r.calificacion ? (
            <View style={estilos.nota}>
              <Ionicons name="star" size={11} color={colores.blanco} />
              <Text style={estilos.notaTexto}>{Number(r.calificacion).toFixed(1)}</Text>
            </View>
          ) : null}
        </View>
        {r.descripcion ? (
          <Text style={estilos.descripcion} numberOfLines={1}>
            {r.descripcion}
          </Text>
        ) : null}
        <Text style={[estilos.envio, envio === 0 && { color: colores.exito }]}>
          {Number.isFinite(envio) ? (envio === 0 ? "Envío gratis" : `Envío ${formatoMonto(envio)}`) : ""}
        </Text>
      </View>
    </Hoja>
  );
}

const estilos = StyleSheet.create({
  verCupones: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-end", marginTop: 8 },
  verCuponesTexto: { color: colores.carmesiOscuro, fontWeight: "700", fontSize: 14 },
  buscador: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    height: 54,
    paddingHorizontal: 18,
    borderRadius: radios.pildora,
    backgroundColor: colores.blanco,
    ...sombra,
  },
  buscadorTexto: { flex: 1, fontSize: 15.5, color: colores.tinta, paddingVertical: 0 },
  accesos: { flexDirection: "row", gap: 10 },
  acceso: { flex: 1 },
  categoria: {
    alignItems: "center",
    width: 84,
    paddingVertical: 10,
    borderRadius: radios.boton,
    backgroundColor: colores.blanco,
    ...sombra,
  },
  categoriaActiva: { backgroundColor: colores.carmesi },
  categoriaIcono: { width: 52, height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center", marginBottom: 6, overflow: "hidden" },
  categoriaImagen: { width: 46, height: 46 },
  categoriaTexto: { fontSize: 12.5, fontWeight: "700", color: colores.tinta, paddingHorizontal: 4 },
  portada: { width: "100%", height: 150, borderTopLeftRadius: radios.tarjeta, borderTopRightRadius: radios.tarjeta },
  tiempo: {
    position: "absolute",
    left: 12,
    bottom: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colores.blanco,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radios.pildora,
  },
  tiempoTexto: { fontSize: 12.5, fontWeight: "700", color: colores.tinta },
  filaNombre: { flexDirection: "row", alignItems: "center", gap: 8 },
  nombre: { flex: 1, fontSize: 17, fontWeight: "800", color: colores.tinta },
  nota: { flexDirection: "row", alignItems: "center", gap: 3, backgroundColor: colores.exito, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2 },
  notaTexto: { color: colores.blanco, fontSize: 12, fontWeight: "800" },
  descripcion: { marginTop: 3, fontSize: 13.5, color: colores.gris },
  envio: { marginTop: 6, fontSize: 13, fontWeight: "700", color: colores.carmesiOscuro },
});
