-- Migration: Massive Content Seed
-- Created at: 2026-01-22

-- 1. Nuevas Categorías
INSERT IGNORE INTO categorias (nombre, slug, icono, color, orden_visual) VALUES
('Cafetería', 'cafeteria', 'coffee', '#f5ebe0', 5),
('Japonesa', 'japonesa', 'fish', '#dbeafe', 6),
('Parrillas', 'parrillas', 'fire', '#fee2e2', 7),
('Postres', 'postres', 'cookie-bite', '#fce7f3', 8),
('Hamburguesas', 'hamburguesas', 'hamburger', '#ffedd5', 2);

-- 2. Nuevos Restaurantes
INSERT INTO restaurantes (nombre, descripcion, tiempo_estimado_min, tiempo_estimado_max, costo_envio_base, categoria_id, imagen_logo, imagen_portada, latitud, longitud) VALUES
('Café Grano de Oro', 'Café de calidad y snacks', 15, 25, 3.50, (SELECT id FROM categorias WHERE slug='cafeteria'), NULL, 'https://images.unsplash.com/photo-1509042239860-f550ce710b93', -12.119, -77.030),

('Barrio Burger', 'Como a ti te gusta', 25, 40, 4.50, (SELECT id FROM categorias WHERE slug='hamburguesas'), NULL, 'https://images.unsplash.com/photo-1550547660-d9450f859349', -12.122, -77.035),

('Sakura Roll', 'La mejor fusión nikkei', 40, 60, 6.00, (SELECT id FROM categorias WHERE slug='japonesa'), NULL, 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c', -12.100, -77.040),

('Fuego y Pasta', 'Parrillas y pastas ilimitadas', 45, 70, 7.00, (SELECT id FROM categorias WHERE slug='parrillas'), NULL, 'https://images.unsplash.com/photo-1544025162-d76690b68695', -12.095, -77.025),

('Churros La Abuela', 'Churros y tradición', 20, 35, 3.00, (SELECT id FROM categorias WHERE slug='postres'), NULL, 'https://images.unsplash.com/photo-1624324378932-4d22e0322301', -12.120, -77.028);

-- 3. Productos (Para los nuevos restaurantes)

-- Café Grano de Oro
SET @sb_id = (SELECT id FROM restaurantes WHERE nombre='Café Grano de Oro' LIMIT 1);
INSERT INTO productos (restaurante_id, nombre, descripcion, precio, imagen, categoria_interna) VALUES
(@sb_id, 'Frappé de Caramelo', 'Dulce y refrescante con crema batida', 18.50, 'https://images.unsplash.com/photo-1572490122747-3968b75cc699', 'Bebidas Frías'),
(@sb_id, 'Cappuccino', 'Espresso y leche vaporizada', 12.00, 'https://images.unsplash.com/photo-1572442388796-11668a67e53d', 'Bebidas Calientes'),
(@sb_id, 'Croissant de Jamón y Queso', 'Clásico desayuno', 14.00, 'https://images.unsplash.com/photo-1555507036-ab1f4038808a', 'Comida');

-- Barrio Burger
SET @bb_id = (SELECT id FROM restaurantes WHERE nombre='Barrio Burger' LIMIT 1);
INSERT INTO productos (restaurante_id, nombre, descripcion, precio, imagen, categoria_interna) VALUES
(@bb_id, 'Hamburguesa Completa', 'Queso, huevo y tocino', 24.90, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd', 'Hamburguesas'),
(@bb_id, 'Papas de la Casa', 'Papas fritas con queso y hot dog', 16.90, 'https://images.unsplash.com/photo-1630384060421-a4379e0274bb', 'Complementos');

-- Sakura Roll
SET @edo_id = (SELECT id FROM restaurantes WHERE nombre='Sakura Roll' LIMIT 1);
INSERT INTO productos (restaurante_id, nombre, descripcion, precio, imagen, categoria_interna) VALUES
(@edo_id, 'Acevichado Roll', 'Nuestro clásico bestseller', 39.00, 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c', 'Makis'),
(@edo_id, 'Sashimi Variado', 'Cortes frescos del día', 45.00, 'https://images.unsplash.com/photo-1534483854371-b723386bebbb', 'Sashimi');

-- Fuego y Pasta
SET @lb_id = (SELECT id FROM restaurantes WHERE nombre='Fuego y Pasta' LIMIT 1);
INSERT INTO productos (restaurante_id, nombre, descripcion, precio, imagen, categoria_interna) VALUES
(@lb_id, 'Bife Angosto 300g', 'Jugoso corte a la parrilla', 65.00, 'https://images.unsplash.com/photo-1600891964092-4316c288032e', 'Carnes'),
(@lb_id, 'Fettuccine a la Huancaína', 'Con lomo saltado', 48.00, 'https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb', 'Pastas');

-- Churros La Abuela
SET @man_id = (SELECT id FROM restaurantes WHERE nombre='Churros La Abuela' LIMIT 1);
INSERT INTO productos (restaurante_id, nombre, descripcion, precio, imagen, categoria_interna) VALUES
(@man_id, 'Churros Rellenos (3 unid)', 'Rellenos de manjarblanco o chocolate', 18.00, 'https://images.unsplash.com/photo-1624324378932-4d22e0322301', 'Churros'),
(@man_id, 'Chocolate Caliente', 'Espeso estilo español', 15.00, 'https://images.unsplash.com/photo-1544787219-7f47ccb76544', 'Bebidas');


-- 4. Nuevos Repartidores
INSERT INTO repartidores (nombre, telefono, dni, foto_perfil, tipo_vehiculo, placa_vehiculo, modelo_vehiculo, estado, latitud_actual, longitud_actual) VALUES
('Carlos Veloz', '999888771', '40000001', 'https://randomuser.me/api/portraits/men/32.jpg', 'moto', 'MC-9988', 'Yamaha FZ', 'disponible', -12.120, -77.030),
('Ana Rápida', '999888772', '40000002', 'https://randomuser.me/api/portraits/women/44.jpg', 'bicicleta', NULL, 'Trek Marlin', 'disponible', -12.122, -77.033),
('Miguel Auto', '999888773', '40000003', 'https://randomuser.me/api/portraits/men/85.jpg', 'auto', 'ABC-123', 'Toyota Yaris', 'disponible', -12.115, -77.025),
('Sofia Scooter', '999888774', '40000004', 'https://randomuser.me/api/portraits/women/65.jpg', 'moto', 'SC-2023', 'Honda Elite', 'disponible', -12.125, -77.035),
('Jorge Delivery', '999888775', '40000005', 'https://randomuser.me/api/portraits/men/12.jpg', 'moto', 'JD-5555', 'Pulsar 200', 'ocupado', -12.118, -77.028);
