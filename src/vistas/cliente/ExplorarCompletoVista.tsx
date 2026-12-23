import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { Aparece, Aviso, Cargando, Chips, EstadoVacio, Hoja, MarcadorImagen, Pantalla, useDisposicion } from "../../componentes";
import { useExplorarControlador } from "../../controladores/useExplorarControlador";
import { comida, imagenes } from "../../tema/imagenes";
import { colores, formatoMonto, radios, sombra } from "../../tema/tokens";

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
        <View style={estilos.buscador}>
          <Ionicons name="search" size={20} color={colores.gris} />
          <TextInput
            style={estilos.buscadorTexto}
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

      <Aparece indice={1} style={{ marginTop: 14 }}>
        <Chips opciones={opciones} valor={categoriaActiva} onCambio={setCategoriaActiva} desplazable />
      </Aparece>

      <View style={{ marginTop: 16 }}>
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
          <View style={estilos.grilla}>
            {filtrados.map((p, i) => (
              <Aparece key={p.id} indice={i} style={[estilos.celda, { width: celda }]}>
                <Hoja relleno={0} onPress={() => router.push(`/producto/${p.id}` as any)} etiqueta={`${p.nombre}, ${formatoMonto(p.precio)}`}>
                  <MarcadorImagen valor={p.imagen} tipo="producto" nombre={`${p.nombre} ${p.descripcion}`} style={estilos.foto} />
                  <View style={estilos.chip}>
                    <Text style={estilos.chipTexto}>{p.categoria}</Text>
                  </View>
                  <View style={{ padding: 12 }}>
                    <Text style={estilos.nombre} numberOfLines={2}>
                      {p.nombre}
                    </Text>
                    <View style={estilos.filaPrecio}>
                      <Text style={estilos.precio}>{formatoMonto(p.precio)}</Text>
                      <View style={estilos.mas}>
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
  grilla: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 14 },
  celda: { width: "48%" },
  foto: { width: "100%", height: 118, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  chip: { position: "absolute", top: 10, left: 10, backgroundColor: colores.blanco, borderRadius: radios.pildora, paddingHorizontal: 9, paddingVertical: 3 },
  chipTexto: { fontSize: 11.5, fontWeight: "800", color: colores.carmesiOscuro },
  nombre: { fontSize: 14.5, fontWeight: "700", color: colores.tinta, minHeight: 38 },
  filaPrecio: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 6 },
  precio: { fontSize: 15.5, fontWeight: "800", color: colores.carmesiOscuro },
  mas: { width: 30, height: 30, borderRadius: 15, backgroundColor: colores.carmesi, alignItems: "center", justifyContent: "center" },
});
