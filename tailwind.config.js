/**
 * Tokens de diseño de Speedy (fórmula CrucePass) para NativeWind.
 * Son los mismos valores de src/tema/tokens.ts: cambiar un color es tocar los dos archivos.
 * @type {import('tailwindcss').Config}
 */
const { hairlineWidth } = require("nativewind/theme");

module.exports = {
  darkMode: "class", // la app no tiene modo oscuro; así NativeWind no sigue el tema del sistema
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Marca: naranja → carmesí
        carmesi: { DEFAULT: "#E11D48", oscuro: "#C21833", suave: "#FFE4E8" },
        naranja: { DEFAULT: "#FF7A18", claro: "#FFB37A" },
        // Texto y superficies
        tinta: { DEFAULT: "#1E293B", fuerte: "#0F172A" },
        gris: { DEFAULT: "#64748B", claro: "#94A3B8" },
        linea: "#DCE3E9",
        fondo: "#F1F4F7",
        campo: "#F3F4F6",
        // Estados
        exito: "#10B981",
        aviso: "#F59E0B",
        peligro: "#EF4444",
      },
      borderRadius: {
        tarjeta: "24px",
        boton: "18px",
        campo: "16px",
        chip: "12px",
        pildora: "999px",
      },
      // Línea fina del sistema (StyleSheet.hairlineWidth) para separadores.
      borderWidth: { hairline: hairlineWidth() },
      height: { hairline: hairlineWidth() },
      width: { hairline: hairlineWidth() },
      boxShadow: {
        // Sombra de hojas y tarjetas de CrucePass: 0 4 16 tinta al 7 %.
        hoja: "0 4px 16px rgba(15, 23, 42, 0.07)",
        flotante: "0 6px 16px rgba(15, 23, 42, 0.25)",
      },
    },
  },
  plugins: [],
};
