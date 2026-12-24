export type Notificacion = { id: number; titulo: string; mensaje: string; fecha: string; leido?: number | boolean };
export type TipoNotificacion = "pedido" | "promo" | "reclamo" | "general";

/** Tipo de aviso por su texto: reclamo, promoción, pedido o general (en ese orden de prioridad). */
export function tipoNotificacion(n: Pick<Notificacion, "titulo" | "mensaje">): TipoNotificacion {
  const t = `${n.titulo} ${n.mensaje}`.toLowerCase();
  if (/reclamo|soporte/.test(t)) return "reclamo";
  if (/oferta|promo|cup[oó]n|descuento|gratis|2x1/.test(t)) return "promo";
  if (/pedido|repartidor|cocina|entregad/.test(t)) return "pedido";
  return "general";
}

/** Cuántas sin leer, sin contar las promociones si el usuario las apagó. */
export function contarSinLeer(lista: Notificacion[], verPromos = true): number {
  return lista.filter((n) => !n.leido && (verPromos || tipoNotificacion(n) !== "promo")).length;
}

/** «Hace 5 min», «Hace 3 h», «Ayer» o la fecha. */
export function haceCuanto(fecha: string, ahora = Date.now()): string {
  const t = new Date(fecha).getTime();
  if (!Number.isFinite(t)) return "";
  const min = Math.round((ahora - t) / 60000);
  if (min < 1) return "Ahora";
  if (min < 60) return `Hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `Hace ${h} h`;
  if (h < 48) return "Ayer";
  return new Date(t).toLocaleDateString("es-BO", { day: "numeric", month: "short" });
}

/** Más nuevas primero. */
export const porFecha = (a: Notificacion, b: Notificacion) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime();
