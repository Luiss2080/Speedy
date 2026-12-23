import assert from "node:assert/strict";
import { test } from "node:test";

import { escalaTexto, MODOS_TEMA, remPara, TAMANOS_TEXTO, temaEfectivo } from "../src/utils/apariencia.ts";

test("tema efectivo: claro y oscuro fijos; sistema sigue al teléfono", () => {
  assert.equal(temaEfectivo("claro", "dark"), "light");
  assert.equal(temaEfectivo("oscuro", "light"), "dark");
  assert.equal(temaEfectivo("sistema", "dark"), "dark");
  assert.equal(temaEfectivo("sistema", null), "light");
  assert.equal(temaEfectivo("raro", "dark"), "dark");
  assert.deepEqual(MODOS_TEMA.map((m) => m.id), ["claro", "oscuro", "sistema"]);
});

test("tamaño de texto: escala y rem; lo desconocido es normal", () => {
  assert.equal(escalaTexto("normal"), 1);
  assert.equal(escalaTexto("grande"), 1.15);
  assert.equal(escalaTexto(undefined), 1);
  assert.equal(remPara("normal"), 16);
  assert.equal(remPara("muy_grande"), 16 * 1.3);
  // De menor a mayor, y el normal en 1.
  const escalas = TAMANOS_TEXTO.map((t) => t.escala);
  assert.deepEqual([...escalas].sort((a, b) => a - b), escalas);
  assert.ok(escalas.includes(1));
});
