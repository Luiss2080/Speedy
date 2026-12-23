-- Categoría explícita de cada plato (la usa Explorar) y categoría correcta de Sopas de la Casa.
-- Antes la app la deducía por palabras y se equivocaba (las Fajitas salían como «Pollo»).
-- Idempotente: se puede correr más de una vez.

-- 1. Columna nueva en productos.
SET @hay := (SELECT COUNT(*) FROM information_schema.COLUMNS
              WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'productos' AND COLUMN_NAME = 'categoria');
SET @sql := IF(@hay = 0,
  'ALTER TABLE productos ADD COLUMN categoria VARCHAR(40) NOT NULL DEFAULT ''Otros'' AFTER categoria_interna',
  'SELECT 1');
PREPARE paso FROM @sql;
EXECUTE paso;
DEALLOCATE PREPARE paso;

-- 2. Valores de cada plato del catálogo de demostración.
UPDATE productos SET categoria = 'Hamburguesas'    WHERE nombre IN ('Hamburguesa Doble Brava', 'Hamburguesa Completa');
UPDATE productos SET categoria = 'Acompañamientos' WHERE nombre IN ('Papas Supremas', 'Papas de la Casa');
UPDATE productos SET categoria = 'Pizza'           WHERE nombre IN ('Pizza Margarita Mediana', 'Pizza Pepperoni Familiar');
UPDATE productos SET categoria = 'Pollo'           WHERE nombre IN ('Mega Banquete', 'Wrap Crocante Clásico', 'Cuarto de Pollo a la Brasa', 'Pollo Entero Familiar');
UPDATE productos SET categoria = 'Sopas'           WHERE nombre IN ('Chairo Paceño', 'Sopa de Maní');
UPDATE productos SET categoria = 'Mexicana'        WHERE nombre IN ('Fajitas Clásicas');
UPDATE productos SET categoria = 'Saludable'       WHERE nombre IN ('Bowl de Quinua y Pollo', 'Ensalada César');
UPDATE productos SET categoria = 'Cafetería'       WHERE nombre IN ('Frappé de Caramelo', 'Cappuccino', 'Croissant de Jamón y Queso');
UPDATE productos SET categoria = 'Japonesa'        WHERE nombre IN ('Acevichado Roll', 'Sashimi Variado');
UPDATE productos SET categoria = 'Carnes'          WHERE nombre IN ('Bife Angosto 300g');
UPDATE productos SET categoria = 'Pastas'          WHERE nombre IN ('Fettuccine a la Huancaína');
UPDATE productos SET categoria = 'Postres'         WHERE nombre IN ('Volcán de Chocolate', 'Churros Rellenos (3 unid)');
UPDATE productos SET categoria = 'Bebidas'         WHERE nombre IN ('Gaseosa 2 litros', 'Limonada Frozen', 'Chocolate Caliente');

-- 3. La categoría 4 se llamaba «Chifa», pero su único local es Sopas de la Casa (sopas criollas).
UPDATE categorias SET nombre = 'Sopas', slug = 'sopas', icono = 'utensil-spoon'
 WHERE slug = 'chifa'
   AND NOT EXISTS (SELECT 1 FROM (SELECT id FROM categorias WHERE slug = 'sopas') ya);
UPDATE restaurantes
   SET categoria_id = (SELECT id FROM (SELECT id FROM categorias WHERE slug = 'sopas') c)
 WHERE nombre = 'Sopas de la Casa';
