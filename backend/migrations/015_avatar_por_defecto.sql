-- La 013 dejó avatar sin DEFAULT y, en modo estricto, MySQL rechaza los INSERT
-- que no lo mandan (el registro fallaba). NULL = la app muestra la inicial.
ALTER TABLE usuarios ALTER COLUMN avatar SET DEFAULT NULL;
