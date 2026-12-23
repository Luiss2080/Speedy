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
import { formatoMonto, radios, sombra } from "../../tema/tokens";
import { saludoPorHora } from "../../utils/saludo";
import { fuenteImagen, imagenes } from "../../tema/imagenes";
import { useColores } from "../../tema/useColores";
import type { Categoria, Restaurante } from "../../modelos/tipos";

const PROMOS = [
  { etiqueta: "HOY", titulo: "Envío gratis", detalle: "En tu primer pedido", icono: "motorcycle", colores: ["#FF7A18", "#E11D48"] as const, imagen: imagenes.bannerPromo1 },
  { etiqueta: "MARTES", titulo: "2x1 en pizzas", detalle: "Todos los martes", icono: "pizza-slice", colores: ["#E11D48", "#9F1239"] as const, imagen: imagenes.bannerPromo2 },
  { etiqueta: "NUEVO", titulo: "Postres y café", detalle: "Algo dulce para la tarde", icono: "coffee", colores: ["#1E293B", "#C21833"] as const },
];

export default function ClienteHomeVista() {
  const colores = useColores();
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

  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [restaurantes, setRestaurantes] = useState<Restaurante[]>([]);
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
        { icono: "notifications-outline", etiqueta: "Notificaciones", onPress: () => router.push("/notificaciones"), insignia: sinLeer },
        { icono: "bag-handle-outline", etiqueta: "Carrito", onPress: () => router.push("/carrito"), insignia: cantidadItems },
      ]}
      imagen={imagenes.cabeceraInicio}
      alto={170}
      solape={48}
      recargando={recargando}
      onRecargar={recargar}
    >
      <Aparece>
        <View className="flex-row items-center gap-[10px] h-[54px] px-[18px] rounded-pildora bg-superficie" style={sombra}>
          <Ionicons name="search" size={20} color={colores.gris} />
          <TextInput
            className="flex-1 text-15.5 text-tinta py-0"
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
          contentContainerClassName="gap-[12px] py-[4px]"
          className="-mx-[20px] px-[20px] mt-[16px]"
        >
          {PROMOS.map((p) => (
            <BannerPromo key={p.titulo} {...p} ancho={anchoBanner} onPress={() => router.push("/(client-tabs)/explorar")} />
          ))}
          <View className="w-[28px]" />
        </ScrollView>
        <Pressable onPress={() => router.push("/promociones")} className="flex-row items-center gap-[6px] self-end mt-[8px]" hitSlop={8} accessibilityRole="link" accessibilityLabel="Ver todos los cupones">
          <Ionicons name="pricetags-outline" size={16} color={colores.carmesiOscuro} />
          <Text className="text-carmesi-oscuro font-bold text-14">Ver todos los cupones</Text>
        </Pressable>
      </Aparece>

      <TituloSeccion titulo="Accesos rápidos" />
      <Aparece indice={2} className="flex-row gap-[10px]">
        <View className="flex-1">
          <AccesoRapido icono="compass-outline" titulo="Explorar" detalle="Todos los locales" onPress={() => router.push("/(client-tabs)/explorar")} />
        </View>
        <View className="flex-1">
          <AccesoRapido icono="receipt-outline" titulo="Mis pedidos" detalle="Sigue tu pedido" onPress={() => router.push("/(client-tabs)/pedidos")} />
        </View>
        <View className="flex-1">
          <AccesoRapido icono="heart-outline" titulo="Favoritos" detalle="Lo que te gusta" onPress={() => router.push("/favoritos")} />
        </View>
      </Aparece>

      {estado === "cargando" ? (
        <Cargando texto="Buscando restaurantes cerca de ti…" />
      ) : estado === "error" ? (
        <View className="mt-[20px]">
          <Aviso tipo="error" texto="No pudimos conectar con el servidor." accion="Reintentar" onAccion={() => cargar()} />
        </View>
      ) : (
        <>
          {categorias.length ? (
            <>
              <TituloSeccion titulo="Categorías" accion="Ver todo" onAccion={() => router.push("/(client-tabs)/explorar")} />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerClassName="gap-[10px]"
                className="-mx-[20px] px-[20px]"
              >
                {categorias.map((c, i) => {
                  const activa = categoria === c.id;
                  return (
                    <Aparece key={c.id} indice={i}>
                      <Pulsa
                        onPress={() => setCategoria(activa ? null : c.id)}
                        accessibilityLabel={`Categoría ${c.nombre}`}
                        accessibilityState={{ selected: activa }}
                        className={`items-center w-[84px] py-[10px] rounded-boton ${activa ? 'bg-carmesi' : 'bg-superficie'}`} style={sombra}
                      >
                        <View className="w-[52px] h-[52px] rounded-[26px] items-center justify-center mb-[6px] overflow-hidden" style={{ backgroundColor: activa ? colores.blanco : c.color || colores.carmesiSuave }}>
                          <Image source={fuenteImagen(c.imagen_cover ?? c.imagen, "categoria", `${c.nombre} ${c.slug ?? ""}`)} style={estilos.categoriaImagen} />
                        </View>
                        <Text className="text-12.5 font-bold text-tinta px-[4px]" style={activa && { color: colores.blanco }} numberOfLines={1}>
                          {c.nombre}
                        </Text>
                      </Pulsa>
                    </Aparece>
                  );
                })}
                <View className="w-[30px]" />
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
              <Aparece key={r.id} indice={i} className="mb-[14px]">
                <TarjetaRestaurante r={r} onPress={() => router.push(`/restaurante/${r.id}`)} />
              </Aparece>
            ))}</Grilla>
          )}
        </>
      )}
    </Pantalla>
  );
}

function TarjetaRestaurante({ r, onPress }: { r: Restaurante; onPress: () => void }) {
  const colores = useColores();
  const envio = Number(r.costo_envio_base);
  const tiempo = r.tiempo_estimado_min ? `${r.tiempo_estimado_min}-${r.tiempo_estimado_max} min` : r.tiempo_estimado;
  return (
    <Hoja relleno={0} onPress={onPress} etiqueta={`${r.nombre}. ${tiempo ?? ""}`}>
      <View>
        <MarcadorImagen valor={r.imagen_portada || r.imagen} tipo="portada" nombre={`${r.nombre} ${r.descripcion ?? ""}`} style={estilos.portada} />
        {tiempo ? (
          <View className="absolute left-[12px] bottom-[12px] flex-row items-center gap-[4px] bg-superficie px-[10px] py-[4px] rounded-pildora">
            <Ionicons name="time-outline" size={13} color={colores.tinta} />
            <Text className="text-12.5 font-bold text-tinta">{tiempo}</Text>
          </View>
        ) : null}
      </View>
      <View className="p-[14px]">
        <View className="flex-row items-center gap-[8px]">
          <Text className="flex-1 text-17 font-extrabold text-tinta" numberOfLines={1}>
            {r.nombre}
          </Text>
          {r.calificacion ? (
            <View className="flex-row items-center gap-[3px] bg-exito rounded-[8px] px-[7px] py-[2px]">
              <Ionicons name="star" size={11} color={colores.blanco} />
              <Text className="text-white text-12 font-extrabold">{Number(r.calificacion).toFixed(1)}</Text>
            </View>
          ) : null}
        </View>
        {r.descripcion ? (
          <Text className="mt-[3px] text-13.5 text-gris" numberOfLines={1}>
            {r.descripcion}
          </Text>
        ) : null}
        <Text className="mt-[6px] text-13 font-bold text-carmesi-oscuro" style={envio === 0 && { color: colores.exito }}>
          {Number.isFinite(envio) ? (envio === 0 ? "Envío gratis" : `Envío ${formatoMonto(envio)}`) : ""}
        </Text>
      </View>
    </Hoja>
  );
}

const estilos = StyleSheet.create({
  categoriaImagen: { width: 46, height: 46 },
  portada: { width: "100%", height: 150, borderTopLeftRadius: radios.tarjeta, borderTopRightRadius: radios.tarjeta },
});
