// Comprueba que las columnas que usan las consultas con alias existan en el esquema.
const { test } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const raiz = path.join(__dirname, "..");
const esquema = fs
  .readdirSync(path.join(raiz, "migrations"))
  .filter((f) => f.endsWith(".sql"))
  .sort()
  .map((f) => fs.readFileSync(path.join(raiz, "migrations", f), "utf8"))
  .join("\n");

/** Columnas de una tabla: las del CREATE TABLE más las de cada ALTER TABLE … ADD COLUMN. */
function columnas(tabla) {
  const cols = new Set();
  // Vale la última definición (una migración puede borrar y volver a crear la tabla).
  const crear = [...esquema.matchAll(new RegExp(`CREATE TABLE (?:IF NOT EXISTS )?${tabla} \\(([\\s\\S]*?)\\n\\);`, "gi"))].pop();
  if (crear) for (const l of crear[1].split("\n")) {
    const m = /^\s*([a-z_]+)\s+[A-Z]/.exec(l);
    if (m && !/^(PRIMARY|FOREIGN|UNIQUE|KEY|INDEX|CONSTRAINT)$/i.test(m[1])) cols.add(m[1]);
  }
  const alter = new RegExp(`ALTER TABLE ${tabla}([\\s\\S]*?);`, "gi");
  for (const a of esquema.matchAll(alter)) for (const m of a[1].matchAll(/ADD COLUMN\s+([a-z_]+)/gi)) cols.add(m[1]);
  return cols;
}

test("la consulta del detalle de pedido solo usa columnas que existen", () => {
  const server = fs.readFileSync(path.join(raiz, "server.js"), "utf8");
  const consulta = /app\.get\("\/api\/pedidos\/:id"[\s\S]*?`([\s\S]*?)`/.exec(server)[1];
  const alias = { r: "restaurantes", rep: "repartidores", d: "direcciones", p: "pedidos" };
  for (const [, a, col] of consulta.matchAll(/\b(r|rep|d|p)\.([a-z_]+)/g)) {
    assert.ok(columnas(alias[a]).has(col), `${alias[a]}.${col} no existe en el esquema`);
  }
});

test("los INSERT de direcciones y pedidos usan columnas que existen", () => {
  const archivos = ["server.js", ...fs.readdirSync(path.join(raiz, "routes")).map((f) => path.join("routes", f))];
  const server = archivos.map((f) => fs.readFileSync(path.join(raiz, f), "utf8")).join("\n");
  for (const tabla of ["direcciones", "detalle_pedido", "favoritos", "metodos_pago"]) {
    const re = new RegExp(`INSERT (?:IGNORE )?INTO ${tabla} \\(([^)]*)\\)`, "g");
    for (const [, lista] of server.matchAll(re)) {
      for (const col of lista.split(",").map((c) => c.trim())) {
        assert.ok(columnas(tabla).has(col), `${tabla}.${col} no existe en el esquema`);
      }
    }
  }
});
