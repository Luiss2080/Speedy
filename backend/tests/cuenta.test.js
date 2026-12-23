const { test, describe } = require("node:test");
const assert = require("node:assert/strict");

const { signToken } = require("../auth");
const { createCuentaRouter } = require("../routes/cuenta");
const { fakePool, start } = require("./ayuda/servidor");

const yo = signToken({ id: 5 });

describe("datos de la cuenta", () => {
  test("sin token: 401 en favoritos, notificaciones, direcciones y pagos", async () => {
    const s = await start(createCuentaRouter(fakePool()));
    for (const [m, p] of [["GET", "/api/favoritos"], ["POST", "/api/favoritos"], ["DELETE", "/api/favoritos/1"], ["GET", "/api/notificaciones"], ["GET", "/api/direcciones"], ["POST", "/api/direcciones"], ["GET", "/api/pagos"], ["POST", "/api/pagos"]]) {
      assert.equal((await s.call(m, p, {})).status, 401, `${m} ${p}`);
    }
    s.close();
  });

  test("el usuario sale del token y no del cuerpo", async () => {
    const pool = fakePool();
    const s = await start(createCuentaRouter(pool));
    assert.equal((await s.call("POST", "/api/favoritos", { usuario_id: 99, producto_id: 3 }, yo)).status, 200);
    assert.deepEqual(pool.calls.at(-1).params, [5, 3]);
    await s.call("GET", "/api/notificaciones?usuario_id=99", null, yo);
    assert.deepEqual(pool.calls.at(-1).params, [5]);
    s.close();
  });

  test("pagos de otro usuario: 403", async () => {
    const s = await start(createCuentaRouter(fakePool()));
    assert.equal((await s.call("GET", "/api/pagos/6", null, yo)).status, 403);
    assert.equal((await s.call("GET", "/api/pagos/5", null, yo)).status, 200);
    s.close();
  });

  test("validaciones: dirección corta y tarjeta sin 4 números dan 400", async () => {
    const s = await start(createCuentaRouter(fakePool({ "INSERT INTO direcciones": () => ({ insertId: 8 }) })));
    assert.equal((await s.call("POST", "/api/direcciones", { titulo: "Casa", direccion: "Av" }, yo)).status, 400);
    const r = await s.call("POST", "/api/direcciones", { titulo: "Casa", direccion: "Av. Blanco Galindo 123" }, yo);
    assert.equal(r.status, 201);
    assert.equal(r.body.id, 8);
    assert.equal((await s.call("POST", "/api/pagos", { clase: "credito", ultimos_digitos: "12" }, yo)).status, 400);
    assert.equal((await s.call("POST", "/api/pagos", { clase: "credito", ultimos_digitos: "4242" }, yo)).status, 201);
    s.close();
  });

  test("borrar una dirección la oculta solo si es del usuario; la lista no muestra las ocultas", async () => {
    let pool = fakePool({ "UPDATE direcciones": () => ({ affectedRows: 1 }) });
    let s = await start(createCuentaRouter(pool));
    assert.equal((await s.call("DELETE", "/api/direcciones/4", null, yo)).status, 200);
    assert.deepEqual(pool.calls.at(-1).params, ["4", 5]);
    assert.equal((await s.call("DELETE", "/api/direcciones/abc", null, yo)).status, 400);
    assert.equal((await s.call("DELETE", "/api/direcciones/4")).status, 401);
    await s.call("GET", "/api/direcciones", null, yo);
    assert.match(pool.calls.at(-1).sql, /oculta = FALSE/);
    s.close();
    s = await start(createCuentaRouter(fakePool({ "UPDATE direcciones": () => ({ affectedRows: 0 }) })));
    assert.equal((await s.call("DELETE", "/api/direcciones/4", null, yo)).status, 404);
    s.close();
  });

  test("tarjetas: solo crédito o débito, sin la red de pago", async () => {
    const pool = fakePool();
    const s = await start(createCuentaRouter(pool));
    assert.equal((await s.call("POST", "/api/pagos", { ultimos_digitos: "4242" }, yo)).status, 400);
    assert.equal((await s.call("POST", "/api/pagos", { clase: "prepago", ultimos_digitos: "4242" }, yo)).status, 400);
    assert.equal((await s.call("POST", "/api/pagos", { clase: "debito", ultimos_digitos: "1881" }, yo)).status, 201);
    const insert = pool.calls.at(-1);
    assert.match(insert.sql, /\(usuario_id, clase, ultimos_digitos\)/);
    assert.deepEqual(insert.params, [5, "debito", "1881"]);
    await s.call("GET", "/api/pagos", null, yo);
    assert.doesNotMatch(pool.calls.at(-1).sql, /SELECT \*|marca/);
    s.close();
  });
});
