const express = require("express");

// Cupones de la tabla `cupones`: activos y dentro de sus fechas. La respuesta de /validar mantiene
// la forma que usa la app ({ success, descuento, tipo, descripcion }).
const VIGENTES = `activo = TRUE AND (fecha_inicio IS NULL OR fecha_inicio <= NOW()) AND (fecha_expiracion IS NULL OR fecha_expiracion >= NOW())`;

const aCupon = (c) => ({
  codigo: c.codigo,
  descripcion: c.descripcion,
  tipo: c.tipo_descuento,
  descuento: Number(c.valor),
  pedido_minimo: Number(c.pedido_minimo) || 0,
  fecha_expiracion: c.fecha_expiracion ?? null,
});

function createCuponesRouter(pool) {
  const router = express.Router();

  router.get("/cupones", async (req, res) => {
    try {
      const [rows] = await pool.query(
        `SELECT codigo, descripcion, tipo_descuento, valor, pedido_minimo, fecha_expiracion FROM cupones WHERE ${VIGENTES} ORDER BY id`,
      );
      res.json(rows.map(aCupon));
    } catch (e) {
      console.error(e);
      res.status(500).json({ success: false, message: "No se pudieron cargar las promociones." });
    }
  });

  router.post("/cupones/validar", async (req, res) => {
    try {
      const codigo = String(req.body?.codigo || "").trim().toUpperCase();
      if (!/^[A-Z0-9]{3,20}$/.test(codigo)) return res.status(400).json({ success: false, message: "Escribe un código válido." });
      const [rows] = await pool.query(
        `SELECT codigo, descripcion, tipo_descuento, valor, pedido_minimo, fecha_expiracion FROM cupones WHERE codigo = ? AND ${VIGENTES}`,
        [codigo],
      );
      if (!rows.length) return res.status(404).json({ success: false, message: "Cupón no válido o expirado" });
      const c = aCupon(rows[0]);
      const subtotal = Number(req.body?.subtotal);
      if (Number.isFinite(subtotal) && subtotal < c.pedido_minimo) {
        return res.status(409).json({ success: false, message: `Este cupón es para pedidos desde Bs ${c.pedido_minimo.toFixed(2)}.` });
      }
      res.json({ success: true, ...c });
    } catch (e) {
      console.error(e);
      res.status(500).json({ success: false, message: "No se pudo validar el cupón." });
    }
  });

  return router;
}

module.exports = { createCuponesRouter };
