// Los datos del script demo:reiniciar deben coincidir con las migraciones y con docs/05_Credenciales.md.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const { CUENTAS, PEDIDOS, CLAVE_DEMO, TABLAS_VACIAR } = require("../scripts/reiniciarDemo");

const raiz = path.join(__dirname, "..", "..");
const migraciones = fs
  .readdirSync(path.join(__dirname, "..", "migrations"))
  .filter((f) => f.endsWith(".sql"))
  .map((f) => fs.readFileSync(path.join(__dirname, "..", "migrations", f), "utf8"))
  .join("\n");
const credenciales = fs.readFileSync(path.join(raiz, "docs", "05_Credenciales.md"), "utf8");

test("cada cuenta del script está documentada y la crean las migraciones", () => {
  assert.equal(new Set(CUENTAS.map((c) => c.email)).size, CUENTAS.length);
  for (const c of CUENTAS) {
    assert.ok(credenciales.includes(`\`${c.email}\``), `${c.email} no está en 05_Credenciales.md`);
    assert.ok(migraciones.includes(`'${c.email}'`), `${c.email} no sale en las migraciones`);
  }
});

test("los doce locales tienen encargado en el script", () => {
  const locales = CUENTAS.filter((c) => c.rol === "restaurante").map((c) => c.local);
  assert.equal(new Set(locales).size, 12);
});

test("la contraseña es la de las migraciones y los pedidos usan platos de su local", () => {
  assert.ok(migraciones.includes(CLAVE_DEMO));
  for (const p of PEDIDOS) {
    assert.match(p.codigo, /^SPD-DEMO\d{4}$/);
    for (const [plato] of p.platos) assert.ok(migraciones.includes(plato), `${plato} no existe en el catálogo`);
    assert.doesNotMatch(p.metodo, /visa|master|amex/i);
  }
});

test("vacía primero las tablas que dependen de pedidos", () => {
  assert.ok(TABLAS_VACIAR.indexOf("resenas") < TABLAS_VACIAR.indexOf("pedidos"));
  assert.ok(TABLAS_VACIAR.indexOf("detalle_pedido") < TABLAS_VACIAR.indexOf("pedidos"));
  assert.ok(TABLAS_VACIAR.indexOf("pedidos") < TABLAS_VACIAR.indexOf("direcciones"));
});
