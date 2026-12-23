const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");

const { crearLimite } = require("../limiteIntentos");
const { createAuthRouter } = require("../routes/auth");
const { hashPassword } = require("../auth");

describe("límite de intentos de login", () => {
  test("bloquea al usuario tras 8 fallos en 15 min y se libera al pasar la ventana", () => {
    let t = 0;
    const l = crearLimite({ ahora: () => t });
    for (let i = 0; i < 7; i++) l.fallo("1.1.1.1", "ana");
    assert.equal(l.espera("1.1.1.1", "ana"), 0);
    l.fallo("1.1.1.1", "ANA ");
    assert.equal(l.espera("1.1.1.1", "ana"), 900);
    // Otro usuario desde la misma IP todavía puede (el tope por IP es 30).
    assert.equal(l.espera("1.1.1.1", "carla"), 0);
    t = 15 * 60 * 1000;
    assert.equal(l.espera("1.1.1.1", "ana"), 0);
  });

  test("tope por IP aunque cambie de usuario, y un acierto borra los fallos de ese usuario", () => {
    const l = crearLimite({ ahora: () => 0 });
    for (let i = 0; i < 30; i++) l.fallo("2.2.2.2", `u${i}`);
    assert.ok(l.espera("2.2.2.2", "otra") > 0);
    const m = crearLimite({ ahora: () => 0 });
    for (let i = 0; i < 7; i++) m.fallo("3.3.3.3", "ana");
    m.exito("3.3.3.3", "ana");
    m.fallo("3.3.3.3", "ana");
    assert.equal(m.espera("3.3.3.3", "ana"), 0);
  });

  test("POST /api/login responde 429 con Retry-After y no consulta la base", async () => {
    const hash = await hashPassword("Speedy2026");
    const calls = [];
    const pool = {
      async query(sql, params) {
        calls.push(sql);
        return [sql.includes("FROM usuarios") ? [{ id: 5, password: hash, rol: "cliente" }] : []];
      },
    };
    const app = express();
    app.use(express.json());
    app.use("/api", createAuthRouter(pool, { limite: crearLimite({ maxUsuario: 2 }) }));
    const server = await new Promise((r) => {
      const s = app.listen(0, () => r(s));
    });
    const url = `http://127.0.0.1:${server.address().port}/api/login`;
    const post = (password) =>
      fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ usuario: "ana", password }) });
    try {
      assert.equal((await post("mala1")).status, 401);
      assert.equal((await post("mala2")).status, 401);
      const antes = calls.length;
      const r = await post("Speedy2026");
      assert.equal(r.status, 429);
      assert.ok(Number(r.headers.get("retry-after")) > 0);
      assert.match((await r.json()).message, /Demasiados intentos/);
      assert.equal(calls.length, antes);
    } finally {
      server.closeAllConnections?.();
      server.close();
    }
  });
});
