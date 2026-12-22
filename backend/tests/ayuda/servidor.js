// Utilidades de prueba: pool falso de mysql2 y un servidor Express en un puerto libre.
const express = require("express");

/** Pool falso: responde según un trozo del SQL y registra cada llamada. */
function fakePool(handlers = {}) {
  const calls = [];
  const query = async (sql, params) => {
    calls.push({ sql, params });
    const key = Object.keys(handlers).find((k) => sql.includes(k));
    return [key ? handlers[key](params, sql) : []];
  };
  const conexion = { query, beginTransaction: async () => {}, commit: async () => {}, rollback: async () => {}, release: () => {} };
  return { calls, query, getConnection: async () => conexion };
}

async function start(...routers) {
  const app = express();
  app.use(express.json());
  for (const r of routers) app.use("/api", r);
  const server = await new Promise((r) => {
    const s = app.listen(0, () => r(s));
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, path, body, token) => {
    const res = await fetch(base + path, {
      method,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body && method !== "GET" && method !== "HEAD" ? JSON.stringify(body) : undefined,
    });
    return { status: res.status, body: await res.json().catch(() => null) };
  };
  return { call, close: () => { server.closeAllConnections?.(); server.close(); } };
}

module.exports = { fakePool, start };
