// Evita que vuelvan a aparecer marcas reales en los datos de ejemplo y en la app.
const { test } = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");

const RAIZ = path.join(__dirname, "..", "..");
const CARPETAS = ["backend/migrations", "database", "src", "app"];
const ARCHIVOS_SUELTOS = ["backend/backup.sql", "backend/seed_missing_products.js", "backend/seed_desayunos.js"];
// La migración 012 menciona los nombres viejos a propósito, para renombrarlos.
const EXCLUIDOS = new Set(["012_renombrar_marcas.sql"]);

const MARCAS = [
  "Burger King", "Whopper", "McDonald", "Big Mac", "McFlurry", "McNugget", "Pizza Hut", "Papa John",
  "KFC", "Twister", "Starbucks", "Frappuccino", "Dunkin", "Munchkin", "Bembos", "Chilis", "Chili's",
  "Freshii", "Pardos", "Seven Soup", "La Bistecca", "Gelarti", "Edo Sushi", "Coca-Cola", "Coca Cola",
  "Pepsi", "7Up", "Inka Cola", "Inca Kola", "Oreo", "PedidosYa", "Rappi", "Uber Eats",
  // Redes y pasarelas de pago: las tarjetas solo dicen «Crédito» o «Débito».
  "Visa", "Mastercard", "Master Card", "Amex", "American Express", "Diners", "Maestro", "Stripe", "Culqi", "PayPal", "Apple Pay", "Google Pay",
];
const HOSTS = ["upload.wikimedia.org", "pbs.twimg.com", "media-cdn.tripadvisor.com", "i.imgur.com"];

function listar(dir) {
  const abs = path.join(RAIZ, dir);
  if (!fs.existsSync(abs)) return [];
  return fs.readdirSync(abs, { withFileTypes: true }).flatMap((e) => {
    const rel = path.join(dir, e.name);
    if (e.isDirectory()) return listar(rel);
    return /\.(sql|js|ts|tsx)$/.test(e.name) && !EXCLUIDOS.has(e.name) ? [rel] : [];
  });
}

test("los datos y pantallas no usan marcas ni logos reales", () => {
  const archivos = [...CARPETAS.flatMap(listar), ...ARCHIVOS_SUELTOS.filter((f) => fs.existsSync(path.join(RAIZ, f)))];
  assert.ok(archivos.length > 20, "se esperaban archivos para revisar");
  const hallazgos = [];
  for (const rel of archivos) {
    const texto = fs.readFileSync(path.join(RAIZ, rel), "utf8");
    for (const m of [...MARCAS, ...HOSTS]) {
      const re = new RegExp(`\\b${m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i");
      if (re.test(texto)) hallazgos.push(`${rel}: ${m}`);
    }
  }
  assert.deepStrictEqual(hallazgos, []);
});
