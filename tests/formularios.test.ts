import assert from "node:assert/strict";
import { test } from "node:test";

import { faltaParaPedir, validarDireccion, validarLogin, validarPerfil } from "../src/utils/formularios.ts";
import { reglasClave, validarCambioClave, validarRegistro } from "../src/utils/reglasClave.ts";
import { digitosValidos } from "../src/utils/tarjetas.ts";

test("login: usuario y contraseña", () => {
  assert.deepEqual(validarLogin("cliente@gmail.com", "Speedy2026"), {});
  assert.equal(validarLogin("  ", "Speedy2026").usuario, "Escribe tu usuario o correo.");
  assert.equal(validarLogin("ana", "").clave, "Escribe tu contraseña.");
  assert.match(validarLogin("ana", "123").clave ?? "", /al menos 4/);
});

test("registro: nombre, correo, contraseña con letras y números, y confirmación", () => {
  assert.deepEqual(validarRegistro("Ana", "ana@correo.com", "Speedy2026", "Speedy2026"), {});
  const e = validarRegistro("A", "ana@correo", "corta1", "otra");
  assert.ok(e.nombre && e.email && e.clave && e.confirmar);
  assert.match(validarRegistro("Ana", "ana@correo.com", "solamenteletras", "solamenteletras").clave ?? "", /número/);
});

test("cambio de contraseña: reglas y confirmación", () => {
  assert.ok(reglasClave("Speedy2027", "Speedy2026").every((r) => r.cumple));
  assert.equal(reglasClave("Speedy2026", "Speedy2026").find((r) => !r.cumple)?.texto, "Distinta de la actual");
  assert.deepEqual(validarCambioClave("Speedy2026", "Nueva2027x", "Nueva2027x"), {});
  assert.equal(validarCambioClave("Speedy2026", "Nueva2027x", "Nueva2027").confirmar, "Las contraseñas no coinciden.");
});

test("perfil: nombre, correo y teléfono opcional", () => {
  assert.deepEqual(validarPerfil("Ana Cliente", "cliente@gmail.com"), {});
  assert.deepEqual(validarPerfil("Ana Cliente", "cliente@gmail.com", "70012345"), {});
  assert.ok(validarPerfil("Ana", "cliente@gmail.com", "12").telefono);
  assert.ok(validarPerfil("Ana", "cliente@gmail.com", "70a12345").telefono);
  assert.ok(validarPerfil("", "sin-arroba").nombre);
  assert.ok(validarPerfil("", "sin-arroba").email);
});

test("dirección: nombre y calle con número", () => {
  assert.deepEqual(validarDireccion("Casa", "Av. América 1234"), {});
  assert.ok(validarDireccion("", "Av. América 1234").titulo);
  assert.ok(validarDireccion("Casa", "Av").direccion);
});

test("tarjeta: solo los 4 últimos números", () => {
  assert.equal(digitosValidos("4242"), true);
  assert.equal(digitosValidos("424"), false);
  assert.equal(digitosValidos("4242424242424242"), false);
  assert.equal(digitosValidos("42a2"), false);
});

test("qué falta para confirmar el pedido", () => {
  const listo = { cantidad: 2, tipoServicio: "delivery", direccion: { id: 1 }, metodoPago: "Efectivo", tarjeta: null };
  assert.equal(faltaParaPedir(listo), null);
  assert.equal(faltaParaPedir({ ...listo, cantidad: 0 }), "Tu carrito está vacío.");
  assert.match(faltaParaPedir({ ...listo, direccion: null }) ?? "", /dirección/);
  assert.equal(faltaParaPedir({ ...listo, tipoServicio: "retiro", direccion: null }), null);
  assert.match(faltaParaPedir({ ...listo, metodoPago: "Tarjeta" }) ?? "", /tarjeta/);
  assert.equal(faltaParaPedir({ ...listo, metodoPago: "Tarjeta", tarjeta: { id: 1 } }), null);
});

test("cada rol entra a su parte de la app", async () => {
  const { destinoPorRol } = await import("../src/utils/formularios.ts");
  assert.equal(destinoPorRol("cliente"), "/(client-tabs)/inicio");
  assert.equal(destinoPorRol("repartidor"), "/(driver-tabs)/");
  assert.equal(destinoPorRol("restaurante"), "/(restaurante-tabs)/cocina");
  assert.equal(destinoPorRol("soporte"), "/(soporte-tabs)/bandeja");
  assert.equal(destinoPorRol(undefined), "/(client-tabs)/inicio");
});
