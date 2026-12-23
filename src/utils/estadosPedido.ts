import type { Ionicons } from "@expo/vector-icons";

export type InfoEstado = {
  texto: string;
  icono: keyof typeof Ionicons.glyphMap;
  color: string;
  fondo: string;
  /** Tono para el tema oscuro (src/tema/tokens.ts, tono()). */
  tono: "ambar" | "azul" | "verde" | "rojo";
  /** Paso en la línea de tiempo: 0 recibido, 1 preparando, 2 en camino, 3 entregado; -1 cancelado. */
  paso: number;
};

const ESTADOS: Record<string, InfoEstado> = {
  pendiente: { texto: "Recibido", icono: "time-outline", color: "#B45309", fondo: "#FEF3C7", tono: "ambar", paso: 0 },
  confirmado: { texto: "Confirmado", icono: "checkmark-circle-outline", color: "#B45309", fondo: "#FEF3C7", tono: "ambar", paso: 0 },
  preparando: { texto: "Preparando", icono: "restaurant-outline", color: "#B45309", fondo: "#FEF3C7", tono: "ambar", paso: 1 },
  listo_recojo: { texto: "Listo para recoger", icono: "bag-check-outline", color: "#1D4ED8", fondo: "#DBEAFE", tono: "azul", paso: 2 },
  en_camino: { texto: "En camino", icono: "bicycle-outline", color: "#1D4ED8", fondo: "#DBEAFE", tono: "azul", paso: 2 },
  entregado: { texto: "Entregado", icono: "checkmark-done-circle-outline", color: "#047857", fondo: "#D1FAE5", tono: "verde", paso: 3 },
  completado: { texto: "Entregado", icono: "checkmark-done-circle-outline", color: "#047857", fondo: "#D1FAE5", tono: "verde", paso: 3 },
  cancelado: { texto: "Cancelado", icono: "close-circle-outline", color: "#B91C1C", fondo: "#FEE2E2", tono: "rojo", paso: -1 },
};

/** Texto, ícono y colores de un estado de pedido. */
export function infoEstado(estado?: string | null): InfoEstado {
  return ESTADOS[(estado || "pendiente").toLowerCase()] ?? ESTADOS.pendiente;
}

/** Un pedido sigue activo mientras no esté entregado ni cancelado. */
export const pedidoActivo = (estado?: string | null) => {
  const p = infoEstado(estado).paso;
  return p >= 0 && p < 3;
};

/**
 * El repartidor puede salir con el pedido: en los locales con encargado, solo cuando la cocina
 * lo marcó «listo para recoger»; en los que no tienen, mientras esté confirmado o en preparación.
 * Misma regla que motivoRechazo en backend/routes/pedidosRepartidor.js.
 */
export function puedeRecoger(p: { estado?: string | null; restaurante_con_cocina?: number | boolean | string | null }): boolean {
  const estado = (p.estado || "").toLowerCase();
  if (Number(p.restaurante_con_cocina) === 1 || p.restaurante_con_cocina === true) return estado === "listo_recojo";
  return ["confirmado", "preparando", "listo_recojo"].includes(estado);
}

/** El cliente puede cancelar mientras nadie tomó el pedido (igual que PUT /api/pedidos/:id/cancelar). */
export const sePuedeCancelar = (p?: { estado?: string | null; repartidor_id?: number | null } | null) =>
  !!p && p.estado === "pendiente" && !p.repartidor_id;
