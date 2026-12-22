import type { Ionicons } from "@expo/vector-icons";

export type InfoEstado = {
  texto: string;
  icono: keyof typeof Ionicons.glyphMap;
  color: string;
  fondo: string;
  /** Paso en la línea de tiempo: 0 recibido, 1 preparando, 2 en camino, 3 entregado; -1 cancelado. */
  paso: number;
};

const ESTADOS: Record<string, InfoEstado> = {
  pendiente: { texto: "Recibido", icono: "time-outline", color: "#B45309", fondo: "#FEF3C7", paso: 0 },
  confirmado: { texto: "Confirmado", icono: "checkmark-circle-outline", color: "#B45309", fondo: "#FEF3C7", paso: 0 },
  preparando: { texto: "Preparando", icono: "restaurant-outline", color: "#B45309", fondo: "#FEF3C7", paso: 1 },
  listo_recojo: { texto: "Listo para recoger", icono: "bag-check-outline", color: "#1D4ED8", fondo: "#DBEAFE", paso: 2 },
  en_camino: { texto: "En camino", icono: "bicycle-outline", color: "#1D4ED8", fondo: "#DBEAFE", paso: 2 },
  entregado: { texto: "Entregado", icono: "checkmark-done-circle-outline", color: "#047857", fondo: "#D1FAE5", paso: 3 },
  completado: { texto: "Entregado", icono: "checkmark-done-circle-outline", color: "#047857", fondo: "#D1FAE5", paso: 3 },
  cancelado: { texto: "Cancelado", icono: "close-circle-outline", color: "#B91C1C", fondo: "#FEE2E2", paso: -1 },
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
