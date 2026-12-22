const { test } = require("node:test");
const assert = require("node:assert/strict");

const { signToken } = require("../auth");
const { createResenasRouter } = require("../routes/resenas");
const { fakePool, start } = require("./ayuda/servidor");

const yo = signToken({ id: 5 });
const conPedido = (p, yaCalificado = false) =>
  fakePool({
    "FROM pedidos WHERE id": () => (p ? [p] : []),
    "SELECT id FROM resenas": () => (yaCalificado ? [{ id: 1 }] : []),
  });
const entregado = { id: 9, usuario_id: 5, restaurante_id: 2, repartidor_id: 3, estado: "entregado" };

test("calificar: guarda la reseña y actualiza los promedios", async () => {
  const pool = conPedido(entregado);
  const s = await start(createResenasRouter(pool));
  const r = await s.call("POST", "/api/pedidos/9/resena", { estrellas: 5, comentario: "  Llegó caliente ", estrellas_repartidor: 4 }, yo);
  assert.equal(r.status, 201);
  const ins = pool.calls.find((c) => c.sql.includes("INSERT INTO resenas"));
  assert.deepEqual(ins.params, [9, 5, 2, 3, 5, "Llegó caliente", 4]);
  assert.ok(pool.calls.some((c) => c.sql.startsWith("UPDATE restaurantes SET calificacion")));
  assert.ok(pool.calls.some((c) => c.sql.startsWith("UPDATE repartidores SET calificacion_promedio")));
  s.close();
});

test("calificar: sin token 401, estrellas fuera de 1-5 400", async () => {
  const s = await start(createResenasRouter(conPedido(entregado)));
  assert.equal((await s.call("POST", "/api/pedidos/9/resena", { estrellas: 5 })).status, 401);
  for (const estrellas of [0, 6, 3.5, "x"]) {
    assert.equal((await s.call("POST", "/api/pedidos/9/resena", { estrellas }, yo)).status, 400, String(estrellas));
  }
  s.close();
});

test("calificar: pedido ajeno 403, no entregado 409, repetido 409, inexistente 404", async () => {
  let s = await start(createResenasRouter(conPedido({ ...entregado, usuario_id: 6 })));
  assert.equal((await s.call("POST", "/api/pedidos/9/resena", { estrellas: 4 }, yo)).status, 403);
  s.close();
  s = await start(createResenasRouter(conPedido({ ...entregado, estado: "en_camino" })));
  assert.equal((await s.call("POST", "/api/pedidos/9/resena", { estrellas: 4 }, yo)).status, 409);
  s.close();
  s = await start(createResenasRouter(conPedido(entregado, true)));
  assert.equal((await s.call("POST", "/api/pedidos/9/resena", { estrellas: 4 }, yo)).status, 409);
  s.close();
  s = await start(createResenasRouter(conPedido(null)));
  assert.equal((await s.call("POST", "/api/pedidos/9/resena", { estrellas: 4 }, yo)).status, 404);
  s.close();
});
