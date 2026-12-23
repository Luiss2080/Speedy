import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { Aparece, Aviso, Cargando, Chips, EstadoVacio, Hoja, MarcadorImagen, Pantalla, useDisposicion } from "../../componentes";
import { useExplorarControlador } from "../../controladores/useExplorarControlador";
import { comida, imagenes } from "../../tema/imagenes";
import { formatoMonto, sombra } from "../../tema/tokens";
import { useColores } from "../../tema/useColores";

// Foto de cada chip: la de la categoría o la de un plato típico.
const IMAGEN_CATEGORIA: Record<string, string> = {
  Hamburguesas: "comida/cat-hamburguesas",
  Pizza: "comida/cat-pizza",
  Pollo: "comida/cat-pollo",
  Sopas: "comida/sopa-mani",
  Mexicana: "comida/fajitas",
  Japonesa: "comida/acevichado-roll",
  Carnes: "comida/bife-angosto",
  Pastas: "comida/fettuccine-huancaina",
  Saludable: "comida/cat-saludable",
  Cafetería: "comida/cappuccino",
  Bebidas: "comida/cat-bebidas",
  Postres: "comida/cat-postres",
  Acompañamientos: "comida/papas-queso",
};

export default function ExplorarCompletoVista() {
  const colores = useColores();
  const router = useRouter();
  // 2 columnas en celular, 3 en tablet y 4 en pantallas grandes.
  const { columnas } = useDisposicion();
  const celda = columnas >= 3 ? "23.5%" : columnas === 2 ? "31.8%" : "48%";
  const { busqueda, setBusqueda, categoriaActiva, setCategoriaActiva, filtrados, categorias, total, estado, reintentar, recargar } = useExplorarControlador();
  const opciones = useMemo(
    () => categorias.map((c) => ({ id: c, texto: c, imagen: IMAGEN_CATEGORIA[c] ? comida[IMAGEN_CATEGORIA[c]] : undefined })),
    [categorias],
  );
  const [recargando, setRecargando] = useState(false);

  return (
    <Pantalla
      etiqueta="Descubre"
      titulo="Explorar"
      subtitulo={total ? `${total} platos para elegir` : "Platos de todos los locales"}
      imagen={imagenes.cabeceraInicio}
      alto={130}
      solape={40}
      recargando={recargando}
      onRecargar={async () => {
        setRecargando(true);
        await recargar();
        setRecargando(false);
      }}
    >
      <Aparece>
        <View className="flex-row items-center gap-[10px] h-[54px] px-[18px] rounded-pildora bg-superficie" style={sombra}>
          <Ionicons name="search" size={20} color={colores.gris} />
          <TextInput
            className="flex-1 text-15.5 text-tinta py-0"
            placeholder="Busca un plato"
            placeholderTextColor={colores.grisClaro}
            value={busqueda}
            onChangeText={setBusqueda}
            returnKeyType="search"
            accessibilityLabel="Buscar platos"
          />
          {busqueda ? (
            <Pressable onPress={() => setBusqueda("")} hitSlop={10} accessibilityRole="button" accessibilityLabel="Borrar búsqueda">
              <Ionicons name="close-circle" size={20} color={colores.grisClaro} />
            </Pressable>
          ) : null}
        </View>
      </Aparece>

      <Aparece indice={1} className="mt-[14px]">
        <Chips opciones={opciones} valor={categoriaActiva} onCambio={setCategoriaActiva} desplazable />
      </Aparece>

      <View className="mt-[16px]">
        {estado === "cargando" ? (
          <Cargando texto="Cargando platos…" />
        ) : estado === "error" ? (
          <Aviso tipo="error" texto="No pudimos cargar los platos." accion="Reintentar" onAccion={reintentar} />
        ) : filtrados.length === 0 ? (
          <EstadoVacio
            icono="search-outline"
            titulo="Sin resultados"
            mensaje={busqueda ? `No encontramos «${busqueda}». Prueba con otra palabra.` : "Todavía no hay platos en esta categoría."}
            accion="Ver todo"
            onAccion={() => {
              setBusqueda("");
              setCategoriaActiva("Todos");
            }}
          />
        ) : (
          <View className="flex-row flex-wrap justify-between gap-y-[14px]">
            {filtrados.map((p, i) => (
              <Aparece key={p.id} indice={i} className="w-[48%]" style={{ width: celda }}>
                <Hoja relleno={0} onPress={() => router.push(`/producto/${p.id}` as any)} etiqueta={`${p.nombre}, ${formatoMonto(p.precio)}`}>
                  <MarcadorImagen valor={p.imagen} tipo="producto" nombre={`${p.nombre} ${p.descripcion}`} style={estilos.foto} />
                  <View className="absolute top-[10px] left-[10px] bg-superficie rounded-pildora px-[9px] py-[3px]">
                    <Text className="text-11.5 font-extrabold text-carmesi-oscuro">{p.categoria}</Text>
                  </View>
                  <View className="p-[12px]">
                    <Text className="text-14.5 font-bold text-tinta min-h-[38px]" numberOfLines={2}>
                      {p.nombre}
                    </Text>
                    <View className="flex-row items-center justify-between mt-[6px]">
                      <Text className="text-15.5 font-extrabold text-carmesi-oscuro">{formatoMonto(p.precio)}</Text>
                      <View className="w-[30px] h-[30px] rounded-[15px] bg-carmesi items-center justify-center">
                        <Ionicons name="add" size={18} color={colores.blanco} />
                      </View>
                    </View>
                  </View>
                </Hoja>
              </Aparece>
            ))}
          </View>
        )}
      </View>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  foto: { width: "100%", height: 118, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
});
