# 05 · Cuentas de demostración

Las crean las migraciones `014_semillas_demo.sql`, `016_cuentas_restaurante.sql`, `022_encargados_restaurantes.sql` y `026_rol_soporte.sql` cuando se instala la base desde cero (`cd backend && node migrate.js`). Las contraseñas se guardan con bcrypt.

En desarrollo (`__DEV__`), el login muestra la fila **«Acceso rápido de prueba»** con un chip para Ana, Carla, Juan, el Horno Napolitano y Soporte: al tocarlo se rellenan el correo y la contraseña, y luego se pulsa **Entrar**. En la app publicada la fila no aparece.

| Rol | Correo | Contraseña | Datos extra |
| --- | --- | --- | --- |
| Cliente | `cliente@gmail.com` | `Speedy2026` | Nombre «Ana Cliente», dirección «Casa» (Av. América 1234), tarjeta de crédito •••• 4242, 2 pedidos entregados, 2 notificaciones y 2 favoritos |
| Cliente | `carla@gmail.com` | `Speedy2026` | Nombre «Carla Nueva», sin direcciones ni pedidos (para ver los estados vacíos) |
| Repartidor | `moto@gmail.com` | `Speedy2026` | Nombre «Juan Moto», moto urbana de 150 cc (la migración 019 quita la marca) |
| Soporte | `soporte@gmail.com` | `Speedy2026` | Nombre «Sara Soporte»: ve todos los reclamos de los clientes, los pasa a «en revisión» y los resuelve con una respuesta (el cliente recibe una notificación) |
| Restaurante | `horno@gmail.com` | `Speedy2026` | Nombre «Marco Horno», encargado del **Horno Napolitano**: panel con los pedidos del local (nuevos, en cocina, listos), abrir/cerrar el local y marcar platos agotados |

### Encargados de cada restaurante

Todos los locales tienen encargado (rol `restaurante`, contraseña `Speedy2026`). Cada uno entra al panel de su local (`/cocina`). La fila de acceso rápido solo trae el del Horno Napolitano; los demás se escriben a mano.

| Restaurante | Encargado | Correo |
| --- | --- | --- |
| Parrilla Brava | Rosa Parrilla | `parrilla@gmail.com` |
| Horno Napolitano | Marco Horno | `horno@gmail.com` |
| Pollo Crocante | Diego Crocante | `crocante@gmail.com` |
| Brasas del Valle | Elena Brasas | `brasas@gmail.com` |
| Sopas de la Casa | Teresa Sopas | `sopas@gmail.com` |
| Cactus Tex Mex | Pablo Cactus | `cactus@gmail.com` |
| Verde Fresco | Lucía Verde | `verde@gmail.com` |
| Café Grano de Oro | Andrés Grano | `cafe@gmail.com` |
| Barrio Burger | Mateo Barrio | `barrio@gmail.com` |
| Sakura Roll | Sofía Sakura | `sakura@gmail.com` |
| Fuego y Pasta | Bruno Fuego | `fuego@gmail.com` |
| Churros La Abuela | Inés Churros | `churros@gmail.com` |

Como todos los locales tienen encargado, el repartidor solo puede salir con un pedido («Ya recogí el pedido») cuando la cocina lo marcó **Listo para recoger**. Mientras tanto, su botón dice «Esperando a la cocina».

- El login acepta el correo o el nombre.
- Cada cuenta entra a su parte de la app: cliente → Inicio, repartidor → Inicio del repartidor, restaurante → `/cocina`, soporte → `/bandeja` (reclamos).
- Desde la app se pueden crear más cuentas de cliente con **Regístrate**. La contraseña nueva debe tener al menos 8 caracteres, con letras y números. Las cuentas de repartidor se crean en la base.
- Para volver a este estado después de probar (borra pedidos, cuentas de prueba y tarjetas o direcciones agregadas): `cd backend && npm run demo:reiniciar`. Deja a Ana con 2 pedidos entregados (uno por calificar), una tarjeta de crédito terminada en 4242, la dirección «Casa», 2 favoritos y 2 notificaciones. Detalle en [03_Comandos.md](03_Comandos.md).
- Cupones de prueba: `WELCOME20` (20 %), `SPEEDY5` (Bs 5) y `ENVIOFREE` (envío gratis).

> Solo para desarrollo local. No ejecutes las migraciones 014, 016, 022 y 026 en una base de producción: dejan contraseñas conocidas.
