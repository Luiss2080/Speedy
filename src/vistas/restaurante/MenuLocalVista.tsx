import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { Image, StyleSheet, Switch, Text, View } from "react-native";

import { Aparece, Aviso, Cargando, EstadoVacio, Hoja, Pantalla, TituloSeccion } from "../../componentes";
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
        <View style={{ marginBottom: 12 }}>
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
            {lista.map((p, i) => (
              <Aparece key={p.id} indice={si + i} style={{ marginBottom: 10 }}>
                <Hoja relleno={10}>
                  <View style={estilos.fila}>
                    <Image source={fuenteImagen(p.imagen, "producto", p.nombre)} style={[estilos.foto, !p.disponible && { opacity: 0.45 }]} />
                    <View style={{ flex: 1 }}>
                      <Text style={estilos.nombre} numberOfLines={2}>
                        {p.nombre}
                      </Text>
                      <Text style={estilos.precio}>{formatoMonto(Number(p.precio) || 0)}</Text>
                      <Text style={[estilos.estado, { color: p.disponible ? colores.exito : colores.peligro }]}>
                        {p.disponible ? "Disponible" : "Agotado"}
                      </Text>
                    </View>
                    <Switch
                      value={p.disponible}
                      onValueChange={(v) => cambiar(p, v)}
                      trackColor={{ false: colores.linea, true: colores.carmesi }}
                      thumbColor={colores.blanco}
                      accessibilityLabel={`${p.nombre} disponible`}
                    />
                  </View>
                </Hoja>
              </Aparece>
            ))}
          </View>
        ))
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: "row", alignItems: "center", gap: 12 },
  foto: { width: 64, height: 64, borderRadius: 16 },
  nombre: { fontSize: 15, fontWeight: "700", color: colores.tinta },
  precio: { fontSize: 14, fontWeight: "800", color: colores.carmesiOscuro, marginTop: 2 },
  estado: { fontSize: 12, fontWeight: "700", marginTop: 2 },
});
