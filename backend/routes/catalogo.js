const express = require("express");

// Categorías de los platos, en el orden en que se muestran en Explorar.
// Cada plato guarda la suya en productos.categoria (migración 021); no se deduce por palabras.
const CATEGORIAS_PLATO = [
  "Hamburguesas", "Pizza", "Pollo", "Sopas", "Mexicana", "Japonesa", "Carnes", "Pastas",
  "Saludable", "Cafetería", "Bebidas", "Postres", "Acompañamientos", "Otros",
];

// Catálogo público de platos. `pool` es el de mysql2/promise (inyectable en pruebas).
function createCatalogoRouter(pool) {
  const router = express.Router();

  // Platos de todos los locales o de uno (?restaurante_id=), opcionalmente de una categoría (?categoria=).
  router.get("/productos", async (req, res) => {
    try {
      const filtros = [];
      const params = [];
      if (req.query.restaurante_id) {
        filtros.push("restaurante_id = ?");
        params.push(req.query.restaurante_id);
      }
      if (req.query.categoria) {
        const categoria = String(req.query.categoria);
        if (!CATEGORIAS_PLATO.includes(categoria)) {
          return res.status(400).json({ success: false, message: "Categoría desconocida." });
        }
        filtros.push("categoria = ?");
        params.push(categoria);
      }
      const where = filtros.length ? ` WHERE ${filtros.join(" AND ")}` : "";
      const [rows] = await pool.query(`SELECT * FROM productos${where} ORDER BY restaurante_id, orden_visual, id`, params);
      res.json(rows);
    } catch (e) {
      console.error(e);
      res.status(500).json({ success: false, message: "No se pudieron cargar los platos." });
    }
  });

  // Categorías que tienen al menos un plato, en el orden de CATEGORIAS_PLATO.
  router.get("/productos/categorias", async (req, res) => {
    try {
      const [rows] = await pool.query("SELECT categoria, COUNT(*) AS cantidad FROM productos GROUP BY categoria");
      const cantidad = new Map(rows.map((r) => [r.categoria, Number(r.cantidad)]));
      res.json(CATEGORIAS_PLATO.filter((c) => cantidad.has(c)).map((c) => ({ nombre: c, cantidad: cantidad.get(c) })));
    } catch (e) {
      console.error(e);
      res.status(500).json({ success: false, message: "No se pudieron cargar las categorías." });
    }
  });

  return router;
}

module.exports = { createCatalogoRouter, CATEGORIAS_PLATO };
