export type Periodo = "semana" | "mes" | "todo";

export type PedidoRepartidor = {
  id: number;
  estado?: string;
  costo_envio?: string | number;
  total_final?: string | number;
  fecha_creacion?: string;
  fecha_entrega_real?: string | null;
  restaurante_nombre?: string;
};

/** Inicio del período (lunes de esta semana, día 1 del mes o nada). */
export function inicioPeriodo(periodo: Periodo, hoy = new Date()): Date | null {
  if (periodo === "todo") return null;
  const d = new Date(hoy.getFullYear(), hoy.getMonth(), periodo === "mes" ? 1 : hoy.getDate());
  if (periodo === "semana") d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

/** Entregas del período y lo ganado (el repartidor cobra el costo de envío). */
export function resumenGanancias(pedidos: PedidoRepartidor[], periodo: Periodo, hoy = new Date()) {
  const desde = inicioPeriodo(periodo, hoy);
  const entregas = pedidos
    .filter((p) => p.estado === "entregado")
    .filter((p) => {
      if (!desde) return true;
      const f = new Date(p.fecha_entrega_real || p.fecha_creacion || "");
      return Number.isFinite(f.getTime()) && f >= desde;
    });
  const total = entregas.reduce((s, p) => s + (Number(p.costo_envio) || 0), 0);
  return { entregas, total, promedio: entregas.length ? total / entregas.length : 0 };
}
