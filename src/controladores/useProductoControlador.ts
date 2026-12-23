import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";

import { useCarrito } from "../context/ContextoCarrito";
import { useFavoritos } from "../context/ContextoFavoritos";
import type { Producto } from "../modelos/tipos";
import { API_URL } from "../servicios/BaseDeDatos";
import { idItemCarrito, precioConExtras } from "../utils/carrito";
import type { ProductoApi, Restaurante } from "../modelos/tipos";

export type ProductoDetalle = Producto & { restaurante_id?: number; disponible?: boolean };


export const useProductoControlador = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [producto, setProducto] = useState<ProductoDetalle | null>(null);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error" | "noExiste">("cargando");
  const [cantidad, setCantidad] = useState(1);
  const [instrucciones, setInstrucciones] = useState("");
  const [extrasSeleccionados, setExtrasSeleccionados] = useState<string[]>([]);
  const { toggleFavorito: alternarFavorito, esFavorito: esFav } = useFavoritos();
  const { agregarItem } = useCarrito();

  const cargar = useCallback(async () => {
    if (!id) return;
    try {
      const res = await fetch(`${API_URL}/productos/${id}`);
      if (res.status === 404) {
        setEstado("noExiste");
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      const d: ProductoApi = await res.json();
      let restaurante = "Restaurante";
      try {
        const rr = await fetch(`${API_URL}/restaurantes`);
        const lista = rr.ok ? await rr.json() : [];
        restaurante = (Array.isArray(lista) ? lista : []).find((r: Restaurante) => r.id === d.restaurante_id)?.nombre || restaurante;
      } catch {
        // El nombre del restaurante es opcional.
      }
      setProducto({
        ...d,
        id: String(d.id),
        descripcion: d.descripcion ?? "",
        imagen: d.imagen ?? "",
        categoria: d.categoria ?? undefined,
        precio: Number(d.precio) || 0,
        restaurante,
        disponible: d.disponible === undefined ? true : !!Number(d.disponible),
        tiempoPreparacion: d.tiempo_preparacion_min ? `${d.tiempo_preparacion_min} min` : undefined,
        extrasDisponibles: (d.extrasDisponibles || []).map((e) => ({ ...e, precio: Number(e.precio) || 0 })),
      });
      setEstado("listo");
    } catch {
      setEstado("error");
    }
  }, [id]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const unitario = useMemo(
    () => (producto ? precioConExtras(producto.precio, producto.extrasDisponibles, extrasSeleccionados) : 0),
    [producto, extrasSeleccionados],
  );

  const toque = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

  return {
    producto,
    estado,
    reintentar: () => {
      setEstado("cargando");
      cargar();
    },
    cantidad,
    instrucciones,
    setInstrucciones,
    extrasSeleccionados,
    toggleExtra: (extraId: string) => {
      toque();
      setExtrasSeleccionados((prev) => (prev.includes(extraId) ? prev.filter((x) => x !== extraId) : [...prev, extraId]));
    },
    incrementarCantidad: () => {
      toque();
      setCantidad((c) => Math.min(20, c + 1));
    },
    decrementarCantidad: () => {
      toque();
      setCantidad((c) => Math.max(1, c - 1));
    },
    total: unitario * cantidad,
    esFavorito: producto ? esFav(producto.id) : false,
    toggleFavorito: () => {
      if (!producto) return;
      toque();
      alternarFavorito(producto);
    },
    agregarAlCarrito: () => {
      if (!producto) return;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      agregarItem({
        id: idItemCarrito(producto.id, extrasSeleccionados, instrucciones),
        producto_id: producto.id,
        restaurante_id: producto.restaurante_id,
        nombre: producto.nombre,
        imagen: producto.imagen,
        precio: unitario,
        cantidad,
        restaurante: producto.restaurante,
        extrasSeleccionados: producto.extrasDisponibles?.filter((e) => extrasSeleccionados.includes(e.id)),
        instrucciones: instrucciones.trim(),
      });
      router.push("/carrito");
    },
  };
};
