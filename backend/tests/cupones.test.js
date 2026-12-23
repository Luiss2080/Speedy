const { test } = require("node:test");
const assert = require("node:assert/strict");

const { createCuponesRouter } = require("../routes/cupones");
const { fakePool, start } = require("./ayuda/servidor");

const fila = { codigo: "CAFE10", descripcion: "10%", tipo_descuento: "porcentaje", valor: "10.00", pedido_minimo: "30.00", fecha_expiracion: null };

test("lista solo los cupones vigentes con la forma de la app", async () => {
  const pool = fakePool({ "FROM cupones": () => [fila] });
  const s = await start(createCuponesRouter(pool));
  const r = await s.call("GET", "/api/cupones");
  assert.deepEqual(r.body, [{ codigo: "CAFE10", descripcion: "10%", tipo: "porcentaje", descuento: 10, pedido_minimo: 30, fecha_expiracion: null }]);
  assert.match(pool.calls[0].sql, /activo = TRUE/);
  s.close();
});

test("validar: código en mayúsculas, inexistente 404 y pedido mínimo 409", async () => {
  let pool = fakePool({ "FROM cupones": () => [fila] });
  let s = await start(createCuponesRouter(pool));
  assert.equal((await s.call("POST", "/api/cupones/validar", { codigo: "x" })).status, 400);
  const ok = await s.call("POST", "/api/cupones/validar", { codigo: " cafe10 ", subtotal: 40 });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.tipo, "porcentaje");
  assert.deepEqual(pool.calls.at(-1).params, ["CAFE10"]);
  assert.equal((await s.call("POST", "/api/cupones/validar", { codigo: "CAFE10", subtotal: 20 })).status, 409);
  s.close();
  pool = fakePool();
  s = await start(createCuponesRouter(pool));
  assert.equal((await s.call("POST", "/api/cupones/validar", { codigo: "NADA" })).status, 404);
  s.close();
});
