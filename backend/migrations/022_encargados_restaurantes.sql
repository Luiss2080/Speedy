-- Una cuenta de encargado (rol «restaurante») para cada local que todavía no tiene.
-- Con esto todos los locales tienen cocina: el repartidor recoge solo cuando el encargado
-- marca «listo para recoger». Idempotente.
-- Contraseña de todas: «Speedy2026» (mismo hash bcrypt que la 014 y la 016). Ver docs/05_Credenciales.md.

INSERT INTO usuarios (nombre, email, password, rol, telefono)
SELECT e.nombre, e.email, '$2b$10$/Amz7tf81WEqf45f6NWYG.ywmYgclaeBMIGV.Sc25QjNQNUyGJFBK', 'restaurante', e.telefono
  FROM (
          SELECT 'Rosa Parrilla'  AS nombre, 'parrilla@gmail.com' AS email, '70000011' AS telefono
UNION ALL SELECT 'Diego Crocante',            'crocante@gmail.com',          '70000012'
UNION ALL SELECT 'Elena Brasas',              'brasas@gmail.com',            '70000013'
UNION ALL SELECT 'Teresa Sopas',              'sopas@gmail.com',             '70000014'
UNION ALL SELECT 'Pablo Cactus',              'cactus@gmail.com',            '70000015'
UNION ALL SELECT 'Lucía Verde',               'verde@gmail.com',             '70000016'
UNION ALL SELECT 'Andrés Grano',              'cafe@gmail.com',              '70000017'
UNION ALL SELECT 'Mateo Barrio',              'barrio@gmail.com',            '70000018'
UNION ALL SELECT 'Sofía Sakura',              'sakura@gmail.com',            '70000019'
UNION ALL SELECT 'Bruno Fuego',               'fuego@gmail.com',             '70000020'
UNION ALL SELECT 'Inés Churros',              'churros@gmail.com',           '70000021'
       ) e
 WHERE NOT EXISTS (SELECT 1 FROM usuarios u WHERE u.email = e.email COLLATE utf8mb4_unicode_ci);

-- Cada cuenta queda como encargada de su local (solo si el local no tiene ya uno).
UPDATE restaurantes r
  JOIN (
          SELECT 'Parrilla Brava'    AS local, 'parrilla@gmail.com' AS email
UNION ALL SELECT 'Pollo Crocante',              'crocante@gmail.com'
UNION ALL SELECT 'Brasas del Valle',            'brasas@gmail.com'
UNION ALL SELECT 'Sopas de la Casa',            'sopas@gmail.com'
UNION ALL SELECT 'Cactus Tex Mex',              'cactus@gmail.com'
UNION ALL SELECT 'Verde Fresco',                'verde@gmail.com'
UNION ALL SELECT 'Café Grano de Oro',           'cafe@gmail.com'
UNION ALL SELECT 'Barrio Burger',               'barrio@gmail.com'
UNION ALL SELECT 'Sakura Roll',                 'sakura@gmail.com'
UNION ALL SELECT 'Fuego y Pasta',               'fuego@gmail.com'
UNION ALL SELECT 'Churros La Abuela',           'churros@gmail.com'
       ) e ON e.local = r.nombre COLLATE utf8mb4_unicode_ci
  JOIN usuarios u ON u.email = e.email COLLATE utf8mb4_unicode_ci
   SET r.propietario_id = u.id
 WHERE r.propietario_id IS NULL;
