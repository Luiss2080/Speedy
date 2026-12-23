import assert from "node:assert/strict";
import { test } from "node:test";

import { formatoMonto } from "../src/tema/tokens.ts";
import { metodoPagoTarjeta, nombreClase, textoTarjeta } from "../src/utils/tarjetas.ts";

test("dinero en bolivianos con dos decimales", () => {
  assert.equal(formatoMonto(12.5), "Bs 12.50");
  assert.equal(formatoMonto(0), "Bs 0.00");
  assert.equal(formatoMonto(1234.567), "Bs 1234.57");
  assert.equal(formatoMonto(-0.5), "-Bs 0.50");
  assert.equal(formatoMonto(-0.001), "Bs 0.00");
  assert.equal(formatoMonto(Number.NaN), "Bs 0.00");
  assert.equal(formatoMonto(3, "$"), "$ 3.00");
});

test("tarjetas: tipo genérico y 4 últimos números, sin red de pago", () => {
  assert.equal(nombreClase("credito"), "Crédito");
  assert.equal(nombreClase("debito"), "Débito");
  assert.equal(nombreClase(undefined), "Crédito");
  assert.equal(textoTarjeta({ clase: "debito", ultimos_digitos: "1881" }), "Débito •••• 1881");
  assert.equal(metodoPagoTarjeta({ clase: "credito", ultimos_digitos: "4242" }), "Tarjeta de crédito 4242");
});
