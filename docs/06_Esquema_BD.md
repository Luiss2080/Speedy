# 06_Esquema y Semillas de Base de Datos

Base MySQL `speedy` (utf8mb4). La crean las migraciones de `backend/migrations/` en orden (`cd backend && node migrate.js`), que se anotan en `_migrations` para no repetirse. Los datos de demostración salen de las migraciones 014, 016, 022 y 026 y de `npm run demo:reiniciar` (ver [05_Credenciales.md](05_Credenciales.md)).

> Antes este documento describía un esquema SQLite de la primera versión. La app ya no tiene base local: todo pasa por la API.

## 1. Tablas que usa la API

| Tabla | Columnas principales | Para qué |
| --- | --- | --- |
| `usuarios` | id, email (única), rol (`cliente`, `repartidor`, `restaurante`, `soporte`, `admin`), password (bcrypt), nombre, telefono, avatar | Cuentas y rol de cada una |
| `repartidores` | id, usuario_id, nombre, telefono, tipo_vehiculo, modelo_vehiculo, placa_vehiculo, estado (`disponible` / `ocupado`), calificacion_promedio | Datos del repartidor |
| `restaurantes` | id, nombre, imagen_portada, calificacion, tiempo_estimado_min/max, costo_envio_base, direccion_texto, estado (`abierto` / `cerrado`), propietario_id | Locales; `propietario_id` es el encargado |
| `categorias` | id, nombre, slug, color, imagen_cover | Categorías del Inicio |
| `productos` | id, restaurante_id, nombre, descripcion, precio, imagen, disponible, categoria, categoria_interna | Platos (`categoria` explícita, migración 021) |
| `grupos_opciones` / `opciones_producto` | grupo: producto_id, nombre, tipo_seleccion (`checkbox` / `radio`); opción: grupo_id, nombre, precio_extra | Extras de cada plato; el servidor suma su precio al crear el pedido |
| `pedidos` | id, codigo_seguimiento, usuario_id, restaurante_id, repartidor_id, direccion_entrega_id, estado, subtotal, costo_envio, descuento_aplicado, total_final, metodo_pago, notas, tipo_servicio, fecha_creacion, fecha_entrega_real | Estados: pendiente → confirmado → preparando → listo_recojo → en_camino → entregado, o cancelado |
| `detalle_pedido` | pedido_id, producto_id, cantidad, precio_unitario, nombre_producto_snapshot, extras_json, notas_item | Platos del pedido con sus extras e instrucciones |
| `direcciones` | id, usuario_id, titulo, calle_numero, referencia, oculta | `oculta` = borrada por el cliente (migración 027) |
| `metodos_pago` | id, usuario_id, clase (`credito` / `debito`), ultimos_digitos | Sin red de pago ni número completo (migración 020) |
| `favoritos` | usuario_id, producto_id, fecha_agregado | Platos guardados |
| `notificaciones` | usuario_id, titulo, mensaje, leido, fecha | Avisos de la app (`backend/notificar.js`) |
| `cupones` / `cupones_usuario` | codigo, tipo_descuento, valor, pedido_minimo, tope_reintegro, fechas, límites de uso / usuario_id, cupon_id, pedido_id | Promociones (migración 025) |
| `resenas` | pedido_id, usuario_id, restaurante_id, repartidor_id, calificaciones y comentario | Calificar pedidos entregados |
| `reclamos` | usuario_id, pedido_id, motivo, detalle, estado (`recibido` / `en_revision` / `resuelto`), respuesta, atendido_por | Reclamos y respuesta de soporte (migraciones 024 y 026) |
| `preferencias_usuario` | usuario_id, notif_pedidos, notif_promos, vibracion, reducir_animaciones | Preferencias de la cuenta |

Tablas de la primera versión que siguen en el esquema pero la API no usa: `tarjetas`, `tickets_soporte`, `mensajes_chat`, `horarios_restaurante`, `historial_puntos`, `niveles_fidelidad`.

## 2. Datos de demostración

- 12 restaurantes con nombres propios (sin marcas reales, migración 012) y su encargado.
- 27 platos con foto local (`assets/images/comida/…`) y extras en los platos 1 y 5.
- Cuentas: Ana (cliente con pedidos), Carla (cliente sin datos), Juan (repartidor), Sara (soporte) y un encargado por local. Contraseña `Speedy2026`.
- Cupones `WELCOME20`, `SPEEDY5` y `ENVIOFREE`.
- `npm run demo:reiniciar` deja a Ana con 2 pedidos entregados, una tarjeta, una dirección, 2 favoritos, 2 notificaciones y un reclamo en revisión.
