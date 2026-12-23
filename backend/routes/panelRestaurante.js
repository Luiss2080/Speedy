const express = require("express");
const { avisarCambioPedido } = require("../notificar");
const { requireAuth } = require("../auth");

// Pasos que da la cocina. «entregado» solo para pedidos de retiro en el local
// (los de delivery los entrega el repartidor).
const SIGUIENTE_COCINA = {
  pendiente: ["preparando", "cancelado"],
  confirmado: ["preparando", "cancelado"],
  preparando: ["listo_recojo"],
  listo_recojo: ["entregado"],
};

// Panel del restaurante: la cuenta con rol «restaurante» ve y avanza los pedidos de su local.
// `pool` es el de mysql2/promise (inyectable en pruebas).
function createPanelRestauranteRouter(pool) {
  const router = express.Router();

  async function miRestaurante(usuarioId) {
    const [rows] = await pool.query(
      "SELECT id, nombre, estado, imagen_portada, calificacion, direccion_texto FROM restaurantes WHERE propietario_id = ?",
      [usuarioId],
    );
    return rows[0] ?? null;
  }

  // Middleware: exige que la cuenta sea encargada de un restaurante.
  const conRestaurante = async (req, res, next) => {
    try {
      const r = await miRestaurante(req.userId);
      if (!r) return res.status(403).json({ success: false, message: "Tu cuenta no administra ningún restaurante." });
      req.restaurante = r;
      next();
    } catch (e) {
      res.status(500).json({ success: false, message: "Error al cargar el restaurante." });
    }
  };

  // Datos del local y cuántos pedidos hay en cada estado hoy.
  router.get("/restaurante/resumen", requireAuth, conRestaurante, async (req, res) => {
    try {
      const [conteo] = await pool.query(
        `SELECT estado, COUNT(*) AS cantidad, COALESCE(SUM(total_final), 0) AS monto
           FROM pedidos WHERE restaurante_id = ? AND DATE(fecha_creacion) = CURDATE() GROUP BY estado`,
        [req.restaurante.id],
      );
      res.json({ success: true, restaurante: req.restaurante, hoy: conteo });
    } catch (e) {
      res.status(500).json({ success: false, message: "Error al cargar el resumen." });
    }
  });

  // Pedidos del local, del más nuevo al más viejo, con sus platos. ?estado= filtra.
  router.get("/restaurante/pedidos", requireAuth, conRestaurante, async (req, res) => {
    try {
      const params = [req.restaurante.id];
      let filtro = "";
      if (req.query.estado) {
        filtro = " AND p.estado = ?";
        params.push(String(req.query.estado));
      }
      const [pedidos] = await pool.query(
        `SELECT p.id, p.codigo_seguimiento, p.estado, p.total_final, p.tipo_servicio, p.notas, p.metodo_pago, p.fecha_creacion,
                u.nombre AS cliente_nombre, rep.nombre AS repartidor_nombre
           FROM pedidos p
           JOIN usuarios u ON u.id = p.usuario_id
           LEFT JOIN repartidores rep ON rep.id = p.repartidor_id
          WHERE p.restaurante_id = ?${filtro}
          ORDER BY p.fecha_creacion DESC, p.id DESC
          LIMIT 100`,
        params,
      );
      if (pedidos.length) {
        const [items] = await pool.query(
          "SELECT pedido_id, cantidad, nombre_producto_snapshot AS nombre, extras_json, notas_item FROM detalle_pedido WHERE pedido_id IN (?)",
          [pedidos.map((p) => p.id)],
        );
        for (const p of pedidos) p.items = items.filter((i) => i.pedido_id === p.id);
      }
      res.json(pedidos);
    } catch (e) {
      res.status(500).json({ success: false, message: "Error al cargar los pedidos." });
    }
  });

  // Ventas del local: por día de los últimos 7 días y los platos más pedidos (sin pedidos cancelados).
  router.get("/restaurante/estadisticas", requireAuth, conRestaurante, async (req, res) => {
    try {
      const [dias] = await pool.query(
        `SELECT DATE_FORMAT(fecha_creacion, '%Y-%m-%d') AS dia, COUNT(*) AS pedidos, COALESCE(SUM(total_final), 0) AS monto
           FROM pedidos
          WHERE restaurante_id = ? AND estado <> 'cancelado' AND fecha_creacion >= CURDATE() - INTERVAL 6 DAY
          GROUP BY dia ORDER BY dia`,
        [req.restaurante.id],
      );
      const [platos] = await pool.query(
        `SELECT d.nombre_producto_snapshot AS nombre, SUM(d.cantidad) AS cantidad, SUM(d.cantidad * d.precio_unitario) AS monto
           FROM detalle_pedido d JOIN pedidos p ON p.id = d.pedido_id
          WHERE p.restaurante_id = ? AND p.estado <> 'cancelado'
          GROUP BY d.nombre_producto_snapshot ORDER BY cantidad DESC, monto DESC LIMIT 5`,
        [req.restaurante.id],
      );
      res.json({
        success: true,
        dias: dias.map((d) => ({ dia: d.dia, pedidos: Number(d.pedidos), monto: Number(d.monto) })),
        platos: platos.map((x) => ({ nombre: x.nombre, cantidad: Number(x.cantidad), monto: Number(x.monto) })),
      });
    } catch (e) {
      res.status(500).json({ success: false, message: "Error al cargar las estadísticas." });
    }
  });

  // Avanza un pedido del propio local: preparando → listo para recoger (o rechazarlo si sigue pendiente).
  router.put("/restaurante/pedidos/:id/estado", requireAuth, conRestaurante, async (req, res) => {
    try {
      const { estado } = req.body || {};
      const [rows] = await pool.query("SELECT id, estado, restaurante_id, tipo_servicio, repartidor_id FROM pedidos WHERE id = ?", [req.params.id]);
      const p = rows[0];
      if (!p) return res.status(404).json({ success: false, message: "Pedido no encontrado." });
      if (p.restaurante_id !== req.restaurante.id) return res.status(403).json({ success: false, message: "Este pedido no es de tu local." });
      const posibles = SIGUIENTE_COCINA[p.estado] || [];
      if (!posibles.includes(estado)) {
        return res.status(409).json({ success: false, message: `No se puede pasar de ${p.estado} a ${estado}.` });
      }
      if (estado === "entregado" && p.tipo_servicio !== "retiro") {
        return res.status(409).json({ success: false, message: "Los pedidos a domicilio los entrega el repartidor." });
      }
      // Solo cambia si sigue en el estado leído (el repartidor o el cliente pudieron moverlo mientras tanto).
      const [r] =
        estado === "entregado"
          ? await pool.query("UPDATE pedidos SET estado = 'entregado', fecha_entrega_real = NOW() WHERE id = ? AND estado = ?", [p.id, p.estado])
          : await pool.query("UPDATE pedidos SET estado = ? WHERE id = ? AND estado = ?", [estado, p.id, p.estado]);
      if (!r || !r.affectedRows) return res.status(409).json({ success: false, message: "El pedido cambió mientras tanto. Vuelve a cargarlo." });
      // Si el local rechaza un pedido que ya tenía repartidor, el repartidor queda libre otra vez.
      if (estado === "cancelado" && p.repartidor_id) {
        await pool.query("UPDATE repartidores SET estado = 'disponible' WHERE id = ?", [p.repartidor_id]);
      }
      await avisarCambioPedido(pool, p.id, estado);
      res.json({ success: true, id: p.id, estado });
    } catch (e) {
      res.status(500).json({ success: false, message: "No se pudo actualizar el pedido." });
    }
  });

  // Abrir o cerrar el local (cerrado no recibe pedidos nuevos).
  router.put("/restaurante/estado", requireAuth, conRestaurante, async (req, res) => {
    const { estado } = req.body || {};
    if (!["abierto", "cerrado"].includes(estado)) return res.status(400).json({ success: false, message: "Estado inválido." });
    try {
      await pool.query("UPDATE restaurantes SET estado = ? WHERE id = ?", [estado, req.restaurante.id]);
      res.json({ success: true, estado });
    } catch (e) {
      res.status(500).json({ success: false, message: "No se pudo cambiar el estado del local." });
    }
  });

  // Menú del local y marcar platos agotados / disponibles.
  router.get("/restaurante/productos", requireAuth, conRestaurante, async (req, res) => {
    try {
      const [rows] = await pool.query(
        "SELECT id, nombre, precio, imagen, categoria_interna, disponible FROM productos WHERE restaurante_id = ? ORDER BY categoria_interna, nombre",
        [req.restaurante.id],
      );
      res.json(rows);
    } catch (e) {
      res.status(500).json({ success: false, message: "Error al cargar el menú." });
    }
  });

  router.put("/restaurante/productos/:id", requireAuth, conRestaurante, async (req, res) => {
    const { disponible } = req.body || {};
    if (typeof disponible !== "boolean") return res.status(400).json({ success: false, message: "Falta «disponible»." });
    try {
      const [r] = await pool.query("UPDATE productos SET disponible = ? WHERE id = ? AND restaurante_id = ?", [
        disponible,
        req.params.id,
        req.restaurante.id,
      ]);
      if (!r.affectedRows) return res.status(404).json({ success: false, message: "Ese plato no es de tu local." });
      res.json({ success: true, id: Number(req.params.id), disponible });
    } catch (e) {
      res.status(500).json({ success: false, message: "No se pudo actualizar el plato." });
    }
  });

  return router;
}

module.exports = { createPanelRestauranteRouter, SIGUIENTE_COCINA };
