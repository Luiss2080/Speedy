import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

import { CATEGORIAS_PLATO, categoriaDe, categoriasConPlatos, filtrarPlatos } from "../src/utils/catalogo.ts";

const plato = (nombre: string, categoria: string, descripcion = "") => ({ nombre, categoria, descripcion });

test("la lista de categorías es la misma que la de la API", () => {
  const api = readFileSync(fileURLToPath(new URL("../backend/routes/catalogo.js", import.meta.url).href), "utf8");
  const bloque = /const CATEGORIAS_PLATO = \[([\s\S]*?)\];/.exec(api)?.[1] ?? "";
  assert.deepEqual([...bloque.matchAll(/"([^"]+)"/g)].map((m) => m[1]), [...CATEGORIAS_PLATO]);
});

test("la categoría viene del plato y no se deduce por palabras", () => {
  assert.equal(categoriaDe({ categoria: "Mexicana" }), "Mexicana");
  assert.equal(categoriaDe({ categoria: "  " }), "Otros");
  assert.equal(categoriaDe({}), "Otros");
});

test("chips: «Todos» y las categorías con platos, en orden", () => {
  const productos = [plato("Sopa de Maní", "Sopas"), plato("Fajitas Clásicas", "Mexicana"), plato("Pizza", "Pizza"), plato("Algo", "Zeta")];
  assert.deepEqual(categoriasConPlatos(productos), ["Todos", "Pizza", "Sopas", "Mexicana", "Zeta"]);
  assert.deepEqual(categoriasConPlatos([]), ["Todos"]);
});

test("filtro por categoría y por búsqueda sin tildes", () => {
  const productos = [plato("Sopa de Maní", "Sopas", "Receta tradicional"), plato("Fajitas Clásicas", "Mexicana", "Con pollo"), plato("Chairo Paceño", "Sopas")];
  assert.equal(filtrarPlatos(productos, "Todos", "").length, 3);
  assert.deepEqual(filtrarPlatos(productos, "Sopas", "").map((p) => p.nombre), ["Sopa de Maní", "Chairo Paceño"]);
  assert.deepEqual(filtrarPlatos(productos, "Todos", "mani").map((p) => p.nombre), ["Sopa de Maní"]);
  assert.deepEqual(filtrarPlatos(productos, "Todos", "POLLO").map((p) => p.nombre), ["Fajitas Clásicas"]);
  assert.equal(filtrarPlatos(productos, "Mexicana", "sopa").length, 0);
});
