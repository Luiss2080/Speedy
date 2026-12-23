// Avisos automáticos al cliente cuando su pedido cambia de estado (si no los apagó en Preferencias).
const TEXTOS = {
  confirmado: ["Pedido confirmado", "Un repartidor tomó tu pedido {codigo}."],
  preparando: ["En la cocina", "Están preparando tu pedido {codigo}."],
  listo_recojo: ["Listo para salir", "Tu pedido {codigo} está listo y espera al repartidor."],
  en_camino: ["Tu pedido va en camino", "El repartidor salió con tu pedido {codigo}."],
  entregado: ["Pedido entregado", "¡Buen provecho! Cuéntanos qué tal estuvo tu pedido {codigo}."],
  cancelado: ["Pedido cancelado", "El local no pudo tomar tu pedido {codigo}. No se te cobró."],
};

/** Crea la notificación del cambio de estado. Nunca lanza: un aviso fallido no debe frenar el pedido. */
async function avisarCambioPedido(pool, pedidoId, estado) {
  const texto = TEXTOS[estado];
  if (!texto) return false;
  try {
    const [rows] = await pool.query(
      `SELECT p.usuario_id, p.codigo_seguimiento, COALESCE(pu.notif_pedidos, 1) AS quiere
         FROM pedidos p LEFT JOIN preferencias_usuario pu ON pu.usuario_id = p.usuario_id
        WHERE p.id = ?`,
      [pedidoId],
    );
    const p = rows?.[0];
    if (!p || !Number(p.quiere)) return false;
    const codigo = p.codigo_seguimiento ? `#${p.codigo_seguimiento}` : `#${pedidoId}`;
    await pool.query("INSERT INTO notificaciones (usuario_id, titulo, mensaje) VALUES (?, ?, ?)", [p.usuario_id, texto[0], texto[1].replace("{codigo}", codigo)]);
    return true;
  } catch (e) {
    console.error("No se pudo crear el aviso del pedido:", e.message);
    return false;
  }
}

module.exports = { avisarCambioPedido, TEXTOS };
