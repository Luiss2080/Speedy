-- El cliente puede borrar una dirección guardada. Se oculta en lugar de borrarla
-- para que los pedidos viejos sigan mostrando a dónde se entregaron.
ALTER TABLE direcciones ADD COLUMN oculta BOOLEAN NOT NULL DEFAULT FALSE;
