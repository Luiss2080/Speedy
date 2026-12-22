-- Las imágenes pasan a ser claves de imágenes locales de la app (assets/images/comida/…).
-- Se reemplazan las URL de terceros (unsplash, pravatar, randomuser…) guardadas en la base.
-- Es idempotente: solo toca filas cuyo valor todavía sea una URL o esté vacío.

-- Productos: según palabras del nombre o la descripción.
UPDATE productos SET imagen = CASE
  WHEN CONCAT(nombre, ' ', IFNULL(descripcion, '')) REGEXP 'hamburgues|burger|doble' THEN 'comida/hamburguesa-doble'
  WHEN CONCAT(nombre, ' ', IFNULL(descripcion, '')) REGEXP 'pizza' THEN 'comida/pizza-pepperoni'
  WHEN CONCAT(nombre, ' ', IFNULL(descripcion, '')) REGEXP 'pollo|nugget|alita|wrap|brasa' THEN 'comida/combo-pollo'
  WHEN CONCAT(nombre, ' ', IFNULL(descripcion, '')) REGEXP 'papa|frita' THEN 'comida/papas-queso'
  WHEN CONCAT(nombre, ' ', IFNULL(descripcion, '')) REGEXP 'bebida|gaseosa|refresco|jugo|agua|limonada|caf[eé]|frapp|cappuccino|latte' THEN 'comida/refresco'
  WHEN CONCAT(nombre, ' ', IFNULL(descripcion, '')) REGEXP 'postre|helado|churro|dona|pastel|torta|chocolate|gelato' THEN 'comida/cat-postres'
  WHEN CONCAT(nombre, ' ', IFNULL(descripcion, '')) REGEXP 'ensalada|bowl|verde' THEN 'comida/cat-saludable'
  ELSE 'comida/producto-generico'
END
WHERE imagen IS NULL OR imagen = '' OR imagen LIKE 'http%';

-- Restaurantes: portada según el nombre; el logo de terceros se quita.
UPDATE restaurantes SET imagen_portada = CASE
  WHEN CONCAT(nombre, ' ', IFNULL(descripcion, '')) REGEXP 'hamburgues|burger|parrilla|queso' THEN 'comida/portada-hamburguesas'
  WHEN CONCAT(nombre, ' ', IFNULL(descripcion, '')) REGEXP 'pizza|horno|napolitan' THEN 'comida/portada-pizzeria'
  WHEN CONCAT(nombre, ' ', IFNULL(descripcion, '')) REGEXP 'pollo|brasa|crocante' THEN 'comida/portada-pollo'
  ELSE 'comida/portada-generica'
END
WHERE imagen_portada IS NULL OR imagen_portada = '' OR imagen_portada LIKE 'http%';

UPDATE restaurantes SET imagen_logo = NULL WHERE imagen_logo LIKE 'http%';

-- Categorías.
UPDATE categorias SET imagen_cover = CASE
  WHEN nombre REGEXP 'hamburgues' THEN 'comida/cat-hamburguesas'
  WHEN nombre REGEXP 'pizza' THEN 'comida/cat-pizza'
  WHEN nombre REGEXP 'pollo' THEN 'comida/cat-pollo'
  WHEN nombre REGEXP 'bebida' THEN 'comida/cat-bebidas'
  WHEN nombre REGEXP 'postre|dulce|helado' THEN 'comida/cat-postres'
  WHEN nombre REGEXP 'saludable|ensalada' THEN 'comida/cat-saludable'
  ELSE 'comida/cat-tradicional'
END
WHERE imagen_cover IS NULL OR imagen_cover = '' OR imagen_cover LIKE 'http%';

-- Fotos de personas de bancos de imágenes: la app muestra la inicial.
UPDATE usuarios SET avatar = NULL WHERE avatar LIKE 'http%';
ALTER TABLE usuarios ALTER COLUMN avatar DROP DEFAULT;
UPDATE repartidores SET foto_perfil = NULL WHERE foto_perfil LIKE 'http%';
