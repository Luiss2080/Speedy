import assert from "node:assert/strict";
import { test } from "node:test";

import { gananciasPorDia } from "../src/utils/ganancias.ts";

test("ganancias de los últimos 7 días, hoy al final y solo entregados", () => {
  const hoy = new Date(2026, 11, 23, 18, 0); // miércoles
  const p = [
    { id: 1, estado: "entregado", costo_envio: "5.00", fecha_entrega_real: new Date(2026, 11, 23, 12).toISOString() },
    { id: 2, estado: "entregado", costo_envio: 7, fecha_entrega_real: new Date(2026, 11, 23, 13).toISOString() },
    { id: 3, estado: "entregado", costo_envio: 6, fecha_entrega_real: new Date(2026, 11, 21, 13).toISOString() },
    { id: 4, estado: "en_camino", costo_envio: 9, fecha_creacion: new Date(2026, 11, 23, 13).toISOString() },
    { id: 5, estado: "entregado", costo_envio: 9, fecha_entrega_real: new Date(2026, 11, 1).toISOString() },
  ];
  const d = gananciasPorDia(p, 7, hoy);
  assert.deepEqual(d.map((x) => x.etiqueta), ["Jue", "Vie", "Sáb", "Dom", "Lun", "Mar", "Hoy"]);
  assert.deepEqual(d.map((x) => x.valor), [0, 0, 0, 0, 6, 0, 12]);
});
