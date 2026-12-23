const { test } = require("node:test");
const assert = require("node:assert/strict");

const { avisarCambioPedido } = require("../notificar");
const { fakePool } = require("./ayuda/servidor");

test("avisa al cliente con el código del pedido", async () => {
  const pool = fakePool({ "FROM pedidos p": () => [{ usuario_id: 1, codigo_seguimiento: "SPD-1", quiere: 1 }] });
  assert.equal(await avisarCambioPedido(pool, 7, "en_camino"), true);
  const q = pool.calls.at(-1);
  assert.match(q.sql, /INSERT INTO notificaciones/);
  assert.deepEqual(q.params, [1, "Tu pedido va en camino", "El repartidor salió con tu pedido #SPD-1."]);
});

test("no avisa si el cliente apagó los avisos de pedidos", async () => {
  const pool = fakePool({ "FROM pedidos p": () => [{ usuario_id: 1, codigo_seguimiento: "SPD-1", quiere: 0 }] });
  assert.equal(await avisarCambioPedido(pool, 7, "entregado"), false);
  assert.equal(pool.calls.length, 1);
});

test("estados sin aviso, pedido inexistente o error de la base: no lanza", async () => {
  assert.equal(await avisarCambioPedido(fakePool(), 7, "pendiente"), false);
  assert.equal(await avisarCambioPedido(fakePool(), 7, "entregado"), false);
  const roto = { query: async () => { throw new Error("caída"); } };
  assert.equal(await avisarCambioPedido(roto, 7, "entregado"), false);
});
