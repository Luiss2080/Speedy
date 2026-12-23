/** Registra un error solo en desarrollo: en la app publicada no se llena la consola del teléfono. */
export function registrarError(contexto: string, error: unknown) {
  if (typeof __DEV__ !== "undefined" && __DEV__) console.warn(`[Speedy] ${contexto}:`, error instanceof Error ? error.message : error);
}
