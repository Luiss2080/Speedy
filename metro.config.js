const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// NativeWind compila global.css (Tailwind) para web y teléfono.
// inlineRem: false deja el rem vivo en el teléfono: la opción «Tamaño del texto» lo cambia en caliente.
module.exports = withNativeWind(config, { input: "./global.css", inlineRem: false });
