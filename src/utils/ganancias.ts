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

const DIAS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

/** Lo ganado cada uno de los últimos `dias` días (hoy al final), para el gráfico de barras. */
export function gananciasPorDia(pedidos: PedidoRepartidor[], dias = 7, hoy = new Date()): { etiqueta: string; valor: number }[] {
  const salida: { etiqueta: string; valor: number; clave: string }[] = [];
  for (let i = dias - 1; i >= 0; i--) {
    const d = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - i);
    salida.push({ etiqueta: i === 0 ? "Hoy" : DIAS[d.getDay()], valor: 0, clave: d.toDateString() });
  }
  for (const p of pedidos) {
    if (p.estado !== "entregado") continue;
    const f = new Date(p.fecha_entrega_real || p.fecha_creacion || "");
    const dia = salida.find((s) => s.clave === f.toDateString());
    if (dia) dia.valor = Math.round((dia.valor + (Number(p.costo_envio) || 0)) * 100) / 100;
  }
  return salida.map(({ etiqueta, valor }) => ({ etiqueta, valor }));
}
