import Constants from "expo-constants";
import { Platform } from "react-native";

const getApiUrl = () => {
  // --- CONFIGURACIÓN DINÁMICA DE IP ---
  // Detecta automáticamente la IP de tu computadora (Metro Server)

  if (Platform.OS === "web") return "http://localhost:3000/api";

  // Intenta obtener la IP del host de Expo
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const ip = hostUri.split(":")[0];
    return `http://${ip}:3000/api`;
  }

  // Fallback (Solo si todo falla) - Puedes dejar una por defecto o localhost
  // FOR DEBUGGING: Use your machine's local IP if testing on device, or localhost for emulator
  return "http://localhost:3000/api";
  // return "http://192.168.1.15:3000/api";
};

export const API_URL = getApiUrl();
console.log(`📡 Conectando a API Backend en: ${API_URL}`);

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
      signal: controller.signal as any, // Type cast for RN compatibility
    });
    clearTimeout(id);
    return response;
  } catch (err: any) {
    clearTimeout(id);
    if (err.name === "AbortError") {
      throw new Error("Timeout: El servidor tardó mucho en responder");
    }
    throw err;
  }
};

// --- INITIALIZATION (No longer creates tables locally) ---
export const initDB = async () => {
  // Check API health if needed, simplifies to just returning true
  console.log("Inicialización de Base de Datos (Modo API): LISTO");
  return true;
};

export const seedDB = async () => {
  console.log("Seeding handles by API/Backend Logic manually via SQL script.");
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

export const crearPedido = async (pedido: any) => {
  try {
    const response = await fetch(`${API_URL}/pedidos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pedido),
    });
    return await response.json();
  } catch (error) {
    console.error("API Error (Pedido):", error);
    return { success: false, message: "Error de conexión" };
  }
};

export const getPedidosUsuario = async (usuarioId: number) => {
  try {
    const response = await fetch(`${API_URL}/pedidos?usuario_id=${usuarioId}`);
    if (!response.ok) throw new Error("Error fetching pedidos");
    return await response.json();
  } catch (error) {
    console.error("API Error (Pedidos Usuario):", error);
    return [];
  }
};

export const getGananciasRepartidor = async (repartidorId: number) => {
  try {
    const response = await fetch(
      `${API_URL}/pedidos?repartidor_id=${repartidorId}&estado=entregado`,
    );
    if (!response.ok) throw new Error("Error fetching ganancias");
    const pedidos = await response.json();

    // Calculate totals locally
    const days = ["Dom", "Lun", "Mar", "Mie", "Jue", "Vie", "Sab"];
    const mockData = days.map((d) => ({ day: d, amount: Math.random() * 50 }));

    return mockData;
  } catch (error) {
    console.error("API Error (Ganancias):", error);
    return [];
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
export const cargarInicio = async (): Promise<{ categorias: any[]; restaurantes: any[] }> => {
  const [rc, rr] = await Promise.all([
    fetchWithTimeout(`${API_URL}/categorias`, {}, 8000),
    fetchWithTimeout(`${API_URL}/restaurantes`, {}, 8000),
  ]);
  if (!rc.ok || !rr.ok) throw new Error("El servidor respondió con error");
  return { categorias: await rc.json(), restaurantes: await rr.json() };
};

/** Guarda nombre y correo del usuario (PUT /usuarios/:id con el token). */
export const actualizarPerfil = async (
  usuarioId: number,
  datos: { nombre: string; email: string },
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
