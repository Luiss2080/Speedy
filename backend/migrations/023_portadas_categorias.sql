-- Foto propia para las categorías que usaban la genérica «tradicional» en el Inicio. Idempotente.
UPDATE categorias SET imagen_cover = 'comida/sopa-mani'       WHERE slug = 'sopas';
UPDATE categorias SET imagen_cover = 'comida/fajitas'         WHERE slug = 'mexicana';
UPDATE categorias SET imagen_cover = 'comida/cappuccino'      WHERE slug = 'cafeteria';
UPDATE categorias SET imagen_cover = 'comida/acevichado-roll' WHERE slug = 'japonesa';
UPDATE categorias SET imagen_cover = 'comida/bife-angosto'    WHERE slug = 'parrillas';
