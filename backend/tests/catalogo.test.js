const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const { createCatalogoRouter, CATEGORIAS_PLATO } = require("../routes/catalogo");
const { fakePool, start } = require("./ayuda/servidor");

describe("catálogo de platos", () => {
  test("lista todos los platos o filtra por local y por categoría", async () => {
    const pool = fakePool({ "FROM productos": () => [{ id: 5, nombre: "Fajitas Clásicas", categoria: "Mexicana" }] });
    const s = await start(createCatalogoRouter(pool));
    const todos = await s.call("GET", "/api/productos");
    assert.equal(todos.status, 200);
    assert.equal(todos.body[0].categoria, "Mexicana");
    assert.doesNotMatch(pool.calls.at(-1).sql, /WHERE/);
    await s.call("GET", "/api/productos?restaurante_id=6&categoria=Mexicana");
    assert.match(pool.calls.at(-1).sql, /WHERE restaurante_id = \? AND categoria = \?/);
    assert.deepEqual(pool.calls.at(-1).params, ["6", "Mexicana"]);
    s.close();
  });

  test("categoría desconocida: 400", async () => {
    const s = await start(createCatalogoRouter(fakePool()));
    assert.equal((await s.call("GET", "/api/productos?categoria=Chifa")).status, 400);
    s.close();
  });

  test("categorías con platos, en el orden de Explorar", async () => {
    const pool = fakePool({ "GROUP BY categoria": () => [{ categoria: "Postres", cantidad: 2 }, { categoria: "Hamburguesas", cantidad: 2 }, { categoria: "Sopas", cantidad: 2 }] });
    const s = await start(createCatalogoRouter(pool));
    const r = await s.call("GET", "/api/productos/categorias");
    assert.deepEqual(r.body.map((c) => c.nombre), ["Hamburguesas", "Sopas", "Postres"]);
    assert.equal(r.body[0].cantidad, 2);
    s.close();
  });
});

describe("migración 021 (categorías explícitas)", () => {
  const sql = fs.readFileSync(path.join(__dirname, "..", "migrations", "021_categorias_explicitas.sql"), "utf8");
  const asignadas = new Map();
  for (const [, cat, lista] of sql.matchAll(/SET categoria = '([^']+)'\s+WHERE nombre IN \((.*)\);/g)) {
    for (const [, nombre] of lista.matchAll(/'([^']+)'/g)) asignadas.set(nombre, cat);
  }

  test("cada categoría usada existe en la lista de la API", () => {
    for (const cat of asignadas.values()) assert.ok(CATEGORIAS_PLATO.includes(cat), cat);
  });

  test("los platos que se clasificaban mal quedan bien", () => {
    assert.equal(asignadas.get("Fajitas Clásicas"), "Mexicana");
    assert.equal(asignadas.get("Sopa de Maní"), "Sopas");
    assert.equal(asignadas.get("Chairo Paceño"), "Sopas");
    assert.equal(asignadas.get("Bowl de Quinua y Pollo"), "Saludable");
    assert.equal(asignadas.get("Chocolate Caliente"), "Bebidas");
    assert.equal(asignadas.get("Acevichado Roll"), "Japonesa");
    assert.ok(asignadas.size >= 27, `solo ${asignadas.size} platos con categoría`);
  });

  test("Sopas de la Casa deja de ser «Chifa»", () => {
    assert.match(sql, /UPDATE categorias SET nombre = 'Sopas', slug = 'sopas'/);
    assert.match(sql, /WHERE nombre = 'Sopas de la Casa'/);
  });
});
