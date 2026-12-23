import assert from "node:assert/strict";
import { test } from "node:test";

import { infoEstado, pedidoActivo, puedeRecoger } from "../src/utils/estadosPedido.ts";

test("texto y paso de cada estado del pedido", () => {
  assert.deepEqual(
    ["pendiente", "confirmado", "preparando", "listo_recojo", "en_camino", "entregado", "cancelado"].map((e) => [infoEstado(e).texto, infoEstado(e).paso]),
    [["Recibido", 0], ["Confirmado", 0], ["Preparando", 1], ["Listo para recoger", 2], ["En camino", 2], ["Entregado", 3], ["Cancelado", -1]],
  );
  assert.equal(infoEstado("ENTREGADO").texto, "Entregado");
  assert.equal(infoEstado("completado").texto, "Entregado");
  assert.equal(infoEstado(null).texto, "Recibido");
  assert.equal(infoEstado("raro").texto, "Recibido");
});

test("pedido activo mientras no esté entregado ni cancelado", () => {
  assert.equal(pedidoActivo("pendiente"), true);
  assert.equal(pedidoActivo("en_camino"), true);
  assert.equal(pedidoActivo("entregado"), false);
  assert.equal(pedidoActivo("cancelado"), false);
});

test("el repartidor recoge solo cuando la cocina lo tiene listo (locales con encargado)", () => {
  assert.equal(puedeRecoger({ estado: "preparando", restaurante_con_cocina: 1 }), false);
  assert.equal(puedeRecoger({ estado: "confirmado", restaurante_con_cocina: "1" }), false);
  assert.equal(puedeRecoger({ estado: "listo_recojo", restaurante_con_cocina: 1 }), true);
  assert.equal(puedeRecoger({ estado: "preparando", restaurante_con_cocina: 0 }), true);
  assert.equal(puedeRecoger({ estado: "en_camino", restaurante_con_cocina: 0 }), false);
  assert.equal(puedeRecoger({ estado: "pendiente", restaurante_con_cocina: null }), false);
});

test("solo se cancela un pedido pendiente sin repartidor", async () => {
  const { sePuedeCancelar } = await import("../src/utils/estadosPedido.ts");
  assert.equal(sePuedeCancelar({ estado: "pendiente", repartidor_id: null }), true);
  assert.equal(sePuedeCancelar({ estado: "pendiente", repartidor_id: 3 }), false);
  assert.equal(sePuedeCancelar({ estado: "preparando" }), false);
  assert.equal(sePuedeCancelar(null), false);
});
