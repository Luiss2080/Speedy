import { API_URL, fetchWithTimeout } from "./ClienteHttp";

// --- Panel del restaurante (cuenta con rol «restaurante») ---

export type PedidoCocina = {
  id: number;
  codigo_seguimiento: string;
  estado: string;
  total_final: string | number;
  tipo_servicio: "delivery" | "retiro";
  notas?: string | null;
  metodo_pago?: string | null;
  fecha_creacion: string;
  cliente_nombre: string;
  repartidor_nombre?: string | null;
  items?: { cantidad: number; nombre: string; extras_json?: unknown; notas_item?: string | null }[];
};

export type EstadoCocina = "preparando" | "listo_recojo" | "entregado" | "cancelado";

async function pedirPanel<T>(ruta: string, headers: Record<string, string>, metodo = "GET", cuerpo?: object): Promise<{ ok: true; datos: T } | { ok: false; message: string }> {
  try {
    const res = await fetchWithTimeout(
      `${API_URL}${ruta}`,
      { method: metodo, headers: { "Content-Type": "application/json", ...headers }, body: cuerpo ? JSON.stringify(cuerpo) : undefined },
      8000,
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, message: data.message || "No se pudo completar la acción." };
    return { ok: true, datos: data as T };
  } catch {
    return { ok: false, message: "No se pudo conectar al servidor." };
  }
}

/** Datos del local y pedidos de hoy por estado. */
export const panelResumen = (headers: Record<string, string>) =>
  pedirPanel<{ restaurante: { id: number; nombre: string; estado: string; imagen_portada?: string; calificacion?: number; direccion_texto?: string }; hoy: { estado: string; cantidad: number; monto: string }[] }>(
    "/restaurante/resumen",
    headers,
  );

/** Pedidos del local con sus platos. */
export const panelPedidos = (headers: Record<string, string>) => pedirPanel<PedidoCocina[]>("/restaurante/pedidos", headers);

/** La cocina avanza un pedido (o lo rechaza si sigue pendiente). */
export const panelAvanzar = (id: number, estado: EstadoCocina, headers: Record<string, string>) =>
  pedirPanel<{ estado: string }>(`/restaurante/pedidos/${id}/estado`, headers, "PUT", { estado });

/** Abre o cierra el local. */
export const panelEstadoLocal = (estado: "abierto" | "cerrado", headers: Record<string, string>) =>
  pedirPanel<{ estado: string }>("/restaurante/estado", headers, "PUT", { estado });

/** Menú del local. */
export const panelMenu = (headers: Record<string, string>) =>
  pedirPanel<{ id: number; nombre: string; precio: string; imagen: string; categoria_interna: string; disponible: number | boolean }[]>(
    "/restaurante/productos",
    headers,
  );

/** Marca un plato como disponible o agotado. */
export const panelDisponible = (id: number, disponible: boolean, headers: Record<string, string>) =>
  pedirPanel<{ disponible: boolean }>(`/restaurante/productos/${id}`, headers, "PUT", { disponible });

// --- Soporte (rol «soporte»): todos los reclamos y su respuesta ---

export type ReclamoSoporte = {
  id: number;
  pedido_id: number | null;
  motivo: string;
  detalle: string;
  estado: "recibido" | "en_revision" | "resuelto";
  respuesta: string | null;
  fecha_creado: string;
  fecha_actualizado?: string;
  cliente_nombre: string;
  cliente_email?: string;
  codigo_seguimiento?: string | null;
  total_final?: string | number | null;
  restaurante_nombre?: string | null;
};

export const soporteReclamos = (headers: Record<string, string>) => pedirPanel<ReclamoSoporte[]>("/soporte/reclamos", headers);

/** Pasa un reclamo a revisión o lo resuelve con la respuesta para el cliente. */
export const soporteResponder = (id: number, estado: "en_revision" | "resuelto", respuesta: string, headers: Record<string, string>) =>
  pedirPanel<{ estado: string }>(`/soporte/reclamos/${id}`, headers, "PUT", { estado, respuesta: respuesta.trim() || undefined });
