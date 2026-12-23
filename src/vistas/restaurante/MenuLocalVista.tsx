import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";

import { Aparece, Aviso, Cargando, EstadoVacio, Grilla, Hoja, Interruptor, Pantalla, TituloSeccion } from "../../componentes";
import { panelDisponible, panelMenu } from "../../servicios/BaseDeDatos";
import { authHeaders } from "../../stores/useAuthStore";
import { fuenteImagen, imagenes } from "../../tema/imagenes";
import { colores, formatoMonto } from "../../tema/tokens";

type Plato = { id: number; nombre: string; precio: string; imagen: string; categoria_interna: string; disponible: boolean };

/** Menú del local: el encargado marca los platos agotados (el cliente ya no puede pedirlos). */
export default function MenuLocalVista() {
  const [platos, setPlatos] = useState<Plato[]>([]);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setEstado("cargando");
    const r = await panelMenu(authHeaders());
    if (!r.ok) {
      setError(r.message);
      setEstado("error");
      return;
    }
    setPlatos(r.datos.map((p) => ({ ...p, disponible: !!Number(p.disponible) })));
    setEstado("listo");
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  const cambiar = async (p: Plato, disponible: boolean) => {
    setError(null);
    setPlatos((ps) => ps.map((x) => (x.id === p.id ? { ...x, disponible } : x)));
    const r = await panelDisponible(p.id, disponible, authHeaders());
    if (!r.ok) {
      setPlatos((ps) => ps.map((x) => (x.id === p.id ? { ...x, disponible: !disponible } : x)));
      setError(r.message);
    }
  };

  const secciones = useMemo(() => {
    const m = new Map<string, Plato[]>();
    for (const p of platos) {
      const k = p.categoria_interna || "Otros";
      m.set(k, [...(m.get(k) || []), p]);
    }
    return [...m.entries()];
  }, [platos]);

  const agotados = platos.filter((p) => !p.disponible).length;

  return (
    <Pantalla
      etiqueta="Panel del restaurante"
      titulo="Menú del local"
      subtitulo={estado === "listo" ? `${platos.length} platos · ${agotados} agotados` : "Disponibilidad de tus platos"}
      imagen={imagenes.cabeceraInicio}
      alto={140}
      solape={32}
    >
      {error ? (
        <View className="mb-[12px]">
          <Aviso tipo="error" texto={error} />
        </View>
      ) : null}
      {estado === "cargando" ? (
        <Cargando texto="Cargando el menú…" />
      ) : estado === "error" ? (
        <Aviso tipo="error" texto="No pudimos cargar el menú." accion="Reintentar" onAccion={cargar} />
      ) : platos.length === 0 ? (
        <EstadoVacio icono="restaurant-outline" titulo="Tu menú está vacío" mensaje="Pide al administrador que cargue tus platos." />
      ) : (
        secciones.map(([seccion, lista], si) => (
          <View key={seccion}>
            <TituloSeccion titulo={seccion} />
            {<Grilla>{lista.map((p, i) => (
              <Aparece key={p.id} indice={si + i} className="mb-[10px]">
                <Hoja relleno={10}>
                  <View className="flex-row items-center gap-[12px]">
                    <Image source={fuenteImagen(p.imagen, "producto", p.nombre)} style={[estilos.foto, !p.disponible && { opacity: 0.45 }]} />
                    <View className="flex-1">
                      <Text className="text-[15px] font-bold text-tinta" numberOfLines={2}>
                        {p.nombre}
                      </Text>
                      <Text className="text-[14px] font-extrabold text-carmesi-oscuro mt-[2px]">{formatoMonto(Number(p.precio) || 0)}</Text>
                      <Text className="text-[12px] font-bold mt-[2px]" style={{ color: p.disponible ? colores.exito : colores.peligro }}>
                        {p.disponible ? "Disponible" : "Agotado"}
                      </Text>
                    </View>
                    <Interruptor
                      value={p.disponible}
                      onValueChange={(v) => cambiar(p, v)}
                      accessibilityLabel={`${p.nombre} disponible`}
                    />
                  </View>
                </Hoja>
              </Aparece>
            ))}</Grilla>}
          </View>
        ))
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  foto: { width: 64, height: 64, borderRadius: 16 },
});
