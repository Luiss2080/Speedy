// En web, zustand/middleware (ESM) usa `import.meta.env` y el bundle de Metro no es un módulo:
// sin unstable_transformImportMeta la app queda en blanco con «Cannot use 'import.meta' outside a module».
// NativeWind: className en los componentes de React Native (Tailwind).
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [["babel-preset-expo", { unstable_transformImportMeta: true, jsxImportSource: "nativewind" }], "nativewind/babel"],
  };
};
