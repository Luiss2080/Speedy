const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");

const { signToken } = require("../auth");
const { createPanelRestauranteRouter } = require("../routes/panelRestaurante");

// pool falso: responde según el SQL y registra las llamadas.
function fakePool(handlers) {
  const calls = [];
  return {
    calls,
    async query(sql, params) {
      calls.push({ sql, params });
      const key = Object.keys(handlers).find((k) => sql.includes(k));
      return [key ? handlers[key](params) : { affectedRows: 1 }];
    },
  };
}

async function start(pool) {
  const app = express();
  app.use(express.json());
  app.use("/api", createPanelRestauranteRouter(pool));
  const server = await new Promise((r) => {
    const s = app.listen(0, () => r(s));
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, path, body, token) => {
    const res = await fetch(base + path, {
      method,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: method === "GET" ? undefined : JSON.stringify(body || {}),
    });
    return { status: res.status, body: await res.json() };
  };
  return { call, close: () => server.close() };
}

const token = signToken({ id: 5 });
const MI_LOCAL = { id: 2, nombre: "Horno Napolitano", estado: "abierto" };
const conPedido = (p) =>
  fakePool({
    "FROM restaurantes WHERE propietario_id": () => [MI_LOCAL],
    "FROM pedidos WHERE id": () => (p ? [p] : []),
  });

describe("panel del restaurante", () => {
  test("sin token: 401; cuenta sin local: 403", async () => {
    let s = await start(conPedido(null));
    assert.equal((await s.call("GET", "/api/restaurante/pedidos")).status, 401);
    s.close();
    s = await start(fakePool({ "FROM restaurantes WHERE propietario_id": () => [] }));
    assert.equal((await s.call("GET", "/api/restaurante/pedidos", null, token)).status, 403);
    s.close();
  });

  test("lista los pedidos de su local con sus platos", async () => {
    const pool = fakePool({
      "FROM restaurantes WHERE propietario_id": () => [MI_LOCAL],
      "FROM pedidos p": () => [{ id: 10, estado: "pendiente" }],
      "FROM detalle_pedido": () => [{ pedido_id: 10, cantidad: 2, nombre: "Pizza" }],
    });
    const s = await start(pool);
    const r = await s.call("GET", "/api/restaurante/pedidos", null, token);
    assert.equal(r.status, 200);
    assert.equal(r.body[0].items[0].nombre, "Pizza");
    assert.deepEqual(pool.calls.find((c) => c.sql.includes("FROM pedidos p")).params, [2]);
    s.close();
  });

  test("estadísticas: ventas por día y platos más pedidos de su propio local", async () => {
    const pool = fakePool({
      "FROM restaurantes WHERE propietario_id": () => [MI_LOCAL],
      "DATE_FORMAT": () => [{ dia: "2026-12-23", pedidos: 2, monto: "77.00" }],
      "FROM detalle_pedido": () => [{ nombre: "Pizza Margarita", cantidad: "3", monto: "120.00" }],
    });
    const s = await start(pool);
    const r = await s.call("GET", "/api/restaurante/estadisticas", null, token);
    assert.equal(r.status, 200);
    assert.deepEqual(r.body.dias, [{ dia: "2026-12-23", pedidos: 2, monto: 77 }]);
    assert.deepEqual(r.body.platos, [{ nombre: "Pizza Margarita", cantidad: 3, monto: 120 }]);
    assert.ok(pool.calls.filter((c) => c.sql.includes("restaurante_id = ?")).every((c) => c.params[0] === 2));
    s.close();
  });

  test("pendiente → preparando → listo_recojo", async () => {
    let pool = conPedido({ id: 10, estado: "pendiente", restaurante_id: 2, tipo_servicio: "delivery" });
    let s = await start(pool);
    let r = await s.call("PUT", "/api/restaurante/pedidos/10/estado", { estado: "preparando" }, token);
    assert.equal(r.status, 200);
    assert.deepEqual(pool.calls.find((c) => c.sql.startsWith("UPDATE pedidos SET estado")).params, ["preparando", 10, "pendiente"]);
    // Después del cambio se busca al cliente para avisarle (notificar.js).
    assert.match(pool.calls.at(-1).sql, /preferencias_usuario/);
    s.close();
    pool = conPedido({ id: 10, estado: "preparando", restaurante_id: 2, tipo_servicio: "delivery" });
    s = await start(pool);
    r = await s.call("PUT", "/api/restaurante/pedidos/10/estado", { estado: "listo_recojo" }, token);
    assert.equal(r.status, 200);
    s.close();
  });

  test("saltar pasos: 409; pedido de otro local: 403; inexistente: 404", async () => {
    let s = await start(conPedido({ id: 10, estado: "pendiente", restaurante_id: 2 }));
    assert.equal((await s.call("PUT", "/api/restaurante/pedidos/10/estado", { estado: "en_camino" }, token)).status, 409);
    s.close();
    s = await start(conPedido({ id: 10, estado: "pendiente", restaurante_id: 9 }));
    assert.equal((await s.call("PUT", "/api/restaurante/pedidos/10/estado", { estado: "preparando" }, token)).status, 403);
    s.close();
    s = await start(conPedido(null));
    assert.equal((await s.call("PUT", "/api/restaurante/pedidos/10/estado", { estado: "preparando" }, token)).status, 404);
    s.close();
  });

  test("rechazar un pedido que ya tenía repartidor lo deja libre; si cambió mientras tanto: 409", async () => {
    const pool = conPedido({ id: 10, estado: "confirmado", restaurante_id: 2, tipo_servicio: "delivery", repartidor_id: 3 });
    let s = await start(pool);
    assert.equal((await s.call("PUT", "/api/restaurante/pedidos/10/estado", { estado: "cancelado" }, token)).status, 200);
    const libre = pool.calls.find((c) => c.sql.includes("UPDATE repartidores"));
    assert.deepEqual(libre.params, [3]);
    s.close();
    s = await start(
      fakePool({
        "FROM restaurantes WHERE propietario_id": () => [MI_LOCAL],
        "FROM pedidos WHERE id": () => [{ id: 10, estado: "pendiente", restaurante_id: 2 }],
        "UPDATE pedidos": () => ({ affectedRows: 0 }),
      }),
    );
    assert.equal((await s.call("PUT", "/api/restaurante/pedidos/10/estado", { estado: "preparando" }, token)).status, 409);
    s.close();
  });

  test("entregar en el local solo pedidos de retiro", async () => {
    let s = await start(conPedido({ id: 10, estado: "listo_recojo", restaurante_id: 2, tipo_servicio: "delivery" }));
    assert.equal((await s.call("PUT", "/api/restaurante/pedidos/10/estado", { estado: "entregado" }, token)).status, 409);
    s.close();
    s = await start(conPedido({ id: 10, estado: "listo_recojo", restaurante_id: 2, tipo_servicio: "retiro" }));
    assert.equal((await s.call("PUT", "/api/restaurante/pedidos/10/estado", { estado: "entregado" }, token)).status, 200);
    s.close();
  });

  test("abrir/cerrar el local y marcar un plato agotado", async () => {
    const pool = conPedido(null);
    const s = await start(pool);
    assert.equal((await s.call("PUT", "/api/restaurante/estado", { estado: "cerrado" }, token)).status, 200);
    assert.equal((await s.call("PUT", "/api/restaurante/estado", { estado: "quemado" }, token)).status, 400);
    const r = await s.call("PUT", "/api/restaurante/productos/19", { disponible: false }, token);
    assert.equal(r.status, 200);
    assert.deepEqual(pool.calls.at(-1).params, [false, "19", 2]);
    assert.equal((await s.call("PUT", "/api/restaurante/productos/19", { disponible: "no" }, token)).status, 400);
    s.close();
  });
});

describe("encargados de los locales (migraciones 016 y 022)", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const leer = (f) => fs.readFileSync(path.join(__dirname, "..", "migrations", f), "utf8");
  const locales = [...leer("018_direcciones_restaurantes.sql").matchAll(/SELECT '([^']+)'(?: AS nombre)?, '[^']+'/g)].map((m) => m[1]);
  const sql022 = leer("022_encargados_restaurantes.sql");
  const conEncargado = new Set([
    "Horno Napolitano", // 016
    ...[...sql022.matchAll(/SELECT '([^']+)'(?:\s+AS local)?,\s+'[a-z]+@gmail\.com'(?: AS email)?\s*$/gm)].map((m) => m[1]),
  ]);

  test("cada local de la demostración tiene una cuenta de encargado", () => {
    assert.equal(locales.length, 12);
    for (const l of locales) assert.ok(conEncargado.has(l), `${l} no tiene encargado`);
  });

  test("las cuentas nuevas son de rol restaurante, con correos distintos y la contraseña de la demo", () => {
    const correos = [...sql022.matchAll(/'([a-z]+@gmail\.com)'/g)].map((m) => m[1]);
    assert.equal(new Set(correos).size, 11);
    assert.match(sql022, /'restaurante'/);
    assert.match(sql022, /\$2b\$10\$\/Amz7tf81WEqf45f6NWYG\.ywmYgclaeBMIGV\.Sc25QjNQNUyGJFBK/);
    assert.match(sql022, /WHERE r\.propietario_id IS NULL/);
  });
});
