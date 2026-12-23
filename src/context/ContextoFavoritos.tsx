import React, { createContext, useContext, useEffect, useState } from "react";
import { Producto } from "../modelos/tipos";
import { API_URL } from "../servicios/BaseDeDatos";
import { authHeaders, useAuthStore } from "../stores/useAuthStore";
import type { ProductoApi } from "../modelos/tipos";
import { registrarError } from "../utils/registro";

type FavoritoItem = {
  id: string;
  nombre: string;
  imagen: string;
  rating: number; // Storing minimal info for the list
  precio: number;
};

type ContextoFavoritosType = {
  favoritos: FavoritoItem[];
  toggleFavorito: (producto: Pick<Producto, "id" | "nombre" | "imagen" | "precio">) => void;
  esFavorito: (id: string) => boolean;
};

const ContextoFavoritos = createContext<ContextoFavoritosType | undefined>(
  undefined,
);

export const FavoritosProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [favoritos, setFavoritos] = useState<FavoritoItem[]>([]);
  const { user } = useAuthStore();
  // Hardcoded user ID for demo - REMOVED

  useEffect(() => {
    if (user?.id) {
      fetchFavoritos(user.id);
    } else {
      setFavoritos([]);
    }
  }, [user]);

  const fetchFavoritos = async (usuarioId: number) => {
    try {
      const res = await fetch(`${API_URL}/favoritos`, { headers: authHeaders() });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data)) {
        setFavoritos(
          data.map((p: ProductoApi) => ({
            id: String(p.id), // la app compara ids como texto
            nombre: p.nombre,
            imagen: p.imagen ?? "",
            precio: Number(p.precio) || 0,
            rating: 4.5,
          })),
        );
      }
    } catch (e) {
      registrarError("Favoritos", e);
    }
  };

  const toggleFavorito = async (producto: Pick<Producto, "id" | "nombre" | "imagen" | "precio">) => {
    if (!user) return; // Guard clause
    const esFav = favoritos.some((fav) => fav.id === producto.id);

    // Optimistic Update
    if (esFav) {
      setFavoritos((prev) => prev.filter((f) => f.id !== producto.id));
      try {
        await fetch(`${API_URL}/favoritos/${producto.id}`, { method: "DELETE", headers: authHeaders() });
      } catch (e) {
        registrarError("Favoritos", e);
      }
    } else {
      const newFav = {
        id: producto.id,
        nombre: producto.nombre,
        imagen: producto.imagen,
        rating: 4.5,
        precio: producto.precio,
      };
      setFavoritos((prev) => [...prev, newFav]);
      try {
        await fetch(`${API_URL}/favoritos`, {
          method: "POST",
          headers: { "Content-Type": "application/json", ...authHeaders() },
          body: JSON.stringify({ producto_id: producto.id }),
        });
      } catch (e) {
        registrarError("Favoritos", e);
      }
    }
  };

  const esFavorito = (id: string) => {
    return favoritos.some((fav) => fav.id === id);
  };

  return (
    <ContextoFavoritos.Provider
      value={{ favoritos, toggleFavorito, esFavorito }}
    >
      {children}
    </ContextoFavoritos.Provider>
  );
};

export const useFavoritos = () => {
  const context = useContext(ContextoFavoritos);
  if (!context)
    throw new Error("useFavoritos debe usarse dentro de FavoritosProvider");
  return context;
};
