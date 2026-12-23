import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface User {
  id: number;
  nombre: string;
  email?: string;
  rol: "cliente" | "repartidor" | "admin" | "restaurante" | "soporte";
  avatar?: string;
  telefono?: string;
}

/** Fila de `repartidores` que devuelve el login de un repartidor. */
export interface RepartidorInfo {
  id: number;
  estado: string;
  tipo_vehiculo?: string | null;
  modelo_vehiculo?: string | null;
  placa_vehiculo?: string | null;
  foto_perfil?: string | null;
  calificacion_promedio?: number | string | null;
}

interface AuthState {
  user: User | null;
  repartidorInfo: RepartidorInfo | null;
  isAuthenticated: boolean;
  token: string | null;
  login: (
    userData: User,
    repartidorData?: RepartidorInfo,
    token?: string,
  ) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      repartidorInfo: null,
      isAuthenticated: false,
      token: null,
      // Si no llega un token nuevo (p. ej. al editar el perfil) se conserva el actual.
      login: (userData, repartidorData, token) =>
        set({
          user: userData,
          // Igual con los datos del repartidor: editar el perfil no debe borrarlos.
          repartidorInfo: repartidorData === undefined ? get().repartidorInfo : repartidorData,
          isAuthenticated: true,
          token: token ?? get().token,
        }),
      logout: () =>
        set({
          user: null,
          repartidorInfo: null,
          isAuthenticated: false,
          token: null,
        }),
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

/** Cabecera Authorization con el JWT guardado (vacia si no hay sesion). */
export const authHeaders = (): Record<string, string> => {
  const token = useAuthStore.getState().token;
  return token ? { Authorization: `Bearer ${token}` } : {};
};
