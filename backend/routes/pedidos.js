const express = require("express");
const { requireAuth } = require("../auth");
const { ACEPTABLES } = require("./pedidosRepartidor");
const { buscarCuponParaUsuario, calcularDescuento } = require("./cupones");
const { avisarCambioPedido } = require("../notificar");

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

// Límites de un pedido: platos distintos y unidades de cada uno.
const MAX_LINEAS = 30;
const MAX_CANTIDAD = 50;
const cantidadValida = (c) => Number.isInteger(Number(c)) && Number(c) >= 1 && Number(c) <= MAX_CANTIDAD;

/**
 * Precio de una unidad del plato `p` con los extras elegidos (ids de opciones_producto).
 * `opciones` son las filas de las opciones de los platos del pedido. Devuelve { unitario, extras } o { error }.
 */
function precioLinea(p, elegidos, opciones) {
  const ids = [...new Set(elegidos.map((e) => Number(e)))];
  if (ids.some((id) => !Number.isInteger(id) || id <= 0)) return { error: `Los extras de ${p.nombre} no son válidos.` };
  const extras = [];
  const porGrupo = new Map();
  for (const id of ids) {
    const o = opciones.find((x) => x.id === id && x.producto_id === p.id);
    if (!o) return { error: `Hay extras que no son de ${p.nombre}.` };
    if (o.tipo_seleccion === "radio") {
      if (porGrupo.has(o.grupo_id)) return { error: `En ${p.nombre} solo puedes elegir una opción por grupo.` };
      porGrupo.set(o.grupo_id, id);
    }
    extras.push({ id: o.id, nombre: o.nombre, precio: redondear(Number(o.precio_extra) || 0) });
  }
  const unitario = redondear(Number(p.precio) + extras.reduce((s, e) => s + e.precio, 0));
  return { unitario, extras };
}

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
    if (!items.length || items.length > MAX_LINEAS || items.some((i) => !Number(i.producto_id) || !cantidadValida(i.cantidad))) {
      return res.status(400).json({ success: false, message: `El carrito está vacío o tiene platos inválidos (de 1 a ${MAX_CANTIDAD} de cada uno).` });
    }
    if (items.some((i) => i.extras !== undefined && !Array.isArray(i.extras))) {
      return res.status(400).json({ success: false, message: "Los extras del plato no son válidos." });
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
      // El precio de cada plato lo calcula el servidor: precio de la base más los extras elegidos
      // (que deben ser de ese plato y, en los grupos de una sola opción, uno como máximo).
      const [opciones] = await cx.query(
        `SELECT o.id, o.nombre, o.precio_extra, g.id AS grupo_id, g.producto_id, g.tipo_seleccion
           FROM opciones_producto o JOIN grupos_opciones g ON g.id = o.grupo_id
          WHERE g.producto_id IN (?)`,
        [ids],
      );
      const lineas = [];
      for (const i of items) {
        const p = porId.get(Number(i.producto_id));
        const r = precioLinea(p, i.extras || [], opciones);
        if (r.error) return res.status(400).json({ success: false, message: r.error });
        // Si la app muestra otro precio (cambió el menú desde que se armó el carrito) se avisa en vez de cobrar otra cosa.
        if (i.precio !== undefined && Math.abs(Number(i.precio) - r.unitario) > 0.005) {
          return res.status(409).json({ success: false, message: `El precio de ${p.nombre} cambió. Quítalo y vuelve a agregarlo.` });
        }
        const notas = typeof i.instrucciones === "string" ? i.instrucciones.trim().slice(0, 300) : "";
        lineas.push({ producto_id: p.id, nombre: p.nombre, cantidad: Number(i.cantidad), unitario: r.unitario, extras: r.extras, notas });
      }

      if (tipo === "delivery") {
        const [dir] = await cx.query("SELECT id FROM direcciones WHERE id = ? AND usuario_id = ? AND oculta = FALSE", [b.direccion_entrega_id, req.userId]);
        if (!dir.length) return res.status(400).json({ success: false, message: "Esa dirección no es tuya." });
      }

      const subtotal = redondear(lineas.reduce((s, l) => s + l.unitario * l.cantidad, 0));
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
      for (const l of lineas) {
        await cx.query(
          "INSERT INTO detalle_pedido (pedido_id, producto_id, cantidad, precio_unitario, nombre_producto_snapshot, extras_json, notas_item) VALUES (?, ?, ?, ?, ?, ?, ?)",
          [r.insertId, l.producto_id, l.cantidad, l.unitario, l.nombre, l.extras.length ? JSON.stringify(l.extras) : null, l.notas || null],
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

  // El cliente cancela su pedido mientras nadie lo tomó (sigue «pendiente»: ni la cocina ni un repartidor).
  router.put("/pedidos/:id/cancelar", requireAuth, async (req, res) => {
    try {
      const [rows] = await pool.query("SELECT id, usuario_id, estado, repartidor_id FROM pedidos WHERE id = ?", [req.params.id]);
      const p = rows[0];
      if (!p) return res.status(404).json({ success: false, message: "Pedido no encontrado." });
      if (p.usuario_id !== req.userId) return res.status(403).json({ success: false, message: "Este pedido no es tuyo." });
      if (p.estado !== "pendiente" || p.repartidor_id) {
        return res.status(409).json({ success: false, message: "El local o el repartidor ya tomó tu pedido: ya no se puede cancelar desde la app." });
      }
      const [r] = await pool.query("UPDATE pedidos SET estado = 'cancelado' WHERE id = ? AND estado = 'pendiente' AND repartidor_id IS NULL", [p.id]);
      if (!r || !r.affectedRows) return res.status(409).json({ success: false, message: "Tu pedido acaba de cambiar. Vuelve a cargarlo." });
      // Si usó un cupón, vuelve a quedar disponible.
      await pool.query("DELETE FROM cupones_usuario WHERE pedido_id = ?", [p.id]);
      res.json({ success: true, id: p.id, estado: "cancelado" });
    } catch (e) {
      console.error(e);
      res.status(500).json({ success: false, message: "No se pudo cancelar el pedido." });
    }
  });

  return router;
}

module.exports = { createPedidosRouter, ESTADOS, DETALLE_SQL, precioLinea, MAX_CANTIDAD };
