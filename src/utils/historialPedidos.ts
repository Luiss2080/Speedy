import type { Ionicons } from "@expo/vector-icons";

import type { PedidoApi } from "../modelos/tipos";
import { infoEstado, pedidoActivo } from "./estadosPedido";

// Filtros y órdenes del historial de pedidos del cliente.
export type Filtro = "todos" | "activos" | "entregados" | "cancelados";
export type Orden = "recientes" | "antiguos" | "mayor" | "menor";

export const ORDENES: { id: Orden; texto: string; icono: keyof typeof Ionicons.glyphMap }[] = [
  { id: "recientes", texto: "Más recientes primero", icono: "arrow-down-outline" },
  { id: "antiguos", texto: "Más antiguos primero", icono: "arrow-up-outline" },
  { id: "mayor", texto: "Mayor monto", icono: "trending-up-outline" },
  { id: "menor", texto: "Menor monto", icono: "trending-down-outline" },
];

export const fechaDe = (p: PedidoApi) => new Date(p.fecha_creacion).getTime() || 0;

export const coincideFiltro = (p: PedidoApi, f: Filtro) => {
  const paso = infoEstado(p.estado).paso;
  if (f === "activos") return pedidoActivo(p.estado);
  if (f === "entregados") return paso === 3;
  if (f === "cancelados") return paso === -1;
  return true;
};
