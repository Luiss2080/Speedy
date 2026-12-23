// Agrupar, filtrar y resumir listas (historial, notificaciones y estadísticas). Sin dependencias de React Native.

/** Quita tildes y pasa a minúsculas, para buscar sin importar acentos. */
export const normalizar = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

const inicioDia = (t: number) => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

/** «Hoy», «Ayer», «Esta semana», «Este mes» o «Antes». */
export function grupoFecha(fecha: string | number | Date, ahora = Date.now()): string {
  const t = new Date(fecha).getTime();
  if (!Number.isFinite(t)) return "Antes";
  const dias = Math.round((inicioDia(ahora) - inicioDia(t)) / 86400000);
  if (dias <= 0) return "Hoy";
  if (dias === 1) return "Ayer";
  if (dias < 7) return "Esta semana";
  const a = new Date(ahora);
  const f = new Date(t);
  if (a.getFullYear() === f.getFullYear() && a.getMonth() === f.getMonth()) return "Este mes";
  return "Antes";
}

/** Agrupa en secciones por fecha, conservando el orden en que vienen los elementos. */
export function agruparPorFecha<T>(lista: T[], fecha: (x: T) => string | number | Date, ahora = Date.now()): { titulo: string; items: T[] }[] {
  const grupos: { titulo: string; items: T[] }[] = [];
  for (const x of lista) {
    const titulo = grupoFecha(fecha(x), ahora);
    const g = grupos.find((y) => y.titulo === titulo);
    if (g) g.items.push(x);
    else grupos.push({ titulo, items: [x] });
  }
  return grupos;
}

export type PedidoResumen = { id: number; estado?: string | null; fecha_creacion: string; total_final?: number | string | null; total?: number | string | null; restaurante_nombre?: string | null };

export const totalPedido = (p: PedidoResumen) => Number(p.total_final ?? p.total) || 0;

const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

/** Gasto de los últimos `meses` meses (incluido el actual), sin contar los pedidos cancelados. */
export function gastoPorMes(pedidos: PedidoResumen[], meses = 6, ahora = new Date()): { etiqueta: string; valor: number }[] {
  const salida: { etiqueta: string; valor: number; clave: string }[] = [];
  for (let i = meses - 1; i >= 0; i--) {
    const d = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1);
    salida.push({ etiqueta: MESES[d.getMonth()], valor: 0, clave: `${d.getFullYear()}-${d.getMonth()}` });
  }
  for (const p of pedidos) {
    if ((p.estado || "").toLowerCase() === "cancelado") continue;
    const f = new Date(p.fecha_creacion);
    const m = salida.find((s) => s.clave === `${f.getFullYear()}-${f.getMonth()}`);
    if (m) m.valor = Math.round((m.valor + totalPedido(p)) * 100) / 100;
  }
  return salida.map(({ etiqueta, valor }) => ({ etiqueta, valor }));
}

/** Gasto por restaurante, de mayor a menor; a partir del puesto `max` se juntan en «Otros». */
export function gastoPorRestaurante(pedidos: PedidoResumen[], max = 4): { etiqueta: string; valor: number }[] {
  const mapa = new Map<string, number>();
  for (const p of pedidos) {
    if ((p.estado || "").toLowerCase() === "cancelado") continue;
    const k = p.restaurante_nombre || "Restaurante";
    mapa.set(k, (mapa.get(k) || 0) + totalPedido(p));
  }
  const orden = [...mapa.entries()].sort((a, b) => b[1] - a[1]).map(([etiqueta, valor]) => ({ etiqueta, valor: Math.round(valor * 100) / 100 }));
  if (orden.length <= max) return orden;
  const otros = orden.slice(max - 1).reduce((s, x) => s + x.valor, 0);
  return [...orden.slice(0, max - 1), { etiqueta: "Otros", valor: Math.round(otros * 100) / 100 }];
}

/** Totales para la cabecera de estadísticas. */
export function resumenPedidos(pedidos: PedidoResumen[]) {
  const validos = pedidos.filter((p) => (p.estado || "").toLowerCase() !== "cancelado");
  const gastado = Math.round(validos.reduce((s, p) => s + totalPedido(p), 0) * 100) / 100;
  return {
    pedidos: validos.length,
    gastado,
    promedio: validos.length ? Math.round((gastado / validos.length) * 100) / 100 : 0,
    entregados: validos.filter((p) => ["entregado", "completado"].includes((p.estado || "").toLowerCase())).length,
  };
}

const DIAS_CORTOS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

/** Completa los 7 últimos días (hoy al final) con lo que vino del servidor como { dia: "AAAA-MM-DD", monto }. */
export function ultimos7Dias(dias: { dia: string; monto: number }[], hoy = new Date()): { etiqueta: string; valor: number }[] {
  const salida: { etiqueta: string; valor: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - i);
    const clave = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const fila = dias.find((x) => x.dia === clave);
    salida.push({ etiqueta: i === 0 ? "Hoy" : DIAS_CORTOS[d.getDay()], valor: fila ? Number(fila.monto) || 0 : 0 });
  }
  return salida;
}
