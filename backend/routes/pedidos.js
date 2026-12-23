const express = require("express");
const { requireAuth } = require("../auth");
const { ACEPTABLES } = require("./pedidosRepartidor");
const { buscarCuponParaUsuario, calcularDescuento } = require("./cupones");

const ESTADOS = ["pendiente", "confirmado", "preparando", "listo_recojo", "en_camino", "entregado", "cancelado"];

const DETALLE_SQL = `
  SELECT p.*,
         r.nombre AS restaurante_nombre,
         r.direccion_texto AS restaurante_direccion,
         r.latitud AS restaurante_lat,
         r.longitud AS restaurante_lon,
         (r.propietario_id IS NOT NULL) AS restaurante_con_cocina,
         rep.nombre AS repartidor_nombre,
         rep.telefono AS repartidor_telefono,
         rep.modelo_vehiculo AS repartidor_vehiculo,
         rep.latitud_actual AS repartidor_lat,
         rep.longitud_actual AS repartidor_lon,
         d.titulo AS direccion_entrega_titulo,
         d.calle_numero AS direccion_entrega_texto
    FROM pedidos p
    LEFT JOIN restaurantes r ON p.restaurante_id = r.id
    LEFT JOIN repartidores rep ON p.repartidor_id = rep.id
    LEFT JOIN direcciones d ON p.direccion_entrega_id = d.id
   WHERE p.id = ?`;

const redondear = (n) => Math.round(n * 100) / 100;

// Pedidos con token. El cliente ve los suyos; el repartidor ve los que aceptó y los pendientes libres.
function createPedidosRouter(pool) {
  const router = express.Router();

  async function repartidorDe(usuarioId) {
    const [rows] = await pool.query("SELECT id FROM repartidores WHERE usuario_id = ?", [usuarioId]);
    return rows[0]?.id ?? null;
  }

  // Crear: el usuario sale del token; nombres y restaurante de los platos se toman de la base.
  router.post("/pedidos", requireAuth, async (req, res) => {
    const b = req.body || {};
    const items = Array.isArray(b.items) ? b.items : [];
    const tipo = b.tipo_servicio === "retiro" ? "retiro" : "delivery";
    if (!Number(b.restaurante_id)) return res.status(400).json({ success: false, message: "Falta el restaurante." });
    if (!items.length || items.some((i) => !Number(i.producto_id) || !(Number(i.cantidad) > 0) || !(Number(i.precio) >= 0))) {
      return res.status(400).json({ success: false, message: "El carrito está vacío o tiene platos inválidos." });
    }
    if (tipo === "delivery" && !Number(b.direccion_entrega_id)) {
      return res.status(400).json({ success: false, message: "Elige la dirección de entrega." });
    }

    const cx = await pool.getConnection();
    try {
      const [rest] = await cx.query("SELECT id, nombre, costo_envio_base, estado FROM restaurantes WHERE id = ?", [b.restaurante_id]);
      if (!rest.length) return res.status(404).json({ success: false, message: "Restaurante no encontrado." });
      if (rest[0].estado && rest[0].estado !== "abierto") return res.status(409).json({ success: false, message: "El restaurante está cerrado." });

      const ids = items.map((i) => Number(i.producto_id));
      const [prods] = await cx.query("SELECT id, nombre, restaurante_id, disponible, precio FROM productos WHERE id IN (?)", [ids]);
      const porId = new Map(prods.map((p) => [p.id, p]));
      for (const id of ids) {
        const p = porId.get(id);
        if (!p || p.restaurante_id !== Number(b.restaurante_id)) {
          return res.status(400).json({ success: false, message: "Hay platos que no son de este restaurante." });
        }
        if (p.disponible === 0 || p.disponible === false) return res.status(409).json({ success: false, message: `${p.nombre} está agotado.` });
      }
      // El precio del carrito puede subir por los extras, pero nunca bajar del precio del plato en la base.
      for (const i of items) {
        const p = porId.get(Number(i.producto_id));
        if (Number(i.precio) + 0.005 < Number(p.precio)) {
          return res.status(409).json({ success: false, message: `El precio de ${p.nombre} cambió. Quítalo y vuelve a agregarlo.` });
        }
      }

      if (tipo === "delivery") {
        const [dir] = await cx.query("SELECT id FROM direcciones WHERE id = ? AND usuario_id = ?", [b.direccion_entrega_id, req.userId]);
        if (!dir.length) return res.status(400).json({ success: false, message: "Esa dirección no es tuya." });
      }

      const subtotal = redondear(items.reduce((s, i) => s + Number(i.precio) * Number(i.cantidad), 0));
      const envio = tipo === "retiro" ? 0 : redondear(Number(rest[0].costo_envio_base) || 0);
      // El descuento sale solo del código del cupón: se ignoran «descuento» y «total» si la app los manda.
      let cupon = null;
      if (b.cupon) {
        const r = await buscarCuponParaUsuario(cx, b.cupon, req.userId);
        if (r.error) return res.status(r.status).json({ success: false, message: r.error });
        cupon = r.cupon;
        if (subtotal < Number(cupon.pedido_minimo || 0)) {
          return res.status(409).json({ success: false, message: `El cupón ${cupon.codigo} es para pedidos desde Bs ${Number(cupon.pedido_minimo).toFixed(2)}.` });
        }
      }
      const descuento = calcularDescuento(cupon, subtotal, envio);
      const total = redondear(subtotal - descuento + envio);
      const codigo = `SPD-${Date.now().toString(36).toUpperCase()}`;

      await cx.beginTransaction();
      const [r] = await cx.query(
        `INSERT INTO pedidos (codigo_seguimiento, usuario_id, restaurante_id, direccion_entrega_id,
           subtotal, costo_envio, descuento_aplicado, total_final, estado, metodo_pago, notas, direccion_origen, tipo_servicio)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pendiente', ?, ?, ?, ?)`,
        [codigo, req.userId, b.restaurante_id, tipo === "delivery" ? b.direccion_entrega_id : null, subtotal, envio, descuento, total,
          String(b.metodo_pago || "Efectivo").slice(0, 50), String(b.notas || "").slice(0, 500), rest[0].nombre, tipo],
      );
      for (const i of items) {
        await cx.query(
          "INSERT INTO detalle_pedido (pedido_id, producto_id, cantidad, precio_unitario, nombre_producto_snapshot) VALUES (?, ?, ?, ?, ?)",
          [r.insertId, i.producto_id, i.cantidad, i.precio, porId.get(Number(i.producto_id)).nombre],
        );
      }
      if (cupon) {
        await cx.query("INSERT INTO cupones_usuario (usuario_id, cupon_id, pedido_id) VALUES (?, ?, ?)", [req.userId, cupon.id, r.insertId]);
      }
      await cx.commit();
      res.status(201).json({ success: true, id: r.insertId, codigo, subtotal, costo_envio: envio, descuento, total, cupon: cupon ? cupon.codigo : null });
    } catch (e) {
      await cx.rollback().catch(() => {});
      console.error("Error creando pedido:", e);
      res.status(500).json({ success: false, message: "Error al procesar el pedido." });
    } finally {
      cx.release();
    }
  });

  // Listar. ?estado= filtra por estado; el repartidor puede pedir ?disponibles=1 (pendientes libres).
  router.get("/pedidos", requireAuth, async (req, res) => {
    try {
      const { estado, disponibles } = req.query;
      if (estado && !ESTADOS.includes(estado)) return res.status(400).json({ success: false, message: "Estado inválido." });
      const yo = await repartidorDe(req.userId);
      let where;
      const params = [];
      if (disponibles && yo) {
        where = "p.estado IN (?) AND p.repartidor_id IS NULL AND p.tipo_servicio = 'delivery'";
        params.push(ACEPTABLES);
      } else if (yo) {
        where = "p.repartidor_id = ?";
        params.push(yo);
      } else {
        where = "p.usuario_id = ?";
        params.push(req.userId);
      }
      if (estado) {
        where += " AND p.estado = ?";
        params.push(estado);
      }
      const [rows] = await pool.query(
        `SELECT p.*, r.nombre AS restaurante_nombre, r.imagen_portada AS restaurante_logo, d.calle_numero AS direccion_entrega_texto
           FROM pedidos p
           JOIN restaurantes r ON p.restaurante_id = r.id
           LEFT JOIN direcciones d ON p.direccion_entrega_id = d.id
          WHERE ${where}
          ORDER BY p.fecha_creacion DESC`,
        params,
      );
      res.json(rows);
    } catch (e) {
      console.error(e);
      res.status(500).json({ success: false, message: "Error al cargar los pedidos." });
    }
  });

  // Detalle: el dueño, el repartidor asignado o un repartidor viendo un pedido libre para aceptarlo.
  router.get("/pedidos/:id", requireAuth, async (req, res) => {
    try {
      const [rows] = await pool.query(DETALLE_SQL, [req.params.id]);
      if (!rows.length) return res.status(404).json({ success: false, message: "Pedido no encontrado." });
      const p = rows[0];
      if (p.usuario_id !== req.userId) {
        const yo = await repartidorDe(req.userId);
        const libre = !p.repartidor_id && ACEPTABLES.includes(p.estado);
        if (!yo || (p.repartidor_id !== yo && !libre)) return res.status(403).json({ success: false, message: "Este pedido no es tuyo." });
      }
      const [items] = await pool.query("SELECT * FROM detalle_pedido WHERE pedido_id = ?", [p.id]);
      const [resena] = await pool.query("SELECT calificacion_restaurante, comentario_restaurante FROM resenas WHERE pedido_id = ?", [p.id]);
      res.json({ ...p, items, resena: resena[0] ?? null });
    } catch (e) {
      console.error(e);
      res.status(500).json({ success: false, message: "Error al cargar el pedido." });
    }
  });

  return router;
}

module.exports = { createPedidosRouter, ESTADOS, DETALLE_SQL };
