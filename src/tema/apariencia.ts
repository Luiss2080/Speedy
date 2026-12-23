import { colorScheme, rem } from "nativewind";
import { useEffect } from "react";
import { Appearance, Platform } from "react-native";

import { usePreferencias } from "../stores/usePreferencias";
import { remPara, temaEfectivo } from "../utils/apariencia";

/**
 * Aplica el tema y el tamaño de texto de Preferencias a toda la app. Se usa una sola vez en
 * app/_layout.tsx. No vuelve a montar la navegación: NativeWind repinta los estilos en el lugar.
 */
export function useAplicarApariencia() {
  const tema = usePreferencias((s) => s.tema);
  const tamano = usePreferencias((s) => s.tamanoTexto);

  useEffect(() => {
    const aplicar = () => {
      // En web «system» de NativeWind solo quita la clase .dark: se resuelve aquí con el tema del navegador.
      if (Platform.OS === "web") colorScheme.set(temaEfectivo(tema, Appearance.getColorScheme()));
      else colorScheme.set(tema === "claro" ? "light" : tema === "oscuro" ? "dark" : "system");
    };
    aplicar();
    if (tema !== "sistema" || Platform.OS !== "web") return;
    const sub = Appearance.addChangeListener(aplicar);
    return () => sub.remove();
  }, [tema]);

  useEffect(() => {
    rem.set(remPara(tamano));
  }, [tamano]);
}
