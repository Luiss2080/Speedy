// Cuentas del carrito sin React, para usarlas en el contexto y en las pruebas.
// Las mismas reglas que aplica el servidor al crear el pedido (backend/routes/pedidos.js).

export type ExtraPrecio = { id: string; precio: number | string };
export type ItemPrecio = { precio: number; cantidad: number };
export type Cupon = { tipo: "porcentaje" | "monto_fijo" | "envio_gratis" | string; descuento: number } | null | undefined;

/** Redondea a centavos (evita 0.1 + 0.2 = 0.30000000000000004). */
export const redondear = (n: number) => Math.round((Number.isFinite(n) ? n : 0) * 100) / 100;

/** Unidades máximas de un plato en un pedido (el servidor rechaza más). */
export const MAX_CANTIDAD = 50;

/** Cantidad entera entre 1 y MAX_CANTIDAD. */
export const limitarCantidad = (n: number) => Math.min(MAX_CANTIDAD, Math.max(1, Math.round(Number(n) || 1)));

/** Id del plato en el carrito: el mismo plato con los mismos extras e instrucciones suma unidades en una sola fila. */
export function idItemCarrito(productoId: string | number, extras: readonly string[] = [], instrucciones = ""): string {
  const claves = [...extras].map(String).sort().join(".");
  const nota = instrucciones.trim().toLowerCase();
  return [productoId, claves || "sin", nota ? nota.replace(/\s+/g, "_").slice(0, 40) : ""].filter(Boolean).join("-");
}

/** Precio de una unidad con los extras elegidos. */
export function precioConExtras(base: number, extras: readonly ExtraPrecio[] = [], elegidos: readonly string[] = []): number {
  return redondear(base + extras.filter((e) => elegidos.includes(e.id)).reduce((s, e) => s + (Number(e.precio) || 0), 0));
}

/** Suma de precio × cantidad de cada plato (el precio ya trae los extras). */
export function subtotalCarrito(items: readonly ItemPrecio[]): number {
  return redondear(items.reduce((s, i) => s + (Number(i.precio) || 0) * (Number(i.cantidad) || 0), 0));
}

/** Descuento del cupón sobre los platos; nunca mayor que el subtotal. El envío gratis no descuenta platos. */
export function descuentoCupon(cupon: Cupon, subtotal: number): number {
  if (!cupon) return 0;
  let d = 0;
  if (cupon.tipo === "porcentaje") d = subtotal * (Number(cupon.descuento) / 100);
  else if (cupon.tipo === "monto_fijo") d = Number(cupon.descuento) || 0;
  return redondear(Math.min(Math.max(d, 0), subtotal));
}

/** Envío que se cobra: 0 al retirar en el local o con cupón de envío gratis. */
export function envioACobrar(envioBase: number, tipoServicio: "delivery" | "retiro" | string, cupon: Cupon): number {
  if (tipoServicio === "retiro" || cupon?.tipo === "envio_gratis") return 0;
  return redondear(Math.max(Number(envioBase) || 0, 0));
}

/** Subtotal, descuento, envío y total a pagar del carrito. */
export function resumenCarrito(o: { items: readonly ItemPrecio[]; cupon?: Cupon; envioBase: number; tipoServicio: string }) {
  const subtotal = subtotalCarrito(o.items);
  const descuento = descuentoCupon(o.cupon, subtotal);
  const envio = envioACobrar(o.envioBase, o.tipoServicio, o.cupon);
  return { subtotal, descuento, envio, total: redondear(subtotal - descuento + envio) };
}
