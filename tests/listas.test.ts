import assert from "node:assert/strict";
import { test } from "node:test";

import { agruparPorFecha, gastoPorMes, gastoPorRestaurante, grupoFecha, normalizar, resumenPedidos } from "../src/utils/listas.ts";

const ahora = new Date(2026, 11, 23, 15, 0).getTime();
const hace = (dias: number) => new Date(ahora - dias * 86400000).toISOString();

test("grupo de fecha: hoy, ayer, esta semana, este mes y antes", () => {
  assert.equal(grupoFecha(hace(0), ahora), "Hoy");
  assert.equal(grupoFecha(hace(1), ahora), "Ayer");
  assert.equal(grupoFecha(hace(4), ahora), "Esta semana");
  assert.equal(grupoFecha(hace(15), ahora), "Este mes");
  assert.equal(grupoFecha(hace(40), ahora), "Antes");
  assert.equal(grupoFecha("no es fecha", ahora), "Antes");
});

test("agrupa conservando el orden", () => {
  const g = agruparPorFecha([{ f: hace(0) }, { f: hace(0) }, { f: hace(1) }, { f: hace(40) }], (x) => x.f, ahora);
  assert.deepEqual(g.map((x) => [x.titulo, x.items.length]), [["Hoy", 2], ["Ayer", 1], ["Antes", 1]]);
});

test("buscar sin tildes", () => {
  assert.equal(normalizar("  Café GRANO "), "cafe grano");
});

const pedidos = [
  { id: 1, estado: "entregado", fecha_creacion: hace(1), total_final: "40.50", restaurante_nombre: "Café" },
  { id: 2, estado: "entregado", fecha_creacion: hace(3), total_final: 60, restaurante_nombre: "Parrilla" },
  { id: 3, estado: "cancelado", fecha_creacion: hace(2), total_final: 100, restaurante_nombre: "Parrilla" },
  { id: 4, estado: "en_camino", fecha_creacion: hace(70), total: 20, restaurante_nombre: "Sushi" },
];

test("gasto por mes: seis meses, sin cancelados", () => {
  const m = gastoPorMes(pedidos, 6, new Date(ahora));
  assert.equal(m.length, 6);
  assert.equal(m[5].etiqueta, "Dic");
  assert.equal(m[5].valor, 100.5);
  assert.equal(m[3].etiqueta, "Oct");
  assert.equal(m[3].valor, 20);
});

test("gasto por restaurante, con «Otros» al pasarse del máximo", () => {
  assert.deepEqual(gastoPorRestaurante(pedidos), [
    { etiqueta: "Parrilla", valor: 60 },
    { etiqueta: "Café", valor: 40.5 },
    { etiqueta: "Sushi", valor: 20 },
  ]);
  assert.deepEqual(gastoPorRestaurante(pedidos, 2).at(-1), { etiqueta: "Otros", valor: 60.5 });
});

test("resumen: pedidos, gastado, promedio y entregados", () => {
  assert.deepEqual(resumenPedidos(pedidos), { pedidos: 3, gastado: 120.5, promedio: 40.17, entregados: 2 });
  assert.deepEqual(resumenPedidos([]), { pedidos: 0, gastado: 0, promedio: 0, entregados: 0 });
});

test("últimos 7 días: rellena con cero y hoy al final", async () => {
  const { ultimos7Dias } = await import("../src/utils/listas.ts");
  const d = ultimos7Dias([{ dia: "2026-12-23", monto: 77 }, { dia: "2026-12-20", monto: 10 }], new Date(2026, 11, 23, 9));
  assert.deepEqual(d.map((x) => x.etiqueta), ["Jue", "Vie", "Sáb", "Dom", "Lun", "Mar", "Hoy"]);
  assert.deepEqual(d.map((x) => x.valor), [0, 0, 0, 10, 0, 0, 77]);
});
