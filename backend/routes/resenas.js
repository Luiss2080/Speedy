const express = require("express");
const { requireAuth } = require("../auth");

const estrellasValidas = (n) => Number.isInteger(n) && n >= 1 && n <= 5;

// Calificar un pedido entregado: solo el dueño, una vez, de 1 a 5 estrellas con comentario opcional.
function createResenasRouter(pool) {
  const router = express.Router();

  router.post("/pedidos/:id/resena", requireAuth, async (req, res) => {
    try {
      const b = req.body || {};
      const estrellas = Number(b.estrellas);
      const estrellasRepartidor = b.estrellas_repartidor == null ? null : Number(b.estrellas_repartidor);
      if (!estrellasValidas(estrellas)) return res.status(400).json({ success: false, message: "Elige de 1 a 5 estrellas." });
      if (estrellasRepartidor !== null && !estrellasValidas(estrellasRepartidor)) {
        return res.status(400).json({ success: false, message: "Elige de 1 a 5 estrellas para el repartidor." });
      }
      const comentario = typeof b.comentario === "string" ? b.comentario.trim().slice(0, 500) : "";

      const [rows] = await pool.query("SELECT id, usuario_id, restaurante_id, repartidor_id, estado FROM pedidos WHERE id = ?", [req.params.id]);
      const p = rows[0];
      if (!p) return res.status(404).json({ success: false, message: "Pedido no encontrado." });
      if (p.usuario_id !== req.userId) return res.status(403).json({ success: false, message: "Este pedido no es tuyo." });
      if (p.estado !== "entregado") return res.status(409).json({ success: false, message: "Solo puedes calificar pedidos entregados." });
      const [ya] = await pool.query("SELECT id FROM resenas WHERE pedido_id = ?", [p.id]);
      if (ya.length) return res.status(409).json({ success: false, message: "Ya calificaste este pedido." });

      await pool.query(
        `INSERT INTO resenas (pedido_id, usuario_id, restaurante_id, repartidor_id, calificacion_restaurante, comentario_restaurante, calificacion_repartidor)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [p.id, req.userId, p.restaurante_id, p.repartidor_id, estrellas, comentario || null, p.repartidor_id ? estrellasRepartidor : null],
      );
      // La calificación del restaurante pasa a ser el promedio de sus reseñas.
      await pool.query(
        "UPDATE restaurantes SET calificacion = (SELECT ROUND(AVG(calificacion_restaurante), 1) FROM resenas WHERE restaurante_id = ?) WHERE id = ?",
        [p.restaurante_id, p.restaurante_id],
      );
      if (p.repartidor_id && estrellasRepartidor) {
        await pool.query(
          "UPDATE repartidores SET calificacion_promedio = (SELECT ROUND(AVG(calificacion_repartidor), 1) FROM resenas WHERE repartidor_id = ? AND calificacion_repartidor IS NOT NULL) WHERE id = ?",
          [p.repartidor_id, p.repartidor_id],
        );
      }
      res.status(201).json({ success: true });
    } catch (e) {
      console.error(e);
      res.status(500).json({ success: false, message: "No se pudo guardar la calificación." });
    }
  });

  return router;
}

module.exports = { createResenasRouter };
