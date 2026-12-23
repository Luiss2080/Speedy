// Las claves de imagen que guarda la base deben existir en el mapa de imágenes de la app.
const { test } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const raiz = path.join(__dirname, "..", "..");
const mapa = fs.readFileSync(path.join(raiz, "src", "tema", "imagenes.ts"), "utf8");

for (const migracion of ["013_imagenes_locales.sql", "014_semillas_demo.sql", "017_catalogo_imagenes.sql", "023_portadas_categorias.sql"])
test(`cada clave «comida/…» de la migración ${migracion} está en el mapa y su archivo existe`, () => {
  const sql = fs.readFileSync(path.join(__dirname, "..", "migrations", migracion), "utf8");
  const claves = [...new Set([...sql.matchAll(/'(comida\/[a-z0-9-]+)'/g)].map((m) => m[1]))];
  assert.ok(claves.length >= 5);
  for (const clave of claves) {
    const m = new RegExp(`"${clave}": require\\("([^"]+)"\\)`).exec(mapa);
    assert.ok(m, `${clave} no está en src/tema/imagenes.ts`);
    const archivo = path.join(raiz, "src", "tema", m[1]);
    assert.ok(fs.existsSync(archivo), `${archivo} no existe`);
  }
});

test("todos los require del mapa apuntan a archivos que existen", () => {
  for (const [, ruta] of mapa.matchAll(/require\("([^"]+)"\)/g)) {
    assert.ok(fs.existsSync(path.join(raiz, "src", "tema", ruta)), `${ruta} no existe`);
  }
});
