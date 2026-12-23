const express = require("express");
const { requireAuth } = require("../auth");

// Reclamos de pedido (con su estado: recibido → en revisión → resuelto) y preferencias de la cuenta.
// El usuario siempre sale del token (req.userId).
const MOTIVOS = ["faltante", "equivocado", "demora", "calidad", "cobro", "otro"];
const PREFERENCIAS = ["notif_pedidos", "notif_promos", "vibracion", "reducir_animaciones"];
const PREF_DEFECTO = { notif_pedidos: true, notif_promos: true, vibracion: true, reducir_animaciones: false };

function createSoporteRouter(pool) {
  const router = express.Router();
  const ok = (fn) => async (req, res) => {
    try {
      await fn(req, res);
    } catch (e) {
      console.error(e);
      res.status(500).json({ success: false, message: "Error en el servidor" });
    }
  };

  // --- Reclamos ---
  router.get("/reclamos", requireAuth, ok(async (req, res) => {
    const [rows] = await pool.query(
      `SELECT r.id, r.pedido_id, r.motivo, r.detalle, r.estado, r.respuesta, r.fecha_creado, r.fecha_actualizado,
              p.codigo_seguimiento, rs.nombre AS restaurante_nombre
         FROM reclamos r
         LEFT JOIN pedidos p ON p.id = r.pedido_id
         LEFT JOIN restaurantes rs ON rs.id = p.restaurante_id
        WHERE r.usuario_id = ? ORDER BY r.fecha_creado DESC, r.id DESC`,
      [req.userId],
    );
    res.json(rows);
  }));

  router.post("/reclamos", requireAuth, ok(async (req, res) => {
    const { pedido_id, motivo, detalle } = req.body || {};
    const texto = typeof detalle === "string" ? detalle.trim() : "";
    if (!MOTIVOS.includes(motivo)) return res.status(400).json({ success: false, message: "Elige el motivo del reclamo." });
    if (texto.length < 10) return res.status(400).json({ success: false, message: "Cuéntanos qué pasó (al menos 10 letras)." });
    if (texto.length > 1000) return res.status(400).json({ success: false, message: "El detalle es muy largo (máximo 1000 letras)." });
    let pedido = null;
    if (pedido_id !== undefined && pedido_id !== null && pedido_id !== "") {
      const [p] = await pool.query("SELECT id FROM pedidos WHERE id = ? AND usuario_id = ?", [pedido_id, req.userId]);
      if (!p.length) return res.status(404).json({ success: false, message: "Ese pedido no es tuyo." });
      pedido = p[0].id;
    }
    const [r] = await pool.query(
      "INSERT INTO reclamos (usuario_id, pedido_id, motivo, detalle) VALUES (?, ?, ?, ?)",
      [req.userId, pedido, motivo, texto],
    );
    await pool.query(
      "INSERT INTO notificaciones (usuario_id, titulo, mensaje) VALUES (?, ?, ?)",
      [req.userId, "Recibimos tu reclamo", `Tu reclamo #${r.insertId} está en la fila de soporte. Te avisamos cuando lo revisemos.`],
    );
    res.status(201).json({ success: true, id: r.insertId });
  }));

  // --- Preferencias ---
  router.get("/preferencias", requireAuth, ok(async (req, res) => {
    const [rows] = await pool.query(`SELECT ${PREFERENCIAS.join(", ")} FROM preferencias_usuario WHERE usuario_id = ?`, [req.userId]);
    const fila = rows[0] || {};
    const prefs = {};
    for (const k of PREFERENCIAS) prefs[k] = fila[k] === undefined ? PREF_DEFECTO[k] : !!fila[k];
    res.json(prefs);
  }));

  router.put("/preferencias", requireAuth, ok(async (req, res) => {
    const cuerpo = req.body || {};
    const claves = Object.keys(cuerpo).filter((k) => PREFERENCIAS.includes(k));
    if (!claves.length || claves.some((k) => typeof cuerpo[k] !== "boolean")) {
      return res.status(400).json({ success: false, message: "Preferencias no válidas." });
    }
    const valores = PREFERENCIAS.map((k) => (k in cuerpo ? cuerpo[k] : PREF_DEFECTO[k]));
    await pool.query(
      `INSERT INTO preferencias_usuario (usuario_id, ${PREFERENCIAS.join(", ")}) VALUES (?, ${PREFERENCIAS.map(() => "?").join(", ")})
       ON DUPLICATE KEY UPDATE ${claves.map((k) => `${k} = VALUES(${k})`).join(", ")}`,
      [req.userId, ...valores],
    );
    res.json({ success: true });
  }));

  return router;
}

module.exports = { createSoporteRouter, MOTIVOS, PREFERENCIAS };
