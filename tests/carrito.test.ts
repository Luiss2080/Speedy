import assert from "node:assert/strict";
import { test } from "node:test";

import { descuentoCupon, envioACobrar, precioConExtras, redondear, resumenCarrito, subtotalCarrito } from "../src/utils/carrito.ts";

const extras = [
  { id: "queso", precio: 4 },
  { id: "tocino", precio: "5.50" },
  { id: "salsa", precio: 0 },
];

test("precio de una unidad con los extras elegidos", () => {
  assert.equal(precioConExtras(18.5), 18.5);
  assert.equal(precioConExtras(18.5, extras, ["queso"]), 22.5);
  assert.equal(precioConExtras(18.5, extras, ["queso", "tocino", "salsa"]), 28);
  assert.equal(precioConExtras(18.5, extras, ["no-existe"]), 18.5);
  assert.equal(precioConExtras(0.1, [{ id: "a", precio: 0.2 }], ["a"]), 0.3);
});

test("subtotal del carrito con cantidades", () => {
  assert.equal(subtotalCarrito([]), 0);
  assert.equal(subtotalCarrito([{ precio: 22.5, cantidad: 2 }, { precio: 12, cantidad: 1 }]), 57);
  assert.equal(subtotalCarrito([{ precio: 0.1, cantidad: 3 }]), 0.3);
});

test("cupones: porcentaje, monto fijo y envío gratis", () => {
  assert.equal(descuentoCupon(null, 50), 0);
  assert.equal(descuentoCupon({ tipo: "porcentaje", descuento: 20 }, 57), 11.4);
  assert.equal(descuentoCupon({ tipo: "monto_fijo", descuento: 5 }, 57), 5);
  // El monto fijo no deja el subtotal en negativo.
  assert.equal(descuentoCupon({ tipo: "monto_fijo", descuento: 5 }, 3), 3);
  // El envío gratis no descuenta platos.
  assert.equal(descuentoCupon({ tipo: "envio_gratis", descuento: 100 }, 57), 0);
  assert.equal(descuentoCupon({ tipo: "otro", descuento: 9 }, 57), 0);
});

test("envío: tarifa del local, 0 al retirar o con envío gratis", () => {
  assert.equal(envioACobrar(7, "delivery", null), 7);
  assert.equal(envioACobrar(7, "retiro", null), 0);
  assert.equal(envioACobrar(7, "delivery", { tipo: "envio_gratis", descuento: 100 }), 0);
  assert.equal(envioACobrar(-2, "delivery", null), 0);
});

test("resumen del carrito con extras y cupón", () => {
  const items = [
    { precio: precioConExtras(18.5, extras, ["queso"]), cantidad: 2 }, // 45
    { precio: 12, cantidad: 1 },
  ];
  assert.deepEqual(resumenCarrito({ items, envioBase: 5, tipoServicio: "delivery" }), { subtotal: 57, descuento: 0, envio: 5, total: 62 });
  assert.deepEqual(resumenCarrito({ items, cupon: { tipo: "porcentaje", descuento: 20 }, envioBase: 5, tipoServicio: "delivery" }), {
    subtotal: 57,
    descuento: 11.4,
    envio: 5,
    total: 50.6,
  });
  assert.deepEqual(resumenCarrito({ items, cupon: { tipo: "envio_gratis", descuento: 100 }, envioBase: 5, tipoServicio: "delivery" }).total, 57);
  assert.deepEqual(resumenCarrito({ items, cupon: { tipo: "monto_fijo", descuento: 5 }, envioBase: 5, tipoServicio: "retiro" }).total, 52);
});

test("redondeo a centavos", () => {
  assert.equal(redondear(0.1 + 0.2), 0.3);
  assert.equal(redondear(Number.NaN), 0);
});

test("id del carrito: mismos extras en cualquier orden van a la misma fila", async () => {
  const { idItemCarrito, limitarCantidad, MAX_CANTIDAD } = await import("../src/utils/carrito.ts");
  assert.equal(idItemCarrito(3, ["2", "1"]), idItemCarrito(3, ["1", "2"]));
  assert.notEqual(idItemCarrito(3, ["1"]), idItemCarrito(3, []));
  assert.notEqual(idItemCarrito(3, [], "sin cebolla"), idItemCarrito(3, []));
  assert.equal(idItemCarrito(3, [], " Sin  Cebolla "), idItemCarrito(3, [], "sin cebolla"));
  assert.deepEqual([limitarCantidad(0), limitarCantidad(2.4), limitarCantidad(80)], [1, 2, MAX_CANTIDAD]);
});
