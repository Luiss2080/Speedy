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
