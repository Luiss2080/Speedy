-- Cupones desde la base (antes eran tres códigos fijos en server.js). Idempotente: se puede correr dos veces.
CREATE TABLE IF NOT EXISTS cupones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(20) UNIQUE NOT NULL,
  descripcion VARCHAR(255),
  tipo_descuento ENUM('porcentaje', 'monto_fijo', 'envio_gratis') NOT NULL,
  valor DECIMAL(10,2) NOT NULL,
  pedido_minimo DECIMAL(10,2) DEFAULT 0.00,
  tope_reintegro DECIMAL(10,2),
  fecha_inicio DATETIME,
  fecha_expiracion DATETIME,
  limite_usos_total INT,
  limite_usos_usuario INT DEFAULT 1,
  activo BOOLEAN DEFAULT TRUE
);

INSERT INTO cupones (codigo, descripcion, tipo_descuento, valor, pedido_minimo, activo) VALUES
  ('WELCOME20', '20% de descuento de bienvenida', 'porcentaje', 20, 0, TRUE),
  ('ENVIOFREE', 'Envío gratis', 'envio_gratis', 100, 0, TRUE),
  ('SPEEDY5', 'Bs 5 de descuento', 'monto_fijo', 5, 0, TRUE),
  ('CAFE10', '10% en pedidos desde Bs 30', 'porcentaje', 10, 30, TRUE)
ON DUPLICATE KEY UPDATE descripcion = VALUES(descripcion), tipo_descuento = VALUES(tipo_descuento), valor = VALUES(valor),
                        pedido_minimo = VALUES(pedido_minimo), activo = VALUES(activo);
