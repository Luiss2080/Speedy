import { useCallback, useEffect, useMemo, useState } from "react";

import { API_URL } from "../servicios/BaseDeDatos";

export type ProductoExplorar = {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: string;
  imagen: string | null;
  restauranteId?: number;
};

/**
 * Categorías de los platos en el orden de Explorar. Es la misma lista que
 * CATEGORIAS_PLATO en backend/routes/catalogo.js (una prueba lo comprueba).
 * Cada plato trae la suya desde la base (productos.categoria): ya no se deduce por palabras.
 */
export const CATEGORIAS_PLATO = [
  "Hamburguesas", "Pizza", "Pollo", "Sopas", "Mexicana", "Japonesa", "Carnes", "Pastas",
  "Saludable", "Cafetería", "Bebidas", "Postres", "Acompañamientos", "Otros",
] as const;

/** Categoría que trae el plato; «Otros» si falta. */
export function categoriaDe(p: { categoria?: string | null }): string {
  const c = (p.categoria ?? "").trim();
  return c || "Otros";
}

/** «Todos» y luego las categorías que tienen platos, en el orden de CATEGORIAS_PLATO (las desconocidas al final). */
export function categoriasConPlatos(productos: readonly { categoria: string }[]): string[] {
  const presentes = new Set(productos.map((p) => p.categoria));
  const conocidas: readonly string[] = CATEGORIAS_PLATO;
  const ordenadas = conocidas.filter((c) => presentes.has(c));
  const otras = [...presentes].filter((c) => !conocidas.includes(c)).sort((a, b) => a.localeCompare(b, "es"));
  return ["Todos", ...ordenadas, ...otras];
}

/** Platos que coinciden con la categoría y la búsqueda (sin distinguir mayúsculas ni tildes). */
export function filtrarPlatos<T extends { nombre: string; descripcion: string; categoria: string }>(productos: readonly T[], categoria: string, busqueda: string): T[] {
  const q = sinTildes(busqueda.trim());
  return productos.filter((p) => (categoria === "Todos" || p.categoria === categoria) && (!q || sinTildes(`${p.nombre} ${p.descripcion}`).includes(q)));
}

const sinTildes = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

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
        (Array.isArray(data) ? data : []).map((p: any) => ({
          id: String(p.id),
          nombre: p.nombre,
          descripcion: p.descripcion || "",
          precio: Number(p.precio) || 0,
          categoria: categoriaDe(p),
          imagen: p.imagen,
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
