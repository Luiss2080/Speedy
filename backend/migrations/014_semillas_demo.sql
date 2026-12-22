-- Datos de demostración para una base nueva. Idempotente.
-- Cuentas: cliente@gmail.com y moto@gmail.com, contraseña «Speedy2026» (hash bcrypt).
-- Ver docs/05_Credenciales.md. No usar en producción.

-- 1. Contraseñas con bcrypt (antes «1234» en texto plano) y nombres más claros.
UPDATE usuarios SET password = '$2b$10$/Amz7tf81WEqf45f6NWYG.ywmYgclaeBMIGV.Sc25QjNQNUyGJFBK', nombre = 'Ana Cliente', telefono = IFNULL(telefono, '70000001')
 WHERE email = 'cliente@gmail.com' AND password NOT LIKE '$2%';
UPDATE usuarios SET password = '$2b$10$/Amz7tf81WEqf45f6NWYG.ywmYgclaeBMIGV.Sc25QjNQNUyGJFBK', nombre = 'Juan Moto', telefono = IFNULL(telefono, '70000002')
 WHERE email = 'moto@gmail.com' AND password NOT LIKE '$2%';
UPDATE repartidores SET telefono = IFNULL(telefono, '70000002'), tipo_vehiculo = 'moto',
       modelo_vehiculo = IFNULL(modelo_vehiculo, 'Honda Wave 110'), placa_vehiculo = IFNULL(placa_vehiculo, '2345-ABC')
 WHERE usuario_id = (SELECT id FROM usuarios WHERE email = 'moto@gmail.com');

-- 2. Dirección de entrega del cliente demo.
INSERT INTO direcciones (usuario_id, titulo, calle_numero, referencia, ciudad)
SELECT u.id, 'Casa', 'Av. América 1234, esquina Pando', 'Portón negro, timbre 2', 'Cochabamba'
  FROM usuarios u
 WHERE u.email = 'cliente@gmail.com'
   AND NOT EXISTS (SELECT 1 FROM direcciones d WHERE d.usuario_id = u.id);

-- 3. Platos para los restaurantes que no tenían ninguno.
INSERT INTO productos (restaurante_id, nombre, descripcion, precio, imagen, categoria_interna, disponible)
SELECT r.id, x.nombre, x.descripcion, x.precio, x.imagen, x.seccion, TRUE
  FROM restaurantes r
  JOIN (
    SELECT 'Horno Napolitano' AS rest, 'Pizza Pepperoni Familiar' AS nombre, 'Masa delgada, mozzarella y pepperoni.' AS descripcion, 69.00 AS precio, 'comida/pizza-pepperoni' AS imagen, 'Pizzas' AS seccion
    UNION ALL SELECT 'Horno Napolitano', 'Pizza Margarita Mediana', 'Tomate, mozzarella fresca y albahaca.', 49.00, 'comida/pizza-pepperoni', 'Pizzas'
    UNION ALL SELECT 'Horno Napolitano', 'Gaseosa 2 litros', 'Para compartir.', 15.00, 'comida/refresco', 'Bebidas'
    UNION ALL SELECT 'Brasas del Valle', 'Cuarto de Pollo a la Brasa', 'Con papas fritas y ensalada.', 32.00, 'comida/combo-pollo', 'Pollos'
    UNION ALL SELECT 'Brasas del Valle', 'Pollo Entero Familiar', 'Con papas, ensalada y cremas.', 99.00, 'comida/combo-pollo', 'Pollos'
    UNION ALL SELECT 'Brasas del Valle', 'Limonada Frozen', 'Limón natural, 500 ml.', 12.00, 'comida/refresco', 'Bebidas'
    UNION ALL SELECT 'Sopas de la Casa', 'Sopa de Maní', 'Receta tradicional con papas fritas.', 22.00, 'comida/cat-tradicional', 'Sopas'
    UNION ALL SELECT 'Sopas de la Casa', 'Chairo Paceño', 'Chuño, carne y verduras.', 24.00, 'comida/cat-tradicional', 'Sopas'
    UNION ALL SELECT 'Verde Fresco', 'Bowl de Quinua y Pollo', 'Quinua, pollo, palta y verduras asadas.', 38.00, 'comida/cat-saludable', 'Bowls'
    UNION ALL SELECT 'Verde Fresco', 'Ensalada César', 'Lechuga, crutones, parmesano y aderezo.', 30.00, 'comida/cat-saludable', 'Ensaladas'
  ) x ON x.rest = r.nombre
 WHERE NOT EXISTS (SELECT 1 FROM productos p WHERE p.restaurante_id = r.id AND p.nombre = x.nombre);
