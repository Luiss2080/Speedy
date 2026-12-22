-- metodo_pago ya viene en 001; aquí solo las columnas que faltan.
ALTER TABLE pedidos
ADD COLUMN notas TEXT,
ADD COLUMN direccion_origen TEXT,
ADD COLUMN tipo_servicio VARCHAR(50) DEFAULT 'delivery';
