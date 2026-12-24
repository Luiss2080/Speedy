import Constants from "expo-constants";
import { Platform } from "react-native";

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
export const fetchWithTimeout = async (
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
