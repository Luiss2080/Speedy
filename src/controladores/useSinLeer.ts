import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import { API_URL } from "../servicios/BaseDeDatos";
import { authHeaders, useAuthStore } from "../stores/useAuthStore";
import { usePreferencias } from "../stores/usePreferencias";
import { contarSinLeer } from "../utils/notificaciones";

/** Notificaciones sin leer para la insignia de la campana; se vuelve a contar cada vez que la pantalla toma el foco. */
export function useSinLeer(): number {
  const user = useAuthStore((s) => s.user);
  const verPromos = usePreferencias((s) => s.notif_promos);
  const [n, setN] = useState(0);
  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      let vivo = true;
      fetch(`${API_URL}/notificaciones`, { headers: authHeaders() })
        .then((r) => (r.ok ? r.json() : []))
        .then((l) => vivo && setN(Array.isArray(l) ? contarSinLeer(l, verPromos) : 0))
        .catch(() => {});
      return () => {
        vivo = false;
      };
    }, [user, verPromos]),
  );
  return n;
}
