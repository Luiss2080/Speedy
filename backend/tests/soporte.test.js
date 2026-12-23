const { test, describe } = require("node:test");
const assert = require("node:assert/strict");

const { signToken } = require("../auth");
const { createSoporteRouter } = require("../routes/soporte");
const { createCuentaRouter } = require("../routes/cuenta");
const { fakePool, start } = require("./ayuda/servidor");

const yo = signToken({ id: 5 });

describe("reclamos", () => {
  test("sin token: 401", async () => {
    const s = await start(createSoporteRouter(fakePool()));
    for (const [m, p] of [["GET", "/api/reclamos"], ["POST", "/api/reclamos"], ["GET", "/api/preferencias"], ["PUT", "/api/preferencias"]]) {
      assert.equal((await s.call(m, p, {})).status, 401, `${m} ${p}`);
    }
    s.close();
  });

  test("valida motivo y detalle", async () => {
    const s = await start(createSoporteRouter(fakePool()));
    assert.equal((await s.call("POST", "/api/reclamos", { motivo: "x", detalle: "Faltó la bebida del combo" }, yo)).status, 400);
    assert.equal((await s.call("POST", "/api/reclamos", { motivo: "faltante", detalle: "corto" }, yo)).status, 400);
    assert.equal((await s.call("POST", "/api/reclamos", { motivo: "faltante", detalle: "a".repeat(1001) }, yo)).status, 400);
    s.close();
  });

  test("no deja reclamar por un pedido ajeno", async () => {
    const s = await start(createSoporteRouter(fakePool({ "FROM pedidos": () => [] })));
    const r = await s.call("POST", "/api/reclamos", { pedido_id: 9, motivo: "faltante", detalle: "Faltó la bebida del combo" }, yo);
    assert.equal(r.status, 404);
    s.close();
  });

  test("crea el reclamo con el usuario del token y deja una notificación", async () => {
    const pool = fakePool({ "FROM pedidos": () => [{ id: 3 }], "INSERT INTO reclamos": () => ({ insertId: 12 }) });
    const s = await start(createSoporteRouter(pool));
    const r = await s.call("POST", "/api/reclamos", { usuario_id: 99, pedido_id: 3, motivo: "faltante", detalle: "  Faltó la bebida del combo  " }, yo);
    assert.equal(r.status, 201);
    assert.equal(r.body.id, 12);
    const insert = pool.calls.find((c) => c.sql.includes("INSERT INTO reclamos"));
    assert.deepEqual(insert.params, [5, 3, "faltante", "Faltó la bebida del combo"]);
    const aviso = pool.calls.at(-1);
    assert.match(aviso.sql, /INSERT INTO notificaciones/);
    assert.equal(aviso.params[0], 5);
    s.close();
  });

  test("lista solo los reclamos propios", async () => {
    const pool = fakePool();
    const s = await start(createSoporteRouter(pool));
    assert.equal((await s.call("GET", "/api/reclamos?usuario_id=99", null, yo)).status, 200);
    assert.deepEqual(pool.calls.at(-1).params, [5]);
    s.close();
  });
});

describe("preferencias", () => {
  test("sin fila guardada devuelve los valores por defecto", async () => {
    const s = await start(createSoporteRouter(fakePool()));
    const r = await s.call("GET", "/api/preferencias", null, yo);
    assert.deepEqual(r.body, { notif_pedidos: true, notif_promos: true, vibracion: true, reducir_animaciones: false });
    s.close();
  });

  test("convierte los 0/1 de MySQL a booleanos", async () => {
    const s = await start(createSoporteRouter(fakePool({ "FROM preferencias_usuario": () => [{ notif_pedidos: 1, notif_promos: 0, vibracion: 0, reducir_animaciones: 1 }] })));
    const r = await s.call("GET", "/api/preferencias", null, yo);
    assert.deepEqual(r.body, { notif_pedidos: true, notif_promos: false, vibracion: false, reducir_animaciones: true });
    s.close();
  });

  test("guarda solo las claves conocidas y booleanas", async () => {
    const pool = fakePool();
    const s = await start(createSoporteRouter(pool));
    assert.equal((await s.call("PUT", "/api/preferencias", { notif_promos: "no" }, yo)).status, 400);
    assert.equal((await s.call("PUT", "/api/preferencias", { otra: true }, yo)).status, 400);
    assert.equal((await s.call("PUT", "/api/preferencias", { notif_promos: false }, yo)).status, 200);
    const q = pool.calls.at(-1);
    assert.match(q.sql, /ON DUPLICATE KEY UPDATE notif_promos = VALUES\(notif_promos\)$/m);
    assert.deepEqual(q.params, [5, true, false, true, false]);
    s.close();
  });
});

describe("notificaciones una por una", () => {
  test("marcar, borrar y restaurar usan el usuario del token", async () => {
    const pool = fakePool({ "INSERT INTO notificaciones": () => ({ insertId: 40 }) });
    const s = await start(createCuentaRouter(pool));
    assert.equal((await s.call("PUT", "/api/notificaciones/abc/leida", {}, yo)).status, 400);
    assert.equal((await s.call("PUT", "/api/notificaciones/7/leida", {}, yo)).status, 200);
    assert.deepEqual(pool.calls.at(-1).params, [true, "7", 5]);
    assert.equal((await s.call("PUT", "/api/notificaciones/7/leida", { leido: false }, yo)).status, 200);
    assert.deepEqual(pool.calls.at(-1).params, [false, "7", 5]);
    assert.equal((await s.call("DELETE", "/api/notificaciones/7", null, yo)).status, 200);
    assert.deepEqual(pool.calls.at(-1).params, ["7", 5]);
    assert.equal((await s.call("POST", "/api/notificaciones/restaurar", { mensaje: "x" }, yo)).status, 400);
    const r = await s.call("POST", "/api/notificaciones/restaurar", { titulo: "Hola", mensaje: "x", leido: true, fecha: "2026-01-02T10:00:00Z" }, yo);
    assert.equal(r.status, 201);
    assert.equal(pool.calls.at(-1).params[0], 5);
    s.close();
  });

  test("sin token: 401", async () => {
    const s = await start(createCuentaRouter(fakePool()));
    assert.equal((await s.call("DELETE", "/api/notificaciones/7", null)).status, 401);
    assert.equal((await s.call("PUT", "/api/notificaciones/7/leida", {})).status, 401);
    s.close();
  });
});

describe("panel de soporte", () => {
  const agente = signToken({ id: 32 });
  const conRol = (rol, extra = {}) =>
    fakePool({
      "SELECT rol FROM usuarios": () => [{ rol }],
      "FROM reclamos WHERE id": () => [{ id: 4, usuario_id: 5, estado: "en_revision" }],
      "UPDATE reclamos": () => ({ affectedRows: 1 }),
      ...extra,
    });

  test("sin token: 401; cliente, repartidor o restaurante: 403", async () => {
    let s = await start(createSoporteRouter(conRol("soporte")));
    assert.equal((await s.call("GET", "/api/soporte/reclamos")).status, 401);
    s.close();
    for (const rol of ["cliente", "repartidor", "restaurante"]) {
      s = await start(createSoporteRouter(conRol(rol)));
      assert.equal((await s.call("GET", "/api/soporte/reclamos", null, yo)).status, 403, rol);
      assert.equal((await s.call("PUT", "/api/soporte/reclamos/4", { estado: "resuelto", respuesta: "Te devolvimos el monto." }, yo)).status, 403, rol);
      s.close();
    }
  });

  test("lista todos los reclamos (filtro de estado validado)", async () => {
    const pool = conRol("soporte", { "FROM reclamos r": () => [{ id: 4, estado: "recibido", cliente_nombre: "Ana" }] });
    const s = await start(createSoporteRouter(pool));
    const r = await s.call("GET", "/api/soporte/reclamos?estado=recibido", null, agente);
    assert.equal(r.status, 200);
    assert.equal(r.body[0].cliente_nombre, "Ana");
    assert.deepEqual(pool.calls.at(-1).params, ["recibido"]);
    assert.equal((await s.call("GET", "/api/soporte/reclamos?estado=x", null, agente)).status, 400);
    s.close();
  });

  test("resolver exige respuesta, guarda quién atendió y avisa al cliente", async () => {
    const pool = conRol("soporte");
    const s = await start(createSoporteRouter(pool));
    assert.equal((await s.call("PUT", "/api/soporte/reclamos/4", { estado: "resuelto", respuesta: "corta" }, agente)).status, 400);
    const r = await s.call("PUT", "/api/soporte/reclamos/4", { estado: "resuelto", respuesta: "  Te devolvimos Bs 12 a tu tarjeta.  " }, agente);
    assert.equal(r.status, 200);
    const upd = pool.calls.find((c) => c.sql.startsWith("UPDATE reclamos"));
    assert.deepEqual(upd.params, ["resuelto", "Te devolvimos Bs 12 a tu tarjeta.", 32, 4, "en_revision"]);
    const aviso = pool.calls.find((c) => c.sql.includes("INSERT INTO notificaciones"));
    assert.equal(aviso.params[0], 5);
    assert.match(aviso.params[2], /#4/);
    s.close();
  });

  test("no se vuelve atrás ni se cambia uno resuelto; inexistente: 404", async () => {
    let s = await start(createSoporteRouter(conRol("soporte")));
    assert.equal((await s.call("PUT", "/api/soporte/reclamos/4", { estado: "recibido" }, agente)).status, 409);
    s.close();
    s = await start(createSoporteRouter(conRol("soporte", { "FROM reclamos WHERE id": () => [{ id: 4, usuario_id: 5, estado: "resuelto" }] })));
    assert.equal((await s.call("PUT", "/api/soporte/reclamos/4", { estado: "resuelto", respuesta: "Otra respuesta más." }, agente)).status, 409);
    s.close();
    s = await start(createSoporteRouter(conRol("soporte", { "FROM reclamos WHERE id": () => [] })));
    assert.equal((await s.call("PUT", "/api/soporte/reclamos/9", { estado: "en_revision" }, agente)).status, 404);
    s.close();
  });
});
