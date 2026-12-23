import assert from "node:assert/strict";
import { test } from "node:test";

import { leerExtras, textoExtras } from "../src/utils/extras.ts";

test("lee los extras como arreglo o como texto JSON", () => {
  const extras = [{ id: 1, nombre: "Queso Extra", precio: 1.5 }, { id: 2, nombre: "Tocino", precio: 2 }];
  assert.deepEqual(leerExtras(extras), extras);
  assert.deepEqual(leerExtras(JSON.stringify(extras)), extras);
  assert.equal(textoExtras(extras), "Queso Extra, Tocino");
});

test("sin extras o con datos rotos devuelve vacío", () => {
  assert.deepEqual(leerExtras(null), []);
  assert.deepEqual(leerExtras("{roto"), []);
  assert.deepEqual(leerExtras([{ id: 1 }, null, "x"]), []);
  assert.equal(textoExtras(undefined), "");
});
