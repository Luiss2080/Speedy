const express = require("express");
const { verifyToken } = require("../auth");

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

const redondear = (n) => Math.round(n * 100) / 100;

/**
 * Busca un cupón vigente y revisa sus límites de uso para el usuario.
 * Devuelve { cupon } o { error, status } (400 inexistente o vencido, 409 ya usado o agotado).
 */
async function buscarCuponParaUsuario(q, codigoCrudo, usuarioId) {
  const codigo = String(codigoCrudo || "").trim().toUpperCase();
  if (!/^[A-Z0-9]{3,20}$/.test(codigo)) return { status: 400, error: "El cupón no es válido." };
  const [rows] = await q.query(
    `SELECT id, codigo, descripcion, tipo_descuento, valor, pedido_minimo, tope_reintegro, limite_usos_total, limite_usos_usuario
       FROM cupones WHERE codigo = ? AND ${VIGENTES}`,
    [codigo],
  );
  const c = rows[0];
  if (!c) return { status: 400, error: "Cupón no válido o expirado." };
  if (c.limite_usos_usuario) {
    const [[u]] = await q.query("SELECT COUNT(*) AS n FROM cupones_usuario WHERE cupon_id = ? AND usuario_id = ?", [c.id, usuarioId]);
    if (Number(u?.n) >= Number(c.limite_usos_usuario)) return { status: 409, error: `Ya usaste el cupón ${c.codigo}.` };
  }
  if (c.limite_usos_total) {
    const [[t]] = await q.query("SELECT COUNT(*) AS n FROM cupones_usuario WHERE cupon_id = ?", [c.id]);
    if (Number(t?.n) >= Number(c.limite_usos_total)) return { status: 409, error: `El cupón ${c.codigo} ya se agotó.` };
  }
  return { cupon: c };
}

/**
 * Descuento que calcula el servidor (nunca el que manda la app):
 * - porcentaje o monto fijo sobre los platos, con tope_reintegro si lo tiene y nunca más que el subtotal;
 * - envío gratis: se descuenta el envío que se cobra (0 en retiro).
 */
function calcularDescuento(c, subtotal, envio) {
  if (!c) return 0;
  const valor = Number(c.valor) || 0;
  if (c.tipo_descuento === "envio_gratis") return redondear(envio);
  let d = c.tipo_descuento === "porcentaje" ? (subtotal * valor) / 100 : valor;
  if (c.tope_reintegro !== null && c.tope_reintegro !== undefined && Number(c.tope_reintegro) > 0) d = Math.min(d, Number(c.tope_reintegro));
  return redondear(Math.min(Math.max(d, 0), subtotal));
}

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
      // Con sesión se avisa antes de pedir si ya usó el cupón o si se agotó (el pedido lo vuelve a revisar).
      const m = /^Bearer\s+(.+)$/i.exec(req.headers.authorization || "");
      const usuarioId = m ? verifyToken(m[1]) : null;
      if (usuarioId) {
        const r = await buscarCuponParaUsuario(pool, codigo, usuarioId);
        if (r.error) return res.status(r.status).json({ success: false, message: r.error });
      }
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

module.exports = { createCuponesRouter, buscarCuponParaUsuario, calcularDescuento };
