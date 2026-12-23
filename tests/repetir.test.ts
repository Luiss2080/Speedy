import assert from "node:assert/strict";
import { test } from "node:test";

import { armarRepeticion } from "../src/utils/repetir.ts";

const local = { id: 3, nombre: "Parrilla Brava" };

test("usa el precio de hoy y deja fuera lo que ya no está disponible", () => {
  const r = armarRepeticion(
    [
      { producto_id: 10, cantidad: 2, precio_unitario: "30.00", nombre_producto_snapshot: "Hamburguesa" },
      { producto_id: 11, cantidad: 1, nombre_producto_snapshot: "Papas" },
      { producto_id: 99, cantidad: 1, nombre_producto_snapshot: "Plato viejo" },
    ],
    [
      { id: 10, nombre: "Hamburguesa Doble", precio: "35.50", imagen: "comida/hamburguesa-doble", disponible: 1 },
      { id: 11, nombre: "Papas", precio: 12, disponible: 0 },
    ],
    local,
    1000,
  );
  assert.deepEqual(r.faltan, ["Papas", "Plato viejo"]);
  assert.equal(r.items.length, 1);
  assert.deepEqual(r.items[0], {
    id: "10-1000-0",
    producto_id: "10",
    restaurante_id: 3,
    restaurante: "Parrilla Brava",
    nombre: "Hamburguesa Doble",
    imagen: "comida/hamburguesa-doble",
    precio: 35.5,
    cantidad: 2,
  });
});

test("cantidad mínima 1 y disponible sin dato cuenta como disponible", () => {
  const r = armarRepeticion([{ producto_id: "5", cantidad: 0 }], [{ id: 5, nombre: "Café", precio: 8 }], local);
  assert.equal(r.items[0].cantidad, 1);
  assert.deepEqual(r.faltan, []);
});
