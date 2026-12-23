const express = require("express");
const { avisarCambioPedido } = require("../notificar");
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

/**
 * Por qué el repartidor no puede pasar el pedido `p` a `estado` (null si puede).
 * En los locales con encargado (restaurantes.propietario_id) solo se recoge cuando la cocina
 * marcó «listo para recoger»; en los que no tienen, se puede recoger mientras se prepara.
 */
function motivoRechazo(p, estado) {
  if (SIGUIENTE[p.estado] !== estado) return `No se puede pasar de ${p.estado} a ${estado}.`;
  if (estado === "en_camino" && Number(p.con_cocina) === 1 && p.estado !== "listo_recojo") {
    return "La cocina todavía no marcó el pedido como listo para recoger.";
  }
  return null;
}

// Acciones del repartidor sobre un pedido. `pool` es el de mysql2/promise (inyectable en pruebas).
function createPedidosRepartidorRouter(pool) {
  const router = express.Router();

  async function repartidorDe(usuarioId) {
    const [rows] = await pool.query("SELECT id FROM repartidores WHERE usuario_id = ?", [usuarioId]);
    return rows[0]?.id ?? null;
  }

  async function pedido(id) {
    const [rows] = await pool.query(
      `SELECT p.id, p.estado, p.conductor_id, p.repartidor_id, (r.propietario_id IS NOT NULL) AS con_cocina
         FROM pedidos p LEFT JOIN restaurantes r ON r.id = p.restaurante_id
        WHERE p.id = ?`,
      [id],
    );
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
      // El WHERE repite las condiciones: si otro repartidor lo tomó en el mismo instante, no se cambia nada.
      const [r] = await pool.query(
        "UPDATE pedidos SET repartidor_id = ?, conductor_id = ?, estado = ? WHERE id = ? AND estado = ? AND (repartidor_id IS NULL OR repartidor_id = ?)",
        [yo, yo, estado, p.id, p.estado, yo],
      );
      if (!r || !r.affectedRows) {
        return res.status(409).json({ success: false, message: "Otro repartidor ya tomó este pedido." });
      }
      await pool.query("UPDATE repartidores SET estado = 'ocupado' WHERE id = ?", [yo]);
      await avisarCambioPedido(pool, p.id, "confirmado");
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
      const motivo = motivoRechazo(p, estado);
      if (motivo) return res.status(409).json({ success: false, message: motivo });
      // Solo cambia si el pedido sigue en el estado leído (la cocina pudo cancelarlo mientras tanto).
      const [r] =
        estado === "entregado"
          ? await pool.query("UPDATE pedidos SET estado = 'entregado', fecha_entrega_real = NOW() WHERE id = ? AND estado = ?", [p.id, p.estado])
          : await pool.query("UPDATE pedidos SET estado = ? WHERE id = ? AND estado = ?", [estado, p.id, p.estado]);
      if (!r || !r.affectedRows) return res.status(409).json({ success: false, message: "El pedido cambió mientras tanto. Vuelve a cargarlo." });
      if (estado === "entregado") await pool.query("UPDATE repartidores SET estado = 'disponible' WHERE id = ?", [yo]);
      await avisarCambioPedido(pool, p.id, estado);
      res.json({ success: true, id: p.id, estado });
    } catch (e) {
      res.status(500).json({ success: false, message: "No se pudo actualizar el pedido." });
    }
  });

  return router;
}

module.exports = { createPedidosRepartidorRouter, SIGUIENTE, ACEPTABLES, motivoRechazo };
