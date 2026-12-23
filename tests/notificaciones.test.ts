import assert from "node:assert/strict";
import { test } from "node:test";

import { contarSinLeer, tipoNotificacion } from "../src/utils/notificaciones.ts";

test("tipo de notificación por su texto", () => {
  assert.equal(tipoNotificacion({ titulo: "Tu pedido va en camino", mensaje: "El repartidor salió" }), "pedido");
  assert.equal(tipoNotificacion({ titulo: "Oferta Especial", mensaje: "20% de descuento" }), "promo");
  assert.equal(tipoNotificacion({ titulo: "Recibimos tu reclamo", mensaje: "Sobre tu pedido" }), "reclamo");
  assert.equal(tipoNotificacion({ titulo: "Bienvenido a Speedy", mensaje: "Gracias por registrarte." }), "general");
});

test("sin leer: las promos no cuentan si están apagadas", () => {
  const l = [
    { id: 1, titulo: "Oferta", mensaje: "cupón", fecha: "", leido: 0 },
    { id: 2, titulo: "Pedido entregado", mensaje: "", fecha: "", leido: 0 },
    { id: 3, titulo: "Pedido", mensaje: "", fecha: "", leido: 1 },
  ];
  assert.equal(contarSinLeer(l), 2);
  assert.equal(contarSinLeer(l, false), 1);
});
