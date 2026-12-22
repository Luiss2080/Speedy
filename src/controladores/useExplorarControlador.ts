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

export const CATEGORIAS_EXPLORAR = ["Todos", "Hamburguesas", "Pizza", "Pollo", "Bebidas", "Postres", "Saludable", "Tradicional"] as const;

const REGLAS: [RegExp, string][] = [
  [/hamburgues|burger/i, "Hamburguesas"],
  [/pizza/i, "Pizza"],
  [/pollo|nugget|alita|wrap|crocante|brasa/i, "Pollo"],
  [/bebida|refresco|gaseosa|agua|jugo|caf[eé]|frapp|cappuccino|limonada|batido/i, "Bebidas"],
  [/postre|helado|pastel|torta|dona|churro|volc[aá]n|chocolate|cake/i, "Postres"],
  [/ensalada|saludable|bowl|verde/i, "Saludable"],
];

/** Categoría de un producto por su categoría interna, nombre o descripción. */
export function categoriaDe(p: { nombre?: string; descripcion?: string; categoria_interna?: string; categoria?: string }): string {
  const texto = `${p.categoria_interna ?? ""} ${p.categoria ?? ""} ${p.nombre ?? ""} ${p.descripcion ?? ""}`;
  return REGLAS.find(([re]) => re.test(texto))?.[1] ?? "Tradicional";
}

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

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return productos.filter(
      (p) =>
        (categoriaActiva === "Todos" || p.categoria === categoriaActiva) &&
        (!q || `${p.nombre} ${p.descripcion}`.toLowerCase().includes(q)),
    );
  }, [productos, busqueda, categoriaActiva]);

  return {
    busqueda,
    setBusqueda,
    categoriaActiva,
    setCategoriaActiva,
    filtrados,
    total: productos.length,
    estado,
    reintentar: () => {
      setEstado("cargando");
      return cargar();
    },
    recargar: cargar,
  };
};
