const express = require("express");
const { requireAuth } = require("../auth");

// Estados en los que un pedido sin repartidor se puede aceptar (el restaurante puede estar cocinándolo).
const ACEPTABLES = ["pendiente", "confirmado", "preparando", "listo_recojo"];

// Estados desde los que el repartidor puede pasar al siguiente.
const SIGUIENTE = {
  confirmado: "en_camino",
  preparando: "en_camino",
  listo_recojo: "en_camino",
  en_camino: "entregado",
};

// Acciones del repartidor sobre un pedido. `pool` es el de mysql2/promise (inyectable en pruebas).
function createPedidosRepartidorRouter(pool) {
  const router = express.Router();

  async function repartidorDe(usuarioId) {
    const [rows] = await pool.query("SELECT id FROM repartidores WHERE usuario_id = ?", [usuarioId]);
    return rows[0]?.id ?? null;
  }

  async function pedido(id) {
    const [rows] = await pool.query("SELECT id, estado, conductor_id, repartidor_id FROM pedidos WHERE id = ?", [id]);
    return rows[0] ?? null;
  }

  // El repartidor toma un pedido pendiente que no tenga otro repartidor.
  router.put("/pedidos/:id/aceptar", requireAuth, async (req, res) => {
    try {
      const yo = await repartidorDe(req.userId);
      if (!yo) return res.status(403).json({ success: false, message: "Tu cuenta no es de repartidor." });
      const p = await pedido(req.params.id);
      if (!p) return res.status(404).json({ success: false, message: "Pedido no encontrado." });
      if (!ACEPTABLES.includes(p.estado)) {
        return res.status(409).json({ success: false, message: "Este pedido ya no está disponible." });
      }
      // conductor_id es la sugerencia automática al crear el pedido; repartidor_id es quien lo aceptó.
      if (p.repartidor_id && p.repartidor_id !== yo) {
        return res.status(409).json({ success: false, message: "Otro repartidor ya tomó este pedido." });
      }
      // Si la cocina ya empezó (preparando / listo_recojo) se respeta su estado; si no, queda confirmado.
      const estado = p.estado === "pendiente" ? "confirmado" : p.estado;
      await pool.query(
        "UPDATE pedidos SET repartidor_id = ?, conductor_id = ?, estado = ? WHERE id = ? AND (repartidor_id IS NULL OR repartidor_id = ?)",
        [yo, yo, estado, p.id, yo],
      );
      await pool.query("UPDATE repartidores SET estado = 'ocupado' WHERE id = ?", [yo]);
      res.json({ success: true, id: p.id, estado });
    } catch (e) {
      res.status(500).json({ success: false, message: "No se pudo aceptar el pedido." });
    }
  });

  // Avanza el pedido: a «en_camino» al recogerlo y a «entregado» al entregarlo.
  router.put("/pedidos/:id/estado", requireAuth, async (req, res) => {
    try {
      const { estado } = req.body || {};
      const yo = await repartidorDe(req.userId);
      if (!yo) return res.status(403).json({ success: false, message: "Tu cuenta no es de repartidor." });
      const p = await pedido(req.params.id);
      if (!p) return res.status(404).json({ success: false, message: "Pedido no encontrado." });
      if (p.repartidor_id !== yo) return res.status(403).json({ success: false, message: "Este pedido no es tuyo." });
      if (SIGUIENTE[p.estado] !== estado) {
        return res.status(409).json({ success: false, message: `No se puede pasar de ${p.estado} a ${estado}.` });
      }
      if (estado === "entregado") {
        await pool.query("UPDATE pedidos SET estado = 'entregado', fecha_entrega_real = NOW() WHERE id = ?", [p.id]);
        await pool.query("UPDATE repartidores SET estado = 'disponible' WHERE id = ?", [yo]);
      } else {
        await pool.query("UPDATE pedidos SET estado = ? WHERE id = ?", [estado, p.id]);
      }
      res.json({ success: true, id: p.id, estado });
    } catch (e) {
      res.status(500).json({ success: false, message: "No se pudo actualizar el pedido." });
    }
  });

  return router;
}

module.exports = { createPedidosRepartidorRouter, SIGUIENTE, ACEPTABLES };
