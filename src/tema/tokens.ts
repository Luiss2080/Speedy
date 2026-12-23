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
  /** Fondo de tarjetas, hojas y barras (blanco en claro; en oscuro, ver coloresOscuros). */
  superficie: "#FFFFFF",
  /** Siempre blanco: texto e íconos sobre el degradado de marca. */
  blanco: "#FFFFFF",
  // Estados
  exito: "#10B981",
  aviso: "#F59E0B",
  peligro: "#EF4444",
};

export type Paleta = { [K in keyof typeof colores]: string };

/**
 * Paleta del tema oscuro: los mismos nombres con los valores de .dark:root en global.css.
 * La marca, los estados y `blanco` no cambian.
 */
export const coloresOscuros: Paleta = {
  ...colores,
  carmesiOscuro: "#FB7185",
  carmesiSuave: "#3A1621",
  tinta: "#E5E9F0",
  tintaFuerte: "#F8FAFC",
  gris: "#A3AEC0",
  grisClaro: "#7D8BA0",
  linea: "#2A3648",
  fondo: "#0B1220",
  campo: "#1E293B",
  superficie: "#151E2E",
};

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
 * formatoMonto(12.5) → "Bs 12.50" y formatoMonto(-0.5) → "-Bs 0.50" (CrucePass perdía el signo en este caso).
 */
export function formatoMonto(valor: number, moneda = "Bs"): string {
  const n = Number.isFinite(valor) ? valor : 0;
  const signo = n < 0 && Math.abs(n) >= 0.005 ? "-" : "";
  return `${signo}${moneda} ${Math.abs(n).toFixed(2)}`;
}

/** Duraciones de las animaciones de entrada y pulsación. */
export const animacion = { entrada: 380, escalon: 70, pulsacion: 110, escalaPulsada: 0.97 } as const;

/** Tonos de los avisos y etiquetas de estado, en claro y en oscuro (en oscuro, fondo translúcido y texto claro). */
export type NombreTono = "neutro" | "verde" | "rojo" | "ambar" | "azul";
const TONOS: Record<NombreTono, { claro: { color: string; fondo: string }; oscuro: { color: string; fondo: string } }> = {
  neutro: { claro: { color: colores.tinta, fondo: "#EDF1F4" }, oscuro: { color: coloresOscuros.tinta, fondo: coloresOscuros.campo } },
  verde: { claro: { color: "#047857", fondo: "#D1FAE5" }, oscuro: { color: "#6EE7B7", fondo: "rgba(16, 185, 129, 0.18)" } },
  rojo: { claro: { color: "#B91C1C", fondo: "#FEE2E2" }, oscuro: { color: "#FCA5A5", fondo: "rgba(239, 68, 68, 0.18)" } },
  ambar: { claro: { color: "#B45309", fondo: "#FEF3C7" }, oscuro: { color: "#FCD34D", fondo: "rgba(245, 158, 11, 0.18)" } },
  azul: { claro: { color: "#1D4ED8", fondo: "#DBEAFE" }, oscuro: { color: "#93C5FD", fondo: "rgba(59, 130, 246, 0.2)" } },
};

/** Color de texto e ícono y fondo de un tono, según el tema. */
export const tono = (nombre: NombreTono, oscuro: boolean) => TONOS[nombre][oscuro ? "oscuro" : "claro"];
