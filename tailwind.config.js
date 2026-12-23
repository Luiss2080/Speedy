/**
 * Tokens de diseño de Speedy (fórmula CrucePass) para NativeWind.
 * Los colores que cambian con el tema oscuro son variables CSS definidas en global.css
 * (claro en :root, oscuro en .dark:root); src/tema/tokens.ts tiene los mismos valores para
 * los íconos (useColores). Cambiar un color es tocar los dos archivos.
 * @type {import('tailwindcss').Config}
 */
const { hairlineWidth } = require("nativewind/theme");

// En web (NATIVEWIND_OS "web" o sin definir) hairlineWidth() no da CSS válido: allí la línea fina es 1px, como en react-native-web.
const os = process.env.NATIVEWIND_OS;
const linea = os && os !== "web" ? hairlineWidth() : "1px";

/** Color que sale de una variable de global.css («R G B»), con soporte de opacidad (bg-tinta/10). */
const variable = (nombre) => `rgb(var(--${nombre}) / <alpha-value>)`;

// Tamaños de texto en rem: «text-15» mide 15 px con el texto normal y crece con la opción
// «Tamaño del texto» de Preferencias (src/tema/textoEscalado.ts cambia el rem).
const TAMANOS = [10.5, 11, 11.5, 12, 12.5, 13, 13.5, 14, 14.5, 15, 15.5, 16, 16.5, 17, 18, 19, 20, 21, 22, 26, 32];
const INTERLINEAS = [18, 19, 20, 21, 22, 23];
const enRem = (lista) => Object.fromEntries(lista.map((px) => [String(px), `${px / 16}rem`]));

module.exports = {
  // Tema oscuro por clase: Preferencias elige Claro, Oscuro o Sistema (src/tema/tema.ts).
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Marca: naranja → carmesí
        // «fijo» no cambia con el tema: texto sobre las píldoras blancas del degradado.
        carmesi: { DEFAULT: "#E11D48", oscuro: variable("carmesi-oscuro"), suave: variable("carmesi-suave"), fijo: "#C21833" },
        naranja: { DEFAULT: "#FF7A18", claro: "#FFB37A" },
        // Texto y superficies (cambian en el tema oscuro)
        tinta: { DEFAULT: variable("tinta"), fuerte: variable("tinta-fuerte") },
        gris: { DEFAULT: variable("gris"), claro: variable("gris-claro") },
        linea: variable("linea"),
        fondo: variable("fondo"),
        campo: variable("campo"),
        superficie: variable("superficie"),
        // Estados
        exito: "#10B981",
        aviso: "#F59E0B",
        peligro: "#EF4444",
      },
      fontSize: enRem(TAMANOS),
      lineHeight: enRem(INTERLINEAS),
      borderRadius: {
        tarjeta: "24px",
        boton: "18px",
        campo: "16px",
        chip: "12px",
        pildora: "999px",
      },
      // Línea fina del sistema (StyleSheet.hairlineWidth) para separadores.
      borderWidth: { hairline: linea },
      height: { hairline: linea },
      width: { hairline: linea },
      boxShadow: {
        // Sombra de hojas y tarjetas de CrucePass: 0 4 16 tinta al 7 %.
        hoja: "0 4px 16px rgba(15, 23, 42, 0.07)",
        flotante: "0 6px 16px rgba(15, 23, 42, 0.25)",
      },
    },
  },
  plugins: [],
};
