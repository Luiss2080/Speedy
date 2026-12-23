import Constants from "expo-constants";
import { Platform } from "react-native";
import type { Categoria, Restaurante } from "../modelos/tipos";

// URL del backend. Se puede fijar con EXPO_PUBLIC_API_URL (por ejemplo http://192.168.1.15:3100/api)
// o cambiar solo el puerto con EXPO_PUBLIC_API_PORT (3000 por defecto). Sin ellas se usa la IP de
// la computadora que sirve Metro, así el teléfono llega al backend de la misma red.
const PUERTO_API = process.env.EXPO_PUBLIC_API_PORT || "3000";

const getApiUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL.replace(/\/+$/, "");
  if (Platform.OS === "web") return `http://localhost:${PUERTO_API}/api`;
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) return `http://${hostUri.split(":")[0]}:${PUERTO_API}/api`;
  return `http://localhost:${PUERTO_API}/api`;
};

export const API_URL = getApiUrl();

// Helper to prevent infinite hangs
const fetchWithTimeout = async (
  url: string,
  options: RequestInit = {},
  timeout = 5000,
) => {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(id);
    return response;
  } catch (err) {
    clearTimeout(id);
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error("Timeout: El servidor tardó mucho en responder");
    }
    throw err;
  }
};

// --- DATA ACCESS METHODS ---

export const getCategorias = async () => {
  try {
    const response = await fetch(`${API_URL}/categorias`);
    if (!response.ok) throw new Error("Error fetching categorias");
    return await response.json();
  } catch (error) {
    console.error("API Error (Categorias):", error);
    return [];
  }
};

export const getRestaurantes = async () => {
  try {
    const response = await fetch(`${API_URL}/restaurantes`);
    if (!response.ok) throw new Error("Error fetching restaurantes");
    return await response.json();
  } catch (error) {
    console.error("API Error (Restaurantes):", error);
    return [];
  }
};

export const getProductosPorRestaurante = async (restauranteId: number) => {
  try {
    const response = await fetch(
      `${API_URL}/productos?restaurante_id=${restauranteId}`,
    );
    if (!response.ok) throw new Error("Error fetching productos");
    return await response.json();
  } catch (error) {
    console.error("API Error (Productos):", error);
    return [];
  }
};

export const getProductosTodos = async () => {
  try {
    const response = await fetch(`${API_URL}/productos`);
    if (!response.ok) throw new Error("Error fetching productos");
    return await response.json();
  } catch (error) {
    console.error("API Error (Productos Todos):", error);
    return [];
  }
};

export const getProductoDetalle = async (id: string | number) => {
  try {
    const response = await fetch(`${API_URL}/productos/${id}`);
    if (!response.ok) throw new Error("Error fetching producto detalle");
    return await response.json();
  } catch (error) {
    console.error("API Error (Producto Detalle):", error);
    return null;
  }
};

export const loginUsuario = async (usuario: string, pin: string) => {
  try {
    console.log(`Intentando login en: ${API_URL}/login`);
    const response = await fetchWithTimeout(
      `${API_URL}/login`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usuario, password: pin }),
      },
      5000,
    ); // 5 sec timeout

    return await response.json();
  } catch (error) {
    console.error("API Error (Login):", error);
    return {
      success: false,
      message: "No se pudo conectar al servidor. Verifica tu IP.",
    };
  }
};

/** Crea un pedido con el token. Devuelve { success, id, message }. */
export const crearPedido = async (pedido: object, headers: Record<string, string>) => {
  try {
    const response = await fetchWithTimeout(
      `${API_URL}/pedidos`,
      { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(pedido) },
      10000,
    );
    const data = await response.json().catch(() => ({}));
    return response.ok ? data : { success: false, message: data.message || "No se pudo hacer el pedido." };
  } catch {
    return { success: false, message: "No se pudo conectar al servidor." };
  }
};

/** Cambia la contraseña del usuario. Devuelve { success, message }. */
export const cambiarClave = async (
  usuarioId: number,
  actual: string,
  nueva: string,
  headers: Record<string, string>,
): Promise<{ success: boolean; message?: string }> => {
  try {
    const response = await fetchWithTimeout(
      `${API_URL}/usuarios/${usuarioId}/password`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify({ actual, nueva }),
      },
      8000,
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return { success: false, message: data.message || "No se pudo cambiar la contraseña." };
    return { success: true, message: data.message };
  } catch {
    return { success: false, message: "No se pudo conectar al servidor." };
  }
};

/** Categorías y restaurantes del Inicio. A diferencia de getCategorias/getRestaurantes, lanza error si falla. */
export const cargarInicio = async (): Promise<{ categorias: Categoria[]; restaurantes: Restaurante[] }> => {
  const [rc, rr] = await Promise.all([
    fetchWithTimeout(`${API_URL}/categorias`, {}, 8000),
    fetchWithTimeout(`${API_URL}/restaurantes`, {}, 8000),
  ]);
  if (!rc.ok || !rr.ok) throw new Error("El servidor respondió con error");
  return { categorias: await rc.json(), restaurantes: await rr.json() };
};

/** Guarda nombre, correo y teléfono del usuario (PUT /usuarios/:id con el token). */
export const actualizarPerfil = async (
  usuarioId: number,
  datos: { nombre: string; email: string; telefono?: string },
  headers: Record<string, string>,
): Promise<{ success: boolean; message?: string }> => {
  try {
    const response = await fetchWithTimeout(
      `${API_URL}/usuarios/${usuarioId}`,
      { method: "PUT", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(datos) },
      8000,
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return { success: false, message: data.message || data.error || "No se pudo guardar el perfil." };
    return { success: true };
  } catch {
    return { success: false, message: "No se pudo conectar al servidor." };
  }
};

/** El repartidor acepta un pedido (PUT /pedidos/:id/aceptar). */
export const aceptarPedido = (pedidoId: number | string, headers: Record<string, string>) =>
  accionRepartidor(`${API_URL}/pedidos/${pedidoId}/aceptar`, {}, headers);

/** El repartidor avanza el pedido a «en_camino» o «entregado». */
export const avanzarPedido = (pedidoId: number | string, estado: "en_camino" | "entregado", headers: Record<string, string>) =>
  accionRepartidor(`${API_URL}/pedidos/${pedidoId}/estado`, { estado }, headers);

async function accionRepartidor(url: string, cuerpo: object, headers: Record<string, string>): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await fetchWithTimeout(url, { method: "PUT", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(cuerpo) }, 8000);
    const data = await res.json().catch(() => ({}));
    return res.ok ? { success: true } : { success: false, message: data.message || "No se pudo completar la acción." };
  } catch {
    return { success: false, message: "No se pudo conectar al servidor." };
  }
}

/** Crea una cuenta de cliente. Devuelve lo mismo que el login ({ success, token, user }) o { success: false, message, errores }. */
export const registrarUsuario = async (datos: { nombre: string; email: string; password: string; telefono?: string }) => {
  try {
    const response = await fetchWithTimeout(
      `${API_URL}/registro`,
      { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(datos) },
      8000,
    );
    const data = await response.json().catch(() => ({}));
    return response.ok ? data : { success: false, message: data.message || "No se pudo crear la cuenta.", errores: data.errores };
  } catch {
    return { success: false, message: "No se pudo conectar al servidor." };
  }
};

/** Califica un pedido entregado (1 a 5 estrellas y comentario). */
export const calificarPedido = async (
  pedidoId: number | string,
  datos: { estrellas: number; comentario?: string; estrellas_repartidor?: number | null },
  headers: Record<string, string>,
): Promise<{ success: boolean; message?: string }> => {
  try {
    const response = await fetchWithTimeout(
      `${API_URL}/pedidos/${pedidoId}/resena`,
      { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(datos) },
      8000,
    );
    const data = await response.json().catch(() => ({}));
    return response.ok ? { success: true } : { success: false, message: data.message || "No se pudo guardar la calificación." };
  } catch {
    return { success: false, message: "No se pudo conectar al servidor." };
  }
};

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
