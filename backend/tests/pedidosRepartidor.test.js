const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");

const { signToken } = require("../auth");
const { createPedidosRepartidorRouter, motivoRechazo } = require("../routes/pedidosRepartidor");

// pool falso: responde según el SQL y registra las llamadas.
function fakePool(handlers) {
  const calls = [];
  return {
    calls,
    async query(sql, params) {
      calls.push({ sql, params });
      const key = Object.keys(handlers).find((k) => sql.includes(k));
      return [key ? handlers[key](params) : []];
    },
  };
}

async function start(pool) {
  const app = express();
  app.use(express.json());
  app.use("/api", createPedidosRepartidorRouter(pool));
  const server = await new Promise((r) => {
    const s = app.listen(0, () => r(s));
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (path, body, token) => {
    const res = await fetch(base + path, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(body || {}),
    });
    return { status: res.status, body: await res.json() };
  };
  return { call, close: () => server.close() };
}

const token = signToken({ id: 7 });
const conPedido = (p, libre = true) =>
  fakePool({
    "FROM repartidores WHERE usuario_id": () => [{ id: 3 }],
    "FROM pedidos p LEFT JOIN restaurantes": () => (p ? [p] : []),
    "UPDATE pedidos": () => ({ affectedRows: libre ? 1 : 0 }),
  });

describe("repartidor acepta un pedido", () => {
  test("dos repartidores a la vez: el segundo recibe 409 y no queda ocupado", async () => {
    // El UPDATE condicionado no cambia ninguna fila: otro lo tomó entre la lectura y la escritura.
    const pool = conPedido({ id: 1, estado: "pendiente", repartidor_id: null }, false);
    const s = await start(pool);
    const r = await s.call("/api/pedidos/1/aceptar", {}, token);
    assert.equal(r.status, 409);
    assert.ok(!pool.calls.some((c) => c.sql.includes("UPDATE repartidores")));
    s.close();
  });

  test("sin token: 401", async () => {
    const s = await start(conPedido({ id: 1, estado: "pendiente" }));
    assert.equal((await s.call("/api/pedidos/1/aceptar")).status, 401);
    s.close();
  });

  test("una cuenta que no es de repartidor: 403", async () => {
    const s = await start(fakePool({ "FROM repartidores WHERE usuario_id": () => [] }));
    assert.equal((await s.call("/api/pedidos/1/aceptar", {}, token)).status, 403);
    s.close();
  });

  test("pedido pendiente: se asigna y queda confirmado", async () => {
    const pool = conPedido({ id: 1, estado: "pendiente", conductor_id: null, repartidor_id: null });
    const s = await start(pool);
    const r = await s.call("/api/pedidos/1/aceptar", {}, token);
    assert.equal(r.status, 200);
    assert.equal(r.body.estado, "confirmado");
    const upd = pool.calls.find((c) => c.sql.startsWith("UPDATE pedidos"));
    assert.deepEqual(upd.params, [3, 3, "confirmado", 1, "pendiente", 3]);
    s.close();
  });

  test("pedido que la cocina ya prepara: se asigna y conserva su estado", async () => {
    const pool = conPedido({ id: 1, estado: "preparando", conductor_id: null, repartidor_id: null });
    const s = await start(pool);
    const r = await s.call("/api/pedidos/1/aceptar", {}, token);
    assert.equal(r.status, 200);
    assert.equal(r.body.estado, "preparando");
    s.close();
  });

  test("ya tomado por otro repartidor: 409", async () => {
    const s = await start(conPedido({ id: 1, estado: "confirmado", repartidor_id: 9 }));
    assert.equal((await s.call("/api/pedidos/1/aceptar", {}, token)).status, 409);
    s.close();
  });

  test("pedido entregado: 409; inexistente: 404", async () => {
    let s = await start(conPedido({ id: 1, estado: "entregado" }));
    assert.equal((await s.call("/api/pedidos/1/aceptar", {}, token)).status, 409);
    s.close();
    s = await start(conPedido(null));
    assert.equal((await s.call("/api/pedidos/1/aceptar", {}, token)).status, 404);
    s.close();
  });
});

describe("repartidor avanza el estado", () => {
  test("confirmado → en_camino y en_camino → entregado", async () => {
    let pool = conPedido({ id: 1, estado: "confirmado", repartidor_id: 3 });
    let s = await start(pool);
    assert.equal((await s.call("/api/pedidos/1/estado", { estado: "en_camino" }, token)).status, 200);
    s.close();
    pool = conPedido({ id: 1, estado: "en_camino", repartidor_id: 3 });
    s = await start(pool);
    assert.equal((await s.call("/api/pedidos/1/estado", { estado: "entregado" }, token)).status, 200);
    assert.ok(pool.calls.some((c) => c.sql.includes("fecha_entrega_real = NOW()")));
    assert.ok(pool.calls.some((c) => c.sql.includes("estado = 'disponible'")));
    s.close();
  });

  test("saltar pasos o volver atrás: 409", async () => {
    const s = await start(conPedido({ id: 1, estado: "confirmado", repartidor_id: 3 }));
    assert.equal((await s.call("/api/pedidos/1/estado", { estado: "entregado" }, token)).status, 409);
    assert.equal((await s.call("/api/pedidos/1/estado", { estado: "pendiente" }, token)).status, 409);
    s.close();
  });

  test("local con encargado: solo se recoge cuando la cocina lo marcó listo", async () => {
    for (const estado of ["confirmado", "preparando"]) {
      const pool = conPedido({ id: 1, estado, repartidor_id: 3, con_cocina: 1 });
      const s = await start(pool);
      const r = await s.call("/api/pedidos/1/estado", { estado: "en_camino" }, token);
      assert.equal(r.status, 409, estado);
      assert.match(r.body.message, /listo para recoger/);
      assert.ok(!pool.calls.some((c) => c.sql.startsWith("UPDATE pedidos")), "no debe cambiar el pedido");
      s.close();
    }
    const pool = conPedido({ id: 1, estado: "listo_recojo", repartidor_id: 3, con_cocina: 1 });
    const s = await start(pool);
    const r = await s.call("/api/pedidos/1/estado", { estado: "en_camino" }, token);
    assert.equal(r.status, 200);
    assert.deepEqual(pool.calls.find((c) => c.sql.startsWith("UPDATE pedidos")).params, ["en_camino", 1, "listo_recojo"]);
    s.close();
  });

  test("motivoRechazo: reglas del paso siguiente", () => {
    assert.equal(motivoRechazo({ estado: "preparando", con_cocina: 0 }, "en_camino"), null);
    assert.match(motivoRechazo({ estado: "preparando", con_cocina: 1 }, "en_camino"), /cocina/);
    assert.equal(motivoRechazo({ estado: "listo_recojo", con_cocina: 1 }, "en_camino"), null);
    assert.equal(motivoRechazo({ estado: "en_camino", con_cocina: 1 }, "entregado"), null);
    assert.match(motivoRechazo({ estado: "confirmado", con_cocina: 0 }, "entregado"), /No se puede pasar/);
  });

  test("pedido de otro repartidor: 403", async () => {
    const s = await start(conPedido({ id: 1, estado: "en_camino", repartidor_id: 9 }));
    assert.equal((await s.call("/api/pedidos/1/estado", { estado: "entregado" }, token)).status, 403);
    s.close();
  });
});
