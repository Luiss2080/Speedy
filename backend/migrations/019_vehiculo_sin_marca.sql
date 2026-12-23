-- La moto del repartidor de demostración sin marca real (antes «Honda …»). Idempotente.
UPDATE repartidores
   SET modelo_vehiculo = 'Moto urbana 150 cc'
 WHERE modelo_vehiculo LIKE 'Honda%' OR modelo_vehiculo LIKE 'Yamaha%' OR modelo_vehiculo LIKE 'Suzuki%';
