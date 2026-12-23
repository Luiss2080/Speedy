// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const globals = require('globals');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  // El backend es Node (CommonJS): Buffer, __dirname, process…
  {
    files: ['backend/**/*.js'],
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
  },
]);
