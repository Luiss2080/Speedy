-- Reclamos de pedido con seguimiento de estado y preferencias de la cuenta.
CREATE TABLE IF NOT EXISTS reclamos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  pedido_id INT NULL,
  motivo ENUM('faltante', 'equivocado', 'demora', 'calidad', 'cobro', 'otro') NOT NULL,
  detalle TEXT NOT NULL,
  estado ENUM('recibido', 'en_revision', 'resuelto') NOT NULL DEFAULT 'recibido',
  respuesta TEXT NULL,
  fecha_creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizado TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_reclamos_usuario (usuario_id),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS preferencias_usuario (
  usuario_id INT PRIMARY KEY,
  notif_pedidos BOOLEAN NOT NULL DEFAULT TRUE,
  notif_promos BOOLEAN NOT NULL DEFAULT TRUE,
  vibracion BOOLEAN NOT NULL DEFAULT TRUE,
  reducir_animaciones BOOLEAN NOT NULL DEFAULT FALSE,
  fecha_actualizado TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);
