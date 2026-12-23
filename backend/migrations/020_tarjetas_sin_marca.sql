-- Tarjetas sin marcas de redes de pago: solo el tipo («credito» o «debito») y los 4 últimos números.
-- Idempotente: se puede correr más de una vez.

-- 1. Columna nueva con el tipo de tarjeta.
SET @hay := (SELECT COUNT(*) FROM information_schema.COLUMNS
              WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'metodos_pago' AND COLUMN_NAME = 'clase');
SET @sql := IF(@hay = 0,
  'ALTER TABLE metodos_pago ADD COLUMN clase ENUM(''credito'', ''debito'') NOT NULL DEFAULT ''credito'' AFTER tipo',
  'SELECT 1');
PREPARE paso FROM @sql;
EXECUTE paso;
DEALLOCATE PREPARE paso;

-- 2. Las tarjetas guardadas pasan a «crédito» y se borra la columna con el nombre de la red.
SET @hay := (SELECT COUNT(*) FROM information_schema.COLUMNS
              WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'metodos_pago' AND COLUMN_NAME = 'marca');
SET @sql := IF(@hay = 1, 'ALTER TABLE metodos_pago DROP COLUMN marca', 'SELECT 1');
PREPARE paso FROM @sql;
EXECUTE paso;
DEALLOCATE PREPARE paso;

-- 3. La tabla vieja «tarjetas» (sin uso, vacía) tampoco guarda la red.
SET @hay := (SELECT COUNT(*) FROM information_schema.COLUMNS
              WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tarjetas' AND COLUMN_NAME = 'marca');
SET @sql := IF(@hay = 1, 'ALTER TABLE tarjetas DROP COLUMN marca', 'SELECT 1');
PREPARE paso FROM @sql;
EXECUTE paso;
DEALLOCATE PREPARE paso;

-- 4. Pedidos viejos que copiaron la red en el método de pago («Tarjeta <red> 4242»).
UPDATE pedidos
   SET metodo_pago = CONCAT('Tarjeta de crédito ', RIGHT(metodo_pago, 4))
 WHERE metodo_pago LIKE 'Tarjeta %' AND metodo_pago REGEXP '[0-9]{4}$'
   AND metodo_pago NOT LIKE 'Tarjeta de cr%' AND metodo_pago NOT LIKE 'Tarjeta de d%';
