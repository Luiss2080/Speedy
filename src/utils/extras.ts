// Extras guardados en detalle_pedido.extras_json (los calcula el servidor al crear el pedido).

export type ExtraGuardado = { id: number; nombre: string; precio: number };

/** Lee extras_json: mysql2 lo entrega ya como arreglo, pero en otras rutas puede llegar como texto. */
export function leerExtras(valor: unknown): ExtraGuardado[] {
  let v = valor;
  if (typeof v === "string") {
    try {
      v = JSON.parse(v);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(v)) return [];
  return v.filter((e): e is ExtraGuardado => !!e && typeof e === "object" && typeof (e as ExtraGuardado).nombre === "string");
}

/** «Queso Extra, Tocino» o cadena vacía si no hay extras. */
export const textoExtras = (valor: unknown) => leerExtras(valor).map((e) => e.nombre).join(", ");
