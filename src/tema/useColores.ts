import { useColorScheme } from "nativewind";

import { colores, coloresOscuros, type Paleta } from "./tokens";

/**
 * Paleta del tema que se ve ahora (claro u oscuro), para los colores que no van en className:
 * íconos, gráficos, placeholders y estilos calculados. Se vuelve a pintar al cambiar el tema.
 */
export function useColores(): Paleta {
  const { colorScheme } = useColorScheme();
  return colorScheme === "dark" ? coloresOscuros : colores;
}

/** true si se ve el tema oscuro. */
export function useEsOscuro(): boolean {
  return useColorScheme().colorScheme === "dark";
}
