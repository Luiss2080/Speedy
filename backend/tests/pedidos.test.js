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

  test("calcula subtotal, envío y total en el servidor e ignora el descuento y el total de la app", async () => {
    const pool = base();
    const s = await start(createPedidosRouter(pool));
    const r = await s.call("POST", "/api/pedidos", { ...pedido, usuario_id: 1, total: 1, descuento: 49 }, cliente);
    assert.equal(r.status, 201);
    assert.deepEqual([r.body.id, r.body.subtotal, r.body.costo_envio, r.body.descuento, r.body.total], [77, 50, 6, 0, 56]);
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
  const conOpciones = () =>
    base({
      "FROM opciones_producto o JOIN grupos_opciones": () => [
        { id: 1, nombre: "Queso Extra", precio_extra: "1.50", grupo_id: 1, producto_id: 10, tipo_seleccion: "checkbox" },
        { id: 2, nombre: "Tocino", precio_extra: "2.00", grupo_id: 1, producto_id: 10, tipo_seleccion: "checkbox" },
        { id: 4, nombre: "Gaseosa", precio_extra: "0.00", grupo_id: 2, producto_id: 10, tipo_seleccion: "radio" },
        { id: 5, nombre: "Agua", precio_extra: "0.00", grupo_id: 2, producto_id: 10, tipo_seleccion: "radio" },
        { id: 9, nombre: "Salsa de otro plato", precio_extra: "3.00", grupo_id: 7, producto_id: 99, tipo_seleccion: "checkbox" },
      ],
    });

  test("un precio distinto del que calcula el servidor: 409", async () => {
    const s = await start(createPedidosRouter(base()));
    const barato = { ...pedido, items: [{ producto_id: 10, cantidad: 1, precio: 1 }] };
    assert.equal((await s.call("POST", "/api/pedidos", barato, cliente)).status, 409);
    // Sin extras no se puede cobrar más que el plato: antes se aceptaba cualquier precio mayor.
    const inflado = { ...pedido, items: [{ producto_id: 10, cantidad: 1, precio: 31 }] };
    assert.equal((await s.call("POST", "/api/pedidos", inflado, cliente)).status, 409);
    s.close();
  });

  test("los extras los suma el servidor y se guardan para la cocina", async () => {
    const pool = conOpciones();
    const s = await start(createPedidosRouter(pool));
    const r = await s.call(
      "POST",
      "/api/pedidos",
      { ...pedido, items: [{ producto_id: 10, cantidad: 2, precio: 28.5, extras: ["1", 2, 4], instrucciones: " sin cebolla " }] },
      cliente,
    );
    assert.equal(r.status, 201);
    assert.equal(r.body.subtotal, 57);
    const det = pool.calls.find((c) => c.sql.includes("INSERT INTO detalle_pedido"));
    assert.equal(det.params[3], 28.5);
    assert.deepEqual(JSON.parse(det.params[5]).map((e) => e.nombre), ["Queso Extra", "Tocino", "Gaseosa"]);
    assert.equal(det.params[6], "sin cebolla");
    s.close();
  });

  test("rechaza extras de otro plato y dos opciones de un grupo de una sola", async () => {
    const s = await start(createPedidosRouter(conOpciones()));
    const ajeno = { ...pedido, items: [{ producto_id: 10, cantidad: 1, extras: [9] }] };
    assert.equal((await s.call("POST", "/api/pedidos", ajeno, cliente)).status, 400);
    const dos = { ...pedido, items: [{ producto_id: 10, cantidad: 1, extras: [4, 5] }] };
    assert.equal((await s.call("POST", "/api/pedidos", dos, cliente)).status, 400);
    const raro = { ...pedido, items: [{ producto_id: 10, cantidad: 1, extras: "1" }] };
    assert.equal((await s.call("POST", "/api/pedidos", raro, cliente)).status, 400);
    s.close();
  });

  test("la cantidad es un entero de 1 a 50", async () => {
    const s = await start(createPedidosRouter(base()));
    for (const cantidad of [0, 1.5, 51, "x", -2]) {
      const r = await s.call("POST", "/api/pedidos", { ...pedido, items: [{ producto_id: 10, cantidad, precio: 25 }] }, cliente);
      assert.equal(r.status, 400, `cantidad ${cantidad}`);
    }
    assert.equal((await s.call("POST", "/api/pedidos", { ...pedido, items: [{ producto_id: 10, cantidad: 50, precio: 25 }] }, cliente)).status, 201);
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

const CUPON = { id: 3, codigo: "WELCOME20", tipo_descuento: "porcentaje", valor: "20.00", pedido_minimo: "0.00", tope_reintegro: null, limite_usos_total: null, limite_usos_usuario: 1 };
const conCupon = (cupon, usos = 0) =>
  base({
    "FROM cupones WHERE codigo": (p) => (cupon && p[0] === cupon.codigo ? [cupon] : []),
    "FROM cupones_usuario WHERE cupon_id = ? AND usuario_id": () => [{ n: usos }],
    "FROM cupones_usuario WHERE cupon_id = ?": () => [{ n: usos }],
  });

describe("cupón en el pedido: el descuento lo calcula el servidor", () => {
  test("porcentaje sobre el subtotal, aunque la app mande otro descuento y otro total", async () => {
    const pool = conCupon(CUPON);
    const s = await start(createPedidosRouter(pool));
    const r = await s.call("POST", "/api/pedidos", { ...pedido, cupon: " welcome20 ", descuento: 50, total: 0 }, cliente);
    assert.equal(r.status, 201);
    assert.deepEqual([r.body.subtotal, r.body.descuento, r.body.costo_envio, r.body.total, r.body.cupon], [50, 10, 6, 46, "WELCOME20"]);
    const ins = pool.calls.find((c) => c.sql.includes("INSERT INTO pedidos"));
    assert.deepEqual(ins.params.slice(4, 8), [50, 6, 10, 46]);
    const uso = pool.calls.find((c) => c.sql.includes("INSERT INTO cupones_usuario"));
    assert.deepEqual(uso.params, [5, 3, 77]);
    s.close();
  });

  test("monto fijo nunca supera el subtotal y envío gratis descuenta solo el envío", async () => {
    let s = await start(createPedidosRouter(conCupon({ ...CUPON, codigo: "GRANDE", tipo_descuento: "monto_fijo", valor: "500.00" })));
    let r = await s.call("POST", "/api/pedidos", { ...pedido, cupon: "GRANDE" }, cliente);
    assert.deepEqual([r.body.descuento, r.body.total], [50, 6]);
    s.close();
    s = await start(createPedidosRouter(conCupon({ ...CUPON, codigo: "ENVIOFREE", tipo_descuento: "envio_gratis", valor: "100.00" })));
    r = await s.call("POST", "/api/pedidos", { ...pedido, cupon: "ENVIOFREE" }, cliente);
    assert.deepEqual([r.body.descuento, r.body.total], [6, 50]);
    r = await s.call("POST", "/api/pedidos", { ...pedido, cupon: "ENVIOFREE", tipo_servicio: "retiro", direccion_entrega_id: undefined }, cliente);
    assert.deepEqual([r.body.descuento, r.body.total], [0, 50]);
    s.close();
  });

  test("tope de reintegro del porcentaje", async () => {
    const s = await start(createPedidosRouter(conCupon({ ...CUPON, tope_reintegro: "4.00" })));
    const r = await s.call("POST", "/api/pedidos", { ...pedido, cupon: "WELCOME20" }, cliente);
    assert.deepEqual([r.body.descuento, r.body.total], [4, 52]);
    s.close();
  });

  test("rechaza cupón inventado o vencido, pedido mínimo, ya usado y agotado", async () => {
    let pool = conCupon(null);
    let s = await start(createPedidosRouter(pool));
    let r = await s.call("POST", "/api/pedidos", { ...pedido, cupon: "TODOGRATIS", descuento: 50 }, cliente);
    assert.equal(r.status, 400);
    assert.ok(!pool.calls.some((c) => c.sql.includes("INSERT INTO pedidos")));
    assert.match(pool.calls.find((c) => c.sql.includes("FROM cupones WHERE codigo")).sql, /fecha_expiracion/);
    s.close();
    s = await start(createPedidosRouter(conCupon({ ...CUPON, pedido_minimo: "80.00" })));
    assert.equal((await s.call("POST", "/api/pedidos", { ...pedido, cupon: "WELCOME20" }, cliente)).status, 409);
    s.close();
    s = await start(createPedidosRouter(conCupon(CUPON, 1)));
    r = await s.call("POST", "/api/pedidos", { ...pedido, cupon: "WELCOME20" }, cliente);
    assert.equal(r.status, 409);
    assert.match(r.body.message, /Ya usaste/);
    s.close();
    s = await start(createPedidosRouter(conCupon({ ...CUPON, limite_usos_usuario: null, limite_usos_total: 1 }, 1)));
    assert.equal((await s.call("POST", "/api/pedidos", { ...pedido, cupon: "WELCOME20" }, cliente)).status, 409);
    s.close();
  });
});

describe("el cliente cancela su pedido", () => {
  const conPedido = (p, filas = 1) =>
    fakePool({
      "FROM pedidos WHERE id": () => (p ? [p] : []),
      "UPDATE pedidos": () => ({ affectedRows: filas }),
    });

  test("pendiente y sin repartidor: se cancela y el cupón vuelve a quedar libre", async () => {
    const pool = conPedido({ id: 8, usuario_id: 5, estado: "pendiente", repartidor_id: null });
    const s = await start(createPedidosRouter(pool));
    const r = await s.call("PUT", "/api/pedidos/8/cancelar", {}, cliente);
    assert.equal(r.status, 200);
    assert.equal(r.body.estado, "cancelado");
    assert.ok(pool.calls.some((c) => c.sql.startsWith("DELETE FROM cupones_usuario")));
    s.close();
  });

  test("ajeno: 403; ya en cocina o con repartidor: 409; carrera: 409; sin token: 401", async () => {
    let s = await start(createPedidosRouter(conPedido({ id: 8, usuario_id: 6, estado: "pendiente" })));
    assert.equal((await s.call("PUT", "/api/pedidos/8/cancelar", {}, cliente)).status, 403);
    assert.equal((await s.call("PUT", "/api/pedidos/8/cancelar", {})).status, 401);
    s.close();
    for (const p of [{ estado: "preparando" }, { estado: "pendiente", repartidor_id: 3 }]) {
      s = await start(createPedidosRouter(conPedido({ id: 8, usuario_id: 5, ...p })));
      assert.equal((await s.call("PUT", "/api/pedidos/8/cancelar", {}, cliente)).status, 409);
      s.close();
    }
    s = await start(createPedidosRouter(conPedido({ id: 8, usuario_id: 5, estado: "pendiente" }, 0)));
    assert.equal((await s.call("PUT", "/api/pedidos/8/cancelar", {}, cliente)).status, 409);
    s.close();
  });
});
