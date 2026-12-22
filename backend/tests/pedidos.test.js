const { test, describe } = require("node:test");
const assert = require("node:assert/strict");

const { signToken } = require("../auth");
const { createPedidosRouter } = require("../routes/pedidos");
const { fakePool, start } = require("./ayuda/servidor");

const cliente = signToken({ id: 5 });
const repartidor = signToken({ id: 7 });

const base = (extra = {}) =>
  fakePool({
    "FROM repartidores WHERE usuario_id": (p) => (p[0] === 7 ? [{ id: 3 }] : []),
    "FROM restaurantes WHERE id": () => [{ id: 2, nombre: "Parrilla Brava", costo_envio_base: "6.00", estado: "abierto" }],
    "FROM productos WHERE id IN": () => [{ id: 10, nombre: "Hamburguesa Doble Brava", restaurante_id: 2, disponible: 1, precio: "25.00" }],
    "FROM direcciones WHERE id": (p) => (p[1] === 5 ? [{ id: 4 }] : []),
    "INSERT INTO pedidos": () => ({ insertId: 77 }),
    ...extra,
  });

const pedido = { restaurante_id: 2, direccion_entrega_id: 4, items: [{ producto_id: 10, cantidad: 2, precio: 25 }], descuento: 5, metodo_pago: "Efectivo" };

describe("crear pedido", () => {
  test("sin token: 401", async () => {
    const s = await start(createPedidosRouter(base()));
    assert.equal((await s.call("POST", "/api/pedidos", pedido)).status, 401);
    s.close();
  });

  test("calcula subtotal, envío, descuento y total en el servidor y usa el usuario del token", async () => {
    const pool = base();
    const s = await start(createPedidosRouter(pool));
    const r = await s.call("POST", "/api/pedidos", { ...pedido, usuario_id: 1, total: 1 }, cliente);
    assert.equal(r.status, 201);
    assert.deepEqual([r.body.id, r.body.subtotal, r.body.costo_envio, r.body.descuento, r.body.total], [77, 50, 6, 5, 51]);
    const ins = pool.calls.find((c) => c.sql.includes("INSERT INTO pedidos"));
    assert.equal(ins.params[1], 5);
    const det = pool.calls.find((c) => c.sql.includes("INSERT INTO detalle_pedido"));
    assert.equal(det.params[4], "Hamburguesa Doble Brava");
    s.close();
  });

  test("retiro: sin envío ni dirección", async () => {
    const s = await start(createPedidosRouter(base()));
    const r = await s.call("POST", "/api/pedidos", { ...pedido, tipo_servicio: "retiro", direccion_entrega_id: undefined, descuento: 0 }, cliente);
    assert.equal(r.status, 201);
    assert.equal(r.body.total, 50);
    s.close();
  });

  test("rechaza carrito vacío, plato de otro restaurante y dirección ajena", async () => {
    let s = await start(createPedidosRouter(base()));
    assert.equal((await s.call("POST", "/api/pedidos", { ...pedido, items: [] }, cliente)).status, 400);
    assert.equal((await s.call("POST", "/api/pedidos", pedido, signToken({ id: 6 }))).status, 400);
    s.close();
    s = await start(createPedidosRouter(base({ "FROM productos WHERE id IN": () => [{ id: 10, nombre: "X", restaurante_id: 9 }] })));
    assert.equal((await s.call("POST", "/api/pedidos", pedido, cliente)).status, 400);
    s.close();
  });
});

describe("precio del carrito", () => {
  test("un precio menor que el de la base: 409 (los extras sí pueden subirlo)", async () => {
    const s = await start(createPedidosRouter(base()));
    const barato = { ...pedido, items: [{ producto_id: 10, cantidad: 1, precio: 1 }] };
    assert.equal((await s.call("POST", "/api/pedidos", barato, cliente)).status, 409);
    const conExtras = { ...pedido, items: [{ producto_id: 10, cantidad: 1, precio: 31 }] };
    assert.equal((await s.call("POST", "/api/pedidos", conExtras, cliente)).status, 201);
    s.close();
  });
});

describe("listar y ver pedidos", () => {
  test("el cliente ve los suyos y el filtro de estado se aplica", async () => {
    const pool = base();
    const s = await start(createPedidosRouter(pool));
    assert.equal((await s.call("GET", "/api/pedidos?estado=entregado&usuario_id=1", null, cliente)).status, 200);
    const q = pool.calls.at(-1);
    assert.match(q.sql, /p\.usuario_id = \? AND p\.estado = \?/);
    assert.deepEqual(q.params, [5, "entregado"]);
    assert.equal((await s.call("GET", "/api/pedidos?estado=inventado", null, cliente)).status, 400);
    s.close();
  });

  test("el repartidor ve los suyos o los disponibles", async () => {
    const pool = base();
    const s = await start(createPedidosRouter(pool));
    await s.call("GET", "/api/pedidos?estado=entregado", null, repartidor);
    assert.deepEqual(pool.calls.at(-1).params, [3, "entregado"]);
    await s.call("GET", "/api/pedidos?disponibles=1", null, repartidor);
    assert.match(pool.calls.at(-1).sql, /repartidor_id IS NULL/);
    s.close();
  });

  test("detalle: el dueño sí, otro cliente no, un repartidor solo si está libre o es suyo", async () => {
    const det = (p) => base({ "WHERE p.id = ?": () => [p] });
    let s = await start(createPedidosRouter(det({ id: 1, usuario_id: 5, estado: "en_camino", repartidor_id: 3 })));
    assert.equal((await s.call("GET", "/api/pedidos/1", null, cliente)).status, 200);
    assert.equal((await s.call("GET", "/api/pedidos/1", null, signToken({ id: 6 }))).status, 403);
    assert.equal((await s.call("GET", "/api/pedidos/1", null, repartidor)).status, 200);
    s.close();
    s = await start(createPedidosRouter(det({ id: 1, usuario_id: 5, estado: "en_camino", repartidor_id: 9 })));
    assert.equal((await s.call("GET", "/api/pedidos/1", null, repartidor)).status, 403);
    s.close();
    s = await start(createPedidosRouter(det({ id: 1, usuario_id: 5, estado: "pendiente", repartidor_id: null })));
    assert.equal((await s.call("GET", "/api/pedidos/1", null, repartidor)).status, 200);
    s.close();
  });
});
