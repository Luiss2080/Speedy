import assert from "node:assert/strict";
import { test } from "node:test";

import { pasoReclamo, textoMotivo, validarReclamo } from "../src/utils/reclamos.ts";

test("paso del seguimiento de cada estado", () => {
  assert.deepEqual(["recibido", "en_revision", "resuelto", "raro", null].map(pasoReclamo), [0, 1, 2, 0, 0]);
});

test("texto del motivo", () => {
  assert.equal(textoMotivo("faltante"), "Faltó algo");
  assert.equal(textoMotivo("x"), "Reclamo");
});

test("validación igual a la del servidor", () => {
  assert.equal(validarReclamo(null, "Faltó la bebida del combo"), "Elige qué pasó.");
  assert.match(validarReclamo("faltante", "  corto   ") || "", /al menos 10/);
  assert.match(validarReclamo("faltante", "a".repeat(1001)) || "", /Máximo/);
  assert.equal(validarReclamo("demora", "Llegó una hora tarde"), null);
});
