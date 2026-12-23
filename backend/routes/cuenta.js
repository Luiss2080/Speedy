const express = require("express");
const { requireAuth } = require("../auth");

// Tipos de tarjeta que se guardan. No se guarda la red de pago ni el número completo.
const CLASES_TARJETA = ["credito", "debito"];
const TARJETAS_SQL = "SELECT id, clase, ultimos_digitos, fecha_agregado FROM metodos_pago WHERE usuario_id = ? ORDER BY id";

// Datos de la cuenta del usuario conectado: favoritos, notificaciones, direcciones y tarjetas.
// El usuario siempre sale del token (req.userId), nunca del cuerpo ni de la URL.
function createCuentaRouter(pool) {
  const router = express.Router();
  const ok = (fn) => async (req, res) => {
    try {
      await fn(req, res);
    } catch (e) {
      console.error(e);
      res.status(500).json({ success: false, message: "Error en el servidor" });
    }
  };
  const idValido = (v) => Number.isInteger(Number(v)) && Number(v) > 0;

  // --- Favoritos ---
  router.get("/favoritos", requireAuth, ok(async (req, res) => {
    const [rows] = await pool.query(
      `SELECT p.id, p.nombre, p.imagen, p.precio, p.descripcion
         FROM favoritos f JOIN productos p ON f.producto_id = p.id
        WHERE f.usuario_id = ? ORDER BY f.fecha_agregado DESC`,
      [req.userId],
    );
    res.json(rows);
  }));

  router.post("/favoritos", requireAuth, ok(async (req, res) => {
    const { producto_id } = req.body || {};
    if (!idValido(producto_id)) return res.status(400).json({ success: false, message: "Falta el producto" });
    await pool.query("INSERT IGNORE INTO favoritos (usuario_id, producto_id) VALUES (?, ?)", [req.userId, producto_id]);
    res.json({ success: true });
  }));

  router.delete("/favoritos/:producto_id", requireAuth, ok(async (req, res) => {
    await pool.query("DELETE FROM favoritos WHERE usuario_id = ? AND producto_id = ?", [req.userId, req.params.producto_id]);
    res.json({ success: true });
  }));

  // --- Notificaciones ---
  router.get("/notificaciones", requireAuth, ok(async (req, res) => {
    const [rows] = await pool.query("SELECT * FROM notificaciones WHERE usuario_id = ? ORDER BY fecha DESC", [req.userId]);
    res.json(rows);
  }));

  router.put("/notificaciones/leidas", requireAuth, ok(async (req, res) => {
    await pool.query("UPDATE notificaciones SET leido = TRUE WHERE usuario_id = ?", [req.userId]);
    res.json({ success: true });
  }));

  router.put("/notificaciones/:id/leida", requireAuth, ok(async (req, res) => {
    if (!idValido(req.params.id)) return res.status(400).json({ success: false, message: "Id no válido" });
    const leido = req.body?.leido === false ? false : true;
    await pool.query("UPDATE notificaciones SET leido = ? WHERE id = ? AND usuario_id = ?", [leido, req.params.id, req.userId]);
    res.json({ success: true });
  }));

  router.delete("/notificaciones/:id", requireAuth, ok(async (req, res) => {
    if (!idValido(req.params.id)) return res.status(400).json({ success: false, message: "Id no válido" });
    await pool.query("DELETE FROM notificaciones WHERE id = ? AND usuario_id = ?", [req.params.id, req.userId]);
    res.json({ success: true });
  }));

  // Deshacer un borrado: vuelve a crear la notificación con sus mismos datos.
  router.post("/notificaciones/restaurar", requireAuth, ok(async (req, res) => {
    const { titulo, mensaje, fecha, leido } = req.body || {};
    if (typeof titulo !== "string" || !titulo.trim() || typeof mensaje !== "string") {
      return res.status(400).json({ success: false, message: "Faltan el título o el mensaje." });
    }
    const cuando = Number.isFinite(new Date(fecha).getTime()) ? new Date(fecha) : new Date();
    const [r] = await pool.query(
      "INSERT INTO notificaciones (usuario_id, titulo, mensaje, leido, fecha) VALUES (?, ?, ?, ?, ?)",
      [req.userId, titulo.trim().slice(0, 100), mensaje, !!leido, cuando],
    );
    res.status(201).json({ success: true, id: r.insertId });
  }));

  // --- Direcciones ---
  router.get("/direcciones", requireAuth, ok(async (req, res) => {
    const [rows] = await pool.query("SELECT *, calle_numero AS direccion FROM direcciones WHERE usuario_id = ? AND oculta = FALSE", [req.userId]);
    res.json(rows);
  }));

  router.post("/direcciones", requireAuth, ok(async (req, res) => {
    const { titulo, direccion, referencia } = req.body || {};
    if (!titulo || typeof direccion !== "string" || direccion.trim().length < 6) {
      return res.status(400).json({ success: false, message: "Faltan el nombre o la dirección." });
    }
    const [r] = await pool.query(
      "INSERT INTO direcciones (usuario_id, titulo, calle_numero, referencia) VALUES (?, ?, ?, ?)",
      [req.userId, String(titulo).trim(), direccion.trim(), referencia || null],
    );
    res.status(201).json({ success: true, id: r.insertId });
  }));

  // Borrar: se oculta (los pedidos viejos siguen mostrando a dónde se entregaron).
  router.delete("/direcciones/:id", requireAuth, ok(async (req, res) => {
    if (!idValido(req.params.id)) return res.status(400).json({ success: false, message: "Id no válido" });
    const [r] = await pool.query("UPDATE direcciones SET oculta = TRUE WHERE id = ? AND usuario_id = ? AND oculta = FALSE", [req.params.id, req.userId]);
    if (!r || !r.affectedRows) return res.status(404).json({ success: false, message: "Esa dirección no es tuya." });
    res.json({ success: true });
  }));

  // --- Tarjetas (solo el tipo, crédito o débito, y los 4 últimos números; nunca la red ni el número) ---
  router.get("/pagos", requireAuth, ok(async (req, res) => {
    const [rows] = await pool.query(TARJETAS_SQL, [req.userId]);
    res.json(rows);
  }));

  // Compatibilidad con /pagos/:usuario_id: solo el propio usuario.
  router.get("/pagos/:usuario_id", requireAuth, ok(async (req, res) => {
    if (Number(req.params.usuario_id) !== req.userId) return res.status(403).json({ success: false, message: "Prohibido" });
    const [rows] = await pool.query(TARJETAS_SQL, [req.userId]);
    res.json(rows);
  }));

  router.post("/pagos", requireAuth, ok(async (req, res) => {
    const { clase, ultimos_digitos } = req.body || {};
    if (!CLASES_TARJETA.includes(clase) || !/^\d{4}$/.test(String(ultimos_digitos || ""))) {
      return res.status(400).json({ success: false, message: "Elige crédito o débito y escribe los 4 últimos números." });
    }
    await pool.query("INSERT INTO metodos_pago (usuario_id, clase, ultimos_digitos) VALUES (?, ?, ?)", [req.userId, clase, ultimos_digitos]);
    res.status(201).json({ success: true });
  }));

  router.delete("/pagos/:id", requireAuth, ok(async (req, res) => {
    await pool.query("DELETE FROM metodos_pago WHERE id = ? AND usuario_id = ?", [req.params.id, req.userId]);
    res.json({ success: true });
  }));

  return router;
}

module.exports = { createCuentaRouter, CLASES_TARJETA };
