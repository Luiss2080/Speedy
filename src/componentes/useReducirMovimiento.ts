import { useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";

/** true si el usuario pidió reducir el movimiento en el sistema. */
export function useReducirMovimiento(): boolean {
  const [reducir, setReducir] = useState(false);
  useEffect(() => {
    let vivo = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => vivo && setReducir(v))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReducir);
    return () => {
      vivo = false;
      sub?.remove?.();
    };
  }, []);
  return reducir;
}
