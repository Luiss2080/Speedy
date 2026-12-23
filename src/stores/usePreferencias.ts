import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { API_URL } from "../servicios/BaseDeDatos";
import type { ModoTema, TamanoTexto } from "../utils/apariencia";
import { authHeaders } from "./useAuthStore";

/** Preferencias que se guardan en la cuenta (tabla preferencias_usuario). */
export type ClavePreferencia = "notif_pedidos" | "notif_promos" | "vibracion" | "reducir_animaciones";
export type Preferencias = Record<ClavePreferencia, boolean>;

export const PREFERENCIAS_DEFECTO: Preferencias = { notif_pedidos: true, notif_promos: true, vibracion: true, reducir_animaciones: false };

type Estado = Preferencias & {
  /** El onboarding se muestra una sola vez por dispositivo. */
  onboardingVisto: boolean;
  /** Tema y tamaño del texto: se guardan en este dispositivo (cada teléfono puede tener los suyos). */
  tema: ModoTema;
  tamanoTexto: TamanoTexto;
  setTema: (t: ModoTema) => void;
  setTamanoTexto: (t: TamanoTexto) => void;
  marcarOnboarding: () => void;
  /** Trae las preferencias de la cuenta conectada. */
  cargar: () => Promise<boolean>;
  /** Cambia una preferencia en la cuenta; si el servidor falla, vuelve al valor anterior y devuelve false. */
  cambiar: (clave: ClavePreferencia, valor: boolean) => Promise<boolean>;
};

export const usePreferencias = create<Estado>()(
  persist(
    (set, get) => ({
      ...PREFERENCIAS_DEFECTO,
      onboardingVisto: false,
      marcarOnboarding: () => set({ onboardingVisto: true }),
      tema: "sistema",
      tamanoTexto: "normal",
      setTema: (tema) => set({ tema }),
      setTamanoTexto: (tamanoTexto) => set({ tamanoTexto }),
      cargar: async () => {
        try {
          const res = await fetch(`${API_URL}/preferencias`, { headers: authHeaders() });
          if (!res.ok) return false;
          const p = await res.json();
          const limpio: Partial<Preferencias> = {};
          for (const k of Object.keys(PREFERENCIAS_DEFECTO) as ClavePreferencia[]) if (typeof p?.[k] === "boolean") limpio[k] = p[k];
          set(limpio);
          return true;
        } catch {
          return false;
        }
      },
      cambiar: async (clave, valor) => {
        const antes = get()[clave];
        set({ [clave]: valor } as Partial<Preferencias>);
        try {
          const res = await fetch(`${API_URL}/preferencias`, {
            method: "PUT",
            headers: { "Content-Type": "application/json", ...authHeaders() },
            body: JSON.stringify({ [clave]: valor }),
          });
          if (!res.ok) throw new Error(String(res.status));
          return true;
        } catch {
          set({ [clave]: antes } as Partial<Preferencias>);
          return false;
        }
      },
    }),
    { name: "speedy-preferencias", storage: createJSONStorage(() => AsyncStorage) },
  ),
);
