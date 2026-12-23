-- Vehículos de los repartidores de demostración sin marcas reales (antes Honda, Toyota, Trek, Pulsar…). Idempotente.
UPDATE repartidores SET modelo_vehiculo = 'Moto urbana 150 cc'
 WHERE tipo_vehiculo = 'moto' AND (modelo_vehiculo REGEXP '^(Honda|Yamaha|Suzuki|Pulsar|Bajaj|Kawasaki)');
UPDATE repartidores SET modelo_vehiculo = 'Auto compacto 1.3'
 WHERE tipo_vehiculo = 'auto' AND (modelo_vehiculo REGEXP '^(Toyota|Nissan|Suzuki|Hyundai|Kia|Chevrolet)');
UPDATE repartidores SET modelo_vehiculo = 'Bicicleta urbana'
 WHERE tipo_vehiculo = 'bicicleta' AND (modelo_vehiculo REGEXP '^(Trek|Specialized|Giant|Scott)');
