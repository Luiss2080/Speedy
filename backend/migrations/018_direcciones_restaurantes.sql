-- Dirección de cada restaurante de la demostración (el repartidor veía «Sin dirección» al ir a recoger).
-- Solo completa las vacías, así que se puede correr más de una vez.
UPDATE restaurantes r
  JOIN (
    SELECT 'Parrilla Brava' AS nombre, 'Av. Ballivián 520, Cochabamba' AS direccion
    UNION ALL SELECT 'Horno Napolitano', 'Calle España 245, Cochabamba'
    UNION ALL SELECT 'Pollo Crocante', 'Av. Heroínas 890, Cochabamba'
    UNION ALL SELECT 'Brasas del Valle', 'Av. Blanco Galindo km 3, Cochabamba'
    UNION ALL SELECT 'Sopas de la Casa', 'Calle Jordán 330, Cochabamba'
    UNION ALL SELECT 'Cactus Tex Mex', 'Av. Pando 1150, Cochabamba'
    UNION ALL SELECT 'Verde Fresco', 'Calle Tumusla 415, Cochabamba'
    UNION ALL SELECT 'Café Grano de Oro', 'Plaza 14 de Septiembre 12, Cochabamba'
    UNION ALL SELECT 'Barrio Burger', 'Av. América 760, Cochabamba'
    UNION ALL SELECT 'Sakura Roll', 'Av. Santa Cruz 1320, Cochabamba'
    UNION ALL SELECT 'Fuego y Pasta', 'Calle Potosí 1080, Cochabamba'
    UNION ALL SELECT 'Churros La Abuela', 'Calle 25 de Mayo 210, Cochabamba'
  ) x ON x.nombre = r.nombre COLLATE utf8mb4_unicode_ci
   SET r.direccion_texto = x.direccion
 WHERE r.direccion_texto IS NULL OR r.direccion_texto = '';
