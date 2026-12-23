-- Rol «soporte»: la cuenta que responde los reclamos desde la app (/api/soporte/*).
-- Contraseña de demostración Speedy2026 (bcrypt); no aplicar en producción.
ALTER TABLE usuarios MODIFY rol ENUM('cliente', 'repartidor', 'admin', 'restaurante', 'soporte') DEFAULT 'cliente';

INSERT INTO usuarios (email, nombre, rol, telefono, password)
VALUES ('soporte@gmail.com', 'Sara Soporte', 'soporte', '70000030', '$2b$10$/Amz7tf81WEqf45f6NWYG.ywmYgclaeBMIGV.Sc25QjNQNUyGJFBK')
ON DUPLICATE KEY UPDATE rol = 'soporte';

-- Quién respondió el reclamo.
ALTER TABLE reclamos ADD COLUMN atendido_por INT NULL AFTER respuesta;
