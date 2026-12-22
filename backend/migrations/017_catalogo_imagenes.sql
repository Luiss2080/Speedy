-- Cada plato y cada restaurante con su propia imagen (docs/IMAGENES-CODEX.md §4.4 y §4.5).
-- Antes varios compartían combo-pollo, refresco o la foto de la categoría, y el «Bife Angosto» mostraba un refresco.
-- Se busca por nombre, así que se puede correr más de una vez.

UPDATE productos p
  JOIN (
    SELECT 'Mega Banquete' AS nombre, 'comida/mega-banquete' AS imagen
    UNION ALL SELECT 'Wrap Crocante Clásico', 'comida/wrap-crocante'
    UNION ALL SELECT 'Fajitas Clásicas', 'comida/fajitas'
    UNION ALL SELECT 'Volcán de Chocolate', 'comida/volcan-chocolate'
    UNION ALL SELECT 'Frappé de Caramelo', 'comida/frappe-caramelo'
    UNION ALL SELECT 'Cappuccino', 'comida/cappuccino'
    UNION ALL SELECT 'Croissant de Jamón y Queso', 'comida/croissant-jamon-queso'
    UNION ALL SELECT 'Acevichado Roll', 'comida/acevichado-roll'
    UNION ALL SELECT 'Sashimi Variado', 'comida/sashimi-variado'
    UNION ALL SELECT 'Bife Angosto 300g', 'comida/bife-angosto'
    UNION ALL SELECT 'Fettuccine a la Huancaína', 'comida/fettuccine-huancaina'
    UNION ALL SELECT 'Churros Rellenos (3 unid)', 'comida/churros-rellenos'
    UNION ALL SELECT 'Chocolate Caliente', 'comida/chocolate-caliente'
    UNION ALL SELECT 'Gaseosa 2 litros', 'comida/gaseosa-2l'
    UNION ALL SELECT 'Pizza Margarita Mediana', 'comida/pizza-margarita'
    UNION ALL SELECT 'Cuarto de Pollo a la Brasa', 'comida/cuarto-pollo-brasa'
    UNION ALL SELECT 'Limonada Frozen', 'comida/limonada-frozen'
    UNION ALL SELECT 'Pollo Entero Familiar', 'comida/pollo-entero'
    UNION ALL SELECT 'Chairo Paceño', 'comida/chairo'
    UNION ALL SELECT 'Sopa de Maní', 'comida/sopa-mani'
    UNION ALL SELECT 'Bowl de Quinua y Pollo', 'comida/bowl-quinua'
    UNION ALL SELECT 'Ensalada César', 'comida/ensalada-cesar'
  ) x ON x.nombre = p.nombre COLLATE utf8mb4_unicode_ci
   SET p.imagen = x.imagen;

UPDATE restaurantes r
  JOIN (
    SELECT 'Brasas del Valle' AS nombre, 'comida/portada-brasas' AS imagen
    UNION ALL SELECT 'Sopas de la Casa', 'comida/portada-sopas'
    UNION ALL SELECT 'Cactus Tex Mex', 'comida/portada-texmex'
    UNION ALL SELECT 'Verde Fresco', 'comida/portada-saludable'
    UNION ALL SELECT 'Café Grano de Oro', 'comida/portada-cafe'
    UNION ALL SELECT 'Sakura Roll', 'comida/portada-sushi'
    UNION ALL SELECT 'Fuego y Pasta', 'comida/portada-pasta'
    UNION ALL SELECT 'Churros La Abuela', 'comida/portada-churros'
  ) x ON x.nombre = r.nombre COLLATE utf8mb4_unicode_ci
   SET r.imagen_portada = x.imagen;
