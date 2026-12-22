/**
 * Tema central de Speedy, con la misma estructura que el tema de CrucePass
 * (colores, degradados, radios, sombra y formato de dinero).
 * La paleta coincide con docs/IMAGENES-CODEX.md y con docs/assets/logo.svg.
 */

export const colores = {
  // Marca
  carmesi: "#E11D48",
  carmesiOscuro: "#C21833",
  naranja: "#FF7A18",
  naranjaClaro: "#FFB37A",
  carmesiSuave: "#FFE4E8",
  // Texto y superficies
  tinta: "#1E293B",
  tintaFuerte: "#0F172A",
  gris: "#64748B",
  grisClaro: "#94A3B8",
  linea: "#DCE3E9",
  fondo: "#F1F4F7",
  campo: "#F3F4F6",
  blanco: "#FFFFFF",
  // Estados
  exito: "#10B981",
  aviso: "#F59E0B",
  peligro: "#EF4444",
} as const;

/** Degradado de marca (logo, botones principales y cabeceras), en diagonal. */
export const degradadoMarca = [colores.naranja, colores.carmesi, colores.carmesiOscuro] as const;
/** Degradado oscuro para el pie del login y la barra del repartidor. */
export const degradadoOscuro = [colores.tinta, colores.tintaFuerte] as const;

export const radios = { tarjeta: 24, boton: 18, campo: 16, chip: 12, pildora: 999 } as const;

export const espacios = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32 } as const;

/** Sombra suave de las tarjetas (en CrucePass: 0 4 16 con tinta al 7%). */
export const sombra = {
  shadowColor: colores.tintaFuerte,
  shadowOpacity: 0.07,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
} as const;

/**
 * Formatea un monto con dos decimales y el signo delante de la moneda.
 * formatoMonto(-0.5) → "-$0.50" (CrucePass perdía el signo en este caso).
 */
export function formatoMonto(valor: number, moneda = "$"): string {
  const n = Number.isFinite(valor) ? valor : 0;
  const signo = n < 0 && Math.abs(n) >= 0.005 ? "-" : "";
  return `${signo}${moneda}${Math.abs(n).toFixed(2)}`;
}
