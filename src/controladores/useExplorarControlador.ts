import { useCallback, useEffect, useMemo, useState } from "react";

import { API_URL } from "../servicios/BaseDeDatos";
import { categoriaDe, categoriasConPlatos, filtrarPlatos } from "../utils/catalogo";
import type { ProductoApi } from "../modelos/tipos";

export type ProductoExplorar = {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: string;
  imagen: string | null;
  restauranteId?: number;
};

export const useExplorarControlador = () => {
  const [busqueda, setBusqueda] = useState("");
  const [categoriaActiva, setCategoriaActiva] = useState<string>("Todos");
  const [productos, setProductos] = useState<ProductoExplorar[]>([]);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");

  const cargar = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/productos`);
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      setProductos(
        (Array.isArray(data) ? data : []).map((p: ProductoApi) => ({
          id: String(p.id),
          nombre: p.nombre,
          descripcion: p.descripcion || "",
          precio: Number(p.precio) || 0,
          categoria: categoriaDe(p),
          imagen: p.imagen ?? null,
          restauranteId: p.restaurante_id,
        })),
      );
      setEstado("listo");
    } catch {
      setEstado("error");
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const filtrados = useMemo(() => filtrarPlatos(productos, categoriaActiva, busqueda), [productos, busqueda, categoriaActiva]);
  const categorias = useMemo(() => categoriasConPlatos(productos), [productos]);

  return {
    busqueda,
    setBusqueda,
    categoriaActiva,
    setCategoriaActiva,
    filtrados,
    categorias,
    total: productos.length,
    estado,
    reintentar: () => {
      setEstado("cargando");
      return cargar();
    },
    recargar: cargar,
  };
};
