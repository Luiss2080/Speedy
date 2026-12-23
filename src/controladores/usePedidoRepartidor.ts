import { useCallback, useEffect, useState } from "react";

import { API_URL } from "../servicios/BaseDeDatos";
import { authHeaders } from "../stores/useAuthStore";
import type { PedidoApi } from "../modelos/tipos";

/** Carga un pedido por id para las pantallas del repartidor. */
export function usePedidoRepartidor(id?: string | number | null) {
  const [pedido, setPedido] = useState<PedidoApi | null>(null);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error" | "noExiste">(id ? "cargando" : "noExiste");

  const cargar = useCallback(async () => {
    if (!id) {
      setEstado("noExiste");
      return;
    }
    try {
      const res = await fetch(`${API_URL}/pedidos/${id}`, { headers: authHeaders() });
      if (res.status === 404) {
        setEstado("noExiste");
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      setPedido(await res.json());
      setEstado("listo");
    } catch {
      setEstado("error");
    }
  }, [id]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  return { pedido, estado, recargar: cargar, reintentar: () => { setEstado("cargando"); cargar(); } };
}
