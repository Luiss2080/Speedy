import { useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";

import { usePreferencias } from "../stores/usePreferencias";

/** true si el usuario pidió reducir el movimiento en el sistema o en Preferencias de la app. */
export function useReducirMovimiento(): boolean {
  const [sistema, setSistema] = useState(false);
  const app = usePreferencias((s) => s.reducir_animaciones);
  useEffect(() => {
    let vivo = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => vivo && setSistema(v))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setSistema);
    return () => {
      vivo = false;
      sub?.remove?.();
    };
  }, []);
  return sistema || app;
}
