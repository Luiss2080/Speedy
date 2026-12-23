const { test, describe, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const jwt = require("jsonwebtoken");

const {
  getJwtSecret,
  hashPassword,
  isBcryptHash,
  requireAuth,
  requireSelf,
  signToken,
  verifyPassword,
  verifyToken,
} = require("../auth");
const { createAuthRouter } = require("../routes/auth");

// pool falso (mysql2/promise): responde segun el SQL y registra las llamadas.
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
  app.use("/api", createAuthRouter(pool));
  app.get("/api/pagos/:usuario_id", requireAuth, requireSelf("usuario_id"), (req, res) =>
    res.json([]),
  );
  const server = await new Promise((r) => {
    const s = app.listen(0, () => r(s));
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, path, body, token) => {
    const res = await fetch(base + path, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    return { status: res.status, body: await res.json() };
  };
  return { call, close: () => { server.closeAllConnections?.(); server.close(); } };
}

describe("passwords", () => {
  test("bcrypt hash verifies; wrong password fails", async () => {
    const h = await hashPassword("clave-segura");
    assert.ok(isBcryptHash(h));
    assert.deepEqual(await verifyPassword("clave-segura", h), { ok: true, needsUpgrade: false });
    assert.equal((await verifyPassword("mala", h)).ok, false);
  });

  test("legacy plaintext accepted once and flagged for upgrade", async () => {
    assert.deepEqual(await verifyPassword("1234", "1234"), { ok: true, needsUpgrade: true });
    assert.equal((await verifyPassword("4321", "1234")).ok, false);
  });
});

describe("tokens", () => {
  test("round-trip, tamper, foreign secret, unsigned, expired", () => {
    assert.equal(verifyToken(signToken({ id: 12 })), 12);
    const [h, , s] = signToken({ id: 1 }).split(".");
    const forged = Buffer.from(JSON.stringify({ sub: "2" })).toString("base64url");
    assert.equal(verifyToken(`${h}.${forged}.${s}`), null);
    assert.equal(verifyToken(jwt.sign({ sub: "1" }, "otro-secreto")), null);
    const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
    assert.equal(verifyToken(`${b64({ alg: "none", typ: "JWT" })}.${b64({ sub: "1" })}.`), null);
    assert.equal(verifyToken(jwt.sign({ sub: "1" }, getJwtSecret(), { expiresIn: -10 })), null);
    assert.equal(verifyToken("basura"), null);
  });

  test("JWT_SECRET is required in production", () => {
    const saved = { ...process.env };
    try {
      delete process.env.JWT_SECRET;
      process.env.NODE_ENV = "production";
      assert.throws(() => getJwtSecret(), /JWT_SECRET/);
    } finally {
      process.env = saved;
    }
  });
});

describe("auth routes", () => {
  let hash;
  beforeEach(async () => {
    hash = await hashPassword("clave-segura");
  });

  test("login with hash returns a valid token; user has no password", async () => {
    const pool = fakePool({
      "FROM usuarios WHERE nombre": () => [{ id: 5, nombre: "Ana", email: "a@a.com", rol: "cliente", password: hash }],
    });
    const { call, close } = await start(pool);
    try {
      const r = await call("POST", "/api/login", { usuario: "a@a.com", password: "clave-segura" });
      assert.equal(r.status, 200);
      assert.equal(r.body.success, true);
      assert.equal(r.body.user.password, undefined);
      assert.equal(verifyToken(r.body.token), 5);
    } finally {
      close();
    }
  });

  test("después de 8 claves malas el login responde 429, aun con la clave buena", async () => {
    const pool = fakePool({
      "FROM usuarios WHERE nombre": (p) => (p[0] === "a@a.com" ? [{ id: 5, password: hash }] : []),
    });
    const { call, close } = await start(pool);
    try {
      for (let i = 0; i < 8; i++) {
        assert.equal((await call("POST", "/api/login", { usuario: "a@a.com", password: "mala" })).status, 401);
      }
      const r = await call("POST", "/api/login", { usuario: "a@a.com", password: "clave-segura" });
      assert.equal(r.status, 429);
      assert.match(r.body.message, /Demasiados intentos/);
      assert.equal(r.body.token, undefined);
    } finally {
      close();
    }
  });

  test("login rejects a wrong password and an unknown user", async () => {
    const pool = fakePool({
      "FROM usuarios WHERE nombre": (p) => (p[0] === "a@a.com" ? [{ id: 5, password: hash }] : []),
    });
    const { call, close } = await start(pool);
    try {
      const bad = await call("POST", "/api/login", { usuario: "a@a.com", password: "mala" });
      const none = await call("POST", "/api/login", { usuario: "x@x.com", password: "mala" });
      assert.equal(bad.status, 401);
      assert.equal(none.status, 401);
      assert.equal(bad.body.token, undefined);
      assert.equal((await call("POST", "/api/login", { usuario: "a@a.com" })).status, 400);
    } finally {
      close();
    }
  });

  test("login upgrades a legacy plaintext password to bcrypt", async () => {
    const pool = fakePool({
      "FROM usuarios WHERE nombre": () => [{ id: 3, nombre: "Old", email: "o@o.com", rol: "cliente", password: "1234" }],
    });
    const { call, close } = await start(pool);
    try {
      const r = await call("POST", "/api/login", { usuario: "Old", password: "1234" });
      assert.equal(r.status, 200);
      const upd = pool.calls.find((c) => c.sql.startsWith("UPDATE usuarios SET password"));
      assert.ok(upd && isBcryptHash(upd.params[0]) && upd.params[1] === 3);
    } finally {
      close();
    }
  });

  test("profile: needs own token, never returns the password, hashes a new one", async () => {
    const pool = fakePool({
      "SELECT id, nombre, email, telefono, avatar, rol": () => [{ id: 5, nombre: "Ana", email: "a@a.com" }],
    });
    const { call, close } = await start(pool);
    try {
      assert.equal((await call("GET", "/api/usuarios/5")).status, 401);
      assert.equal((await call("GET", "/api/usuarios/5", null, signToken({ id: 6 }))).status, 403);
      const me = await call("GET", "/api/usuarios/5", null, signToken({ id: 5 }));
      assert.equal(me.status, 200);
      assert.equal(me.body.password, undefined);
      assert.ok(!pool.calls[0].sql.includes("SELECT *"));

      const body = { nombre: "Ana", email: "a@a.com", password: "nueva-clave1" };
      assert.equal((await call("PUT", "/api/usuarios/5", body)).status, 401);
      assert.equal((await call("PUT", "/api/usuarios/5", body, signToken({ id: 6 }))).status, 403);
      assert.equal((await call("PUT", "/api/usuarios/5", body, signToken({ id: 5 }))).status, 200);
      const upd = pool.calls.find((c) => c.sql.startsWith("UPDATE usuarios SET nombre = ?, email = ?, password"));
      assert.ok(isBcryptHash(upd.params[2]));

      // sin contrasena nueva no se toca la columna password
      await call("PUT", "/api/usuarios/5", { nombre: "Ana", email: "a@a.com" }, signToken({ id: 5 }));
      const noPwd = pool.calls.at(-1);
      assert.ok(!noPwd.sql.includes("password"));

      // teléfono: se guarda si es válido y se rechaza si no
      assert.equal((await call("PUT", "/api/usuarios/5", { nombre: "Ana", email: "a@a.com", telefono: "70012345" }, signToken({ id: 5 }))).status, 200);
      assert.deepEqual(pool.calls.at(-1).params, ["Ana", "a@a.com", "70012345", "5"]);
      assert.equal((await call("PUT", "/api/usuarios/5", { nombre: "Ana", email: "a@a.com", telefono: "abc" }, signToken({ id: 5 }))).status, 400);
    } finally {
      close();
    }
  });

  test("requireAuth/requireSelf guard per-user resources", async () => {
    const { call, close } = await start(fakePool({}));
    try {
      assert.equal((await call("GET", "/api/pagos/5")).status, 401);
      assert.equal((await call("GET", "/api/pagos/5", null, "token-falso")).status, 401);
      assert.equal((await call("GET", "/api/pagos/5", null, signToken({ id: 9 }))).status, 403);
      assert.equal((await call("GET", "/api/pagos/5", null, signToken({ id: 5 }))).status, 200);
    } finally {
      close();
    }
  });
});

describe("cambio de contraseña", () => {
  const RUTA = "/api/usuarios/5/password";
  let hash;
  beforeEach(async () => {
    hash = await hashPassword("clave-vieja1");
  });

  test("exige el token del propio usuario", async () => {
    const { call, close } = await start(fakePool({}));
    try {
      const body = { actual: "clave-vieja1", nueva: "clave-nueva2" };
      assert.equal((await call("PUT", RUTA, body)).status, 401);
      assert.equal((await call("PUT", RUTA, body, signToken({ id: 6 }))).status, 403);
    } finally {
      close();
    }
  });

  test("valida la nueva: largo, letra, número y distinta de la actual", async () => {
    const pool = fakePool({ "SELECT id, password": () => [{ id: 5, password: hash }] });
    const { call, close } = await start(pool);
    const t = signToken({ id: 5 });
    try {
      for (const nueva of ["corta1", "solosletras", "12345678", "clave-vieja1"]) {
        const r = await call("PUT", RUTA, { actual: "clave-vieja1", nueva }, t);
        assert.equal(r.status, 400, nueva);
        assert.equal(r.body.success, false);
      }
      assert.equal((await call("PUT", RUTA, { nueva: "clave-nueva2" }, t)).status, 400);
      assert.ok(!pool.calls.some((c) => c.sql.startsWith("UPDATE")));
    } finally {
      close();
    }
  });

  test("rechaza una contraseña actual incorrecta sin tocar la base", async () => {
    const pool = fakePool({ "SELECT id, password": () => [{ id: 5, password: hash }] });
    const { call, close } = await start(pool);
    try {
      const r = await call("PUT", RUTA, { actual: "otra-clave1", nueva: "clave-nueva2" }, signToken({ id: 5 }));
      assert.equal(r.status, 401);
      assert.ok(!pool.calls.some((c) => c.sql.startsWith("UPDATE")));
    } finally {
      close();
    }
  });

  test("con la actual correcta guarda la nueva con bcrypt", async () => {
    const pool = fakePool({ "SELECT id, password": () => [{ id: 5, password: hash }] });
    const { call, close } = await start(pool);
    try {
      const r = await call("PUT", RUTA, { actual: "clave-vieja1", nueva: "clave-nueva2" }, signToken({ id: 5 }));
      assert.equal(r.status, 200);
      assert.equal(r.body.success, true);
      const upd = pool.calls.find((c) => c.sql.startsWith("UPDATE usuarios SET password"));
      assert.ok(isBcryptHash(upd.params[0]));
      assert.equal(String(upd.params[1]), "5");
      assert.equal((await verifyPassword("clave-nueva2", upd.params[0])).ok, true);
    } finally {
      close();
    }
  });

  test("acepta la actual en texto plano (cuentas viejas)", async () => {
    const pool = fakePool({ "SELECT id, password": () => [{ id: 5, password: "1234" }] });
    const { call, close } = await start(pool);
    try {
      const r = await call("PUT", RUTA, { actual: "1234", nueva: "clave-nueva2" }, signToken({ id: 5 }));
      assert.equal(r.status, 200);
    } finally {
      close();
    }
  });

  test("usuario inexistente devuelve 404", async () => {
    const { call, close } = await start(fakePool({ "SELECT id, password": () => [] }));
    try {
      const r = await call("PUT", RUTA, { actual: "clave-vieja1", nueva: "clave-nueva2" }, signToken({ id: 5 }));
      assert.equal(r.status, 404);
    } finally {
      close();
    }
  });
});

describe("registro", () => {
  const nuevo = { nombre: "Ana Rojas", email: "Ana@Correo.com", password: "pide2026" };

  test("crea un cliente con la clave en bcrypt y devuelve token", async () => {
    const pool = fakePool({ "INSERT INTO usuarios": () => ({ insertId: 31 }) });
    const { call, close } = await start(pool);
    const r = await call("POST", "/api/registro", nuevo);
    assert.equal(r.status, 201);
    assert.equal(verifyToken(r.body.token), 31);
    assert.equal(r.body.user.email, "ana@correo.com");
    const ins = pool.calls.find((c) => c.sql.includes("INSERT INTO usuarios"));
    assert.ok(isBcryptHash(ins.params[2]));
    assert.match(ins.sql, /'cliente'/);
    close();
  });

  test("clave corta, sin número o sin letra: 400", async () => {
    const { call, close } = await start(fakePool({}));
    for (const password of ["abc12", "solamenteletras", "12345678"]) {
      assert.equal((await call("POST", "/api/registro", { ...nuevo, password })).status, 400, password);
    }
    assert.equal((await call("POST", "/api/registro", { ...nuevo, email: "sin-arroba" })).status, 400);
    close();
  });

  test("correo ya registrado: 409", async () => {
    const { call, close } = await start(fakePool({ "SELECT id FROM usuarios WHERE email": () => [{ id: 1 }] }));
    assert.equal((await call("POST", "/api/registro", nuevo)).status, 409);
    close();
  });
});

describe("editar perfil con clave nueva", () => {
  test("exige 8 caracteres con letras y números", async () => {
    const tok = signToken({ id: 3 });
    const { call, close } = await start(fakePool({}));
    assert.equal((await call("PUT", "/api/usuarios/3", { nombre: "A", email: "a@b.co", password: "1234" }, tok)).status, 400);
    assert.equal((await call("PUT", "/api/usuarios/3", { nombre: "A", email: "a@b.co", password: "clave2026" }, tok)).status, 200);
    close();
  });
});
