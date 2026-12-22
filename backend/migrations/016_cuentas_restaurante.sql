-- Más cuentas de demostración y dueño del restaurante. Idempotente.
-- Contraseña de todas: «Speedy2026» (mismo hash bcrypt que la 014). Ver docs/05_Credenciales.md.

-- 1. Cada restaurante puede tener una cuenta encargada (rol «restaurante») que avanza sus pedidos.
SET @hay := (SELECT COUNT(*) FROM information_schema.COLUMNS
              WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'restaurantes' AND COLUMN_NAME = 'propietario_id');
SET @sql := IF(@hay = 0,
  'ALTER TABLE restaurantes ADD COLUMN propietario_id INT NULL, ADD CONSTRAINT fk_restaurante_propietario FOREIGN KEY (propietario_id) REFERENCES usuarios(id) ON DELETE SET NULL',
  'SELECT 1');
PREPARE paso FROM @sql;
EXECUTE paso;
DEALLOCATE PREPARE paso;

-- 2. Segunda clienta, sin direcciones ni pedidos (para ver los estados vacíos).
INSERT INTO usuarios (nombre, email, password, rol, telefono)
SELECT 'Carla Nueva', 'carla@gmail.com', '$2b$10$/Amz7tf81WEqf45f6NWYG.ywmYgclaeBMIGV.Sc25QjNQNUyGJFBK', 'cliente', '70000003'
 WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE email = 'carla@gmail.com');

-- 3. Encargado del Horno Napolitano.
INSERT INTO usuarios (nombre, email, password, rol, telefono)
SELECT 'Marco Horno', 'horno@gmail.com', '$2b$10$/Amz7tf81WEqf45f6NWYG.ywmYgclaeBMIGV.Sc25QjNQNUyGJFBK', 'restaurante', '70000004'
 WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE email = 'horno@gmail.com');

UPDATE restaurantes
   SET propietario_id = (SELECT id FROM (SELECT id FROM usuarios WHERE email = 'horno@gmail.com') u)
 WHERE nombre = 'Horno Napolitano' AND propietario_id IS NULL;
