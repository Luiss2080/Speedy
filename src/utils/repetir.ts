// Repetir un pedido: arma los ítems del carrito con los precios y la disponibilidad de hoy.
import type { ItemCarrito } from "../modelos/tipos";

export type ItemPedido = { producto_id: number | string; cantidad: number; precio_unitario?: number | string; nombre_producto_snapshot?: string | null };
export type ProductoActual = { id: number | string; nombre: string; precio: number | string; imagen?: string | null; disponible?: number | boolean | null };

/**
 * Devuelve los ítems que se pueden volver a pedir (con el precio actual) y los nombres de los que ya no están.
 * `ahora` sirve para que los ids del carrito no choquen entre sí.
 */
export function armarRepeticion(
  items: ItemPedido[],
  productos: ProductoActual[],
  restaurante: { id: number; nombre: string },
  ahora = Date.now(),
): { items: ItemCarrito[]; faltan: string[] } {
  const salida: ItemCarrito[] = [];
  const faltan: string[] = [];
  items.forEach((it, i) => {
    const p = productos.find((x) => String(x.id) === String(it.producto_id));
    const disponible = p && (p.disponible === undefined || p.disponible === null || Number(p.disponible) === 1 || p.disponible === true);
    if (!p || !disponible) {
      faltan.push(it.nombre_producto_snapshot || p?.nombre || "Un plato");
      return;
    }
    salida.push({
      id: `${p.id}-${ahora}-${i}`,
      producto_id: String(p.id),
      restaurante_id: restaurante.id,
      restaurante: restaurante.nombre,
      nombre: p.nombre,
      imagen: p.imagen ?? null,
      precio: Number(p.precio) || 0,
      cantidad: Math.max(1, Math.round(Number(it.cantidad) || 1)),
    });
  });
  return { items: salida, faltan };
}
