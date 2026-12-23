import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useContext, useEffect, useState } from "react";

import { ContextoCarrito } from "../context/ContextoCarrito";
import { API_URL, crearPedido } from "../servicios/BaseDeDatos";
import { authHeaders, useAuthStore } from "../stores/useAuthStore";
import { redondear } from "../utils/carrito";
import { faltaParaPedir } from "../utils/formularios";
import { metodoPagoTarjeta } from "../utils/tarjetas";

import type { Tarjeta } from "../modelos/tipos";

export const useCarritoControlador = () => {
  const router = useRouter();
  const { user } = useAuthStore();
  const ctx = useContext(ContextoCarrito)!;
  const { items, total, costoEnvio, direccionEntrega, tipoServicio, cotizarEnvio, limpiarCarrito, actualizarCantidad, removerItem, metodoPago, notas } = ctx;
  const [tarjeta, setTarjeta] = useState<Tarjeta | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const restauranteId = items[0]?.restaurante_id;
  useEffect(() => {
    if (restauranteId) cotizarEnvio(restauranteId, direccionEntrega?.id ?? 0, tipoServicio);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restauranteId, direccionEntrega?.id, tipoServicio]);

  // Si todavía no eligió dirección, se propone la primera que tenga guardada.
  const { setDireccionEntrega } = ctx;
  useEffect(() => {
    if (!user || direccionEntrega || tipoServicio !== "delivery" || !items.length) return;
    let vigente = true;
    fetch(`${API_URL}/direcciones`, { headers: authHeaders() })
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => {
        if (vigente && Array.isArray(d) && d.length) setDireccionEntrega({ ...d[0], direccion: d[0].calle_numero });
      })
      .catch(() => {});
    return () => {
      vigente = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, tipoServicio, items.length > 0]);

  const envio = tipoServicio === "retiro" ? 0 : costoEnvio;
  const totalPagar = redondear(total + envio);
  const falta = faltaParaPedir({ cantidad: items.length, tipoServicio, direccion: direccionEntrega, metodoPago, tarjeta });

  const toque = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

  const confirmar = async (): Promise<number | null> => {
    if (falta || !user) return null;
    setEnviando(true);
    setError(null);
    const res = await crearPedido({
      restaurante_id: restauranteId,
      // Solo el código: el servidor revisa el cupón y calcula el descuento (no se manda ningún monto).
      cupon: ctx.cupon?.codigo || undefined,
      // El servidor vuelve a calcular el precio con el plato y los extras; el precio va solo para detectar cambios.
      items: items.map((i) => ({
        producto_id: Number(i.producto_id),
        cantidad: i.cantidad,
        precio: i.precio,
        extras: (i.extrasSeleccionados ?? []).map((e) => Number(e.id)),
        instrucciones: i.instrucciones || undefined,
      })),
      metodo_pago: metodoPago === "Tarjeta" && tarjeta ? metodoPagoTarjeta(tarjeta) : metodoPago,
      notas,
      direccion_entrega_id: tipoServicio === "delivery" ? direccionEntrega?.id : null,
      direccion_origen: items[0]?.restaurante,
      tipo_servicio: tipoServicio,
    }, authHeaders());
    setEnviando(false);
    if (!res?.success) {
      setError(res?.message || "No se pudo hacer el pedido. Inténtalo de nuevo.");
      return null;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    limpiarCarrito();
    return res.id ?? null;
  };

  return {
    ...ctx,
    router,
    envio,
    totalPagar,
    falta,
    tarjeta,
    setTarjeta,
    enviando,
    error,
    confirmar,
    incrementar: (id: string, c: number) => {
      toque();
      actualizarCantidad(id, c + 1);
    },
    decrementar: (id: string, c: number) => {
      toque();
      actualizarCantidad(id, c - 1);
    },
    eliminarItem: (id: string) => {
      toque();
      removerItem(id);
    },
  };
};
