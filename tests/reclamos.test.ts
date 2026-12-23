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

test("bandeja de soporte: acciones por estado, respuesta y conteo", async () => {
  const { accionesSoporte, validarRespuesta, conteoReclamos, PLANTILLAS_RESPUESTA, MOTIVOS } = await import("../src/utils/reclamos.ts");
  assert.deepEqual(accionesSoporte("recibido"), ["en_revision", "resuelto"]);
  assert.deepEqual(accionesSoporte("en_revision"), ["resuelto"]);
  assert.deepEqual(accionesSoporte("resuelto"), []);
  assert.match(validarRespuesta(" corta ") ?? "", /al menos 10/);
  assert.equal(validarRespuesta("Te devolvimos el monto."), null);
  assert.deepEqual(conteoReclamos([{ estado: "recibido" }, { estado: "recibido" }, { estado: "resuelto" }]), { recibido: 2, en_revision: 0, resuelto: 1, todos: 3 });
  // Hay una plantilla para cada motivo y todas pasan la validación.
  for (const m of MOTIVOS) assert.equal(validarRespuesta(PLANTILLAS_RESPUESTA[m.id]), null, m.id);
});
