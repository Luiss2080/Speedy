import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";

import { API_URL } from "../servicios/BaseDeDatos";
import { categoriaDe } from "../utils/catalogo";
import type { ProductoApi } from "../modelos/tipos";

export type Restaurante = {
  id: number;
  nombre: string;
  descripcion?: string;
  imagen_portada?: string | null;
  imagen_logo?: string | null;
  calificacion?: number | string;
  tiempo_estimado_min?: number;
  tiempo_estimado_max?: number;
  costo_envio_base?: number | string;
  pedido_minimo?: number | string;
  direccion_texto?: string;
  estado?: string;
};

export type ProductoMenu = {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  imagen: string | null;
  seccion: string;
  disponible: boolean;
};

export const useRestauranteControlador = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [restaurante, setRestaurante] = useState<Restaurante | null>(null);
  const [productos, setProductos] = useState<ProductoMenu[]>([]);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error" | "noExiste">("cargando");
  const [seccion, setSeccion] = useState("Todo");

  const cargar = useCallback(async () => {
    try {
      const [rRes, pRes] = await Promise.all([fetch(`${API_URL}/restaurantes`), fetch(`${API_URL}/productos?restaurante_id=${id}`)]);
      if (!rRes.ok || !pRes.ok) throw new Error("respuesta");
      const lista: Restaurante[] = await rRes.json();
      const r = (Array.isArray(lista) ? lista : []).find((x) => String(x.id) === String(id));
      if (!r) {
        setEstado("noExiste");
        return;
      }
      const prods = await pRes.json();
      setRestaurante(r);
      setProductos(
        (Array.isArray(prods) ? prods : []).map((p: ProductoApi) => ({
          id: String(p.id),
          nombre: p.nombre,
          descripcion: p.descripcion || "",
          precio: Number(p.precio) || 0,
          imagen: p.imagen ?? null,
          seccion: p.categoria_interna?.trim() || categoriaDe(p),
          disponible: p.disponible === undefined ? true : !!Number(p.disponible),
        })),
      );
      setEstado("listo");
    } catch {
      setEstado("error");
    }
  }, [id]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const secciones = useMemo(() => ["Todo", ...Array.from(new Set(productos.map((p) => p.seccion)))], [productos]);
  const visibles = useMemo(() => (seccion === "Todo" ? productos : productos.filter((p) => p.seccion === seccion)), [productos, seccion]);

  return {
    restaurante,
    secciones,
    seccion,
    setSeccion,
    productos: visibles,
    estado,
    reintentar: () => {
      setEstado("cargando");
      return cargar();
    },
    recargar: cargar,
  };
};
