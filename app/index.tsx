import { Redirect } from "expo-router";
import { useEffect, useState } from "react";

import { usePreferencias } from "../src/stores/usePreferencias";
import LoginVista from "../src/vistas/LoginVista";

/** La primera vez se muestra la bienvenida; después, el login. */
export default function Index() {
  const visto = usePreferencias((s) => s.onboardingVisto);
  const [listo, setListo] = useState(usePreferencias.persist.hasHydrated());
  useEffect(() => {
    const quitar = usePreferencias.persist.onFinishHydration(() => setListo(true));
    setListo(usePreferencias.persist.hasHydrated());
    return quitar;
  }, []);
  if (!listo) return null;
  if (!visto) return <Redirect href={"/onboarding" as any} />;
  return <LoginVista />;
}
