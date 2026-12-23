# 05 · Cuentas de demostración

Las crean las migraciones `014_semillas_demo.sql` y `016_cuentas_restaurante.sql` cuando se instala la base desde cero (`cd backend && node migrate.js`). Las contraseñas se guardan con bcrypt.

En desarrollo (`__DEV__`), el login muestra la fila **«Acceso rápido de prueba»** con un chip por cuenta: al tocarlo se rellenan el correo y la contraseña, y luego se pulsa **Entrar**. En la app publicada la fila no aparece.

| Rol | Correo | Contraseña | Datos extra |
| --- | --- | --- | --- |
| Cliente | `cliente@gmail.com` | `Speedy2026` | Nombre «Ana Cliente», dirección «Casa» (Av. América 1234), 2 notificaciones y 2 favoritos |
| Cliente | `carla@gmail.com` | `Speedy2026` | Nombre «Carla Nueva», sin direcciones ni pedidos (para ver los estados vacíos) |
| Repartidor | `moto@gmail.com` | `Speedy2026` | Nombre «Juan Moto», moto urbana de 150 cc (la migración 019 quita la marca) |
| Restaurante | `horno@gmail.com` | `Speedy2026` | Nombre «Marco Horno», encargado del **Horno Napolitano**: panel con los pedidos del local (nuevos, en cocina, listos), abrir/cerrar el local y marcar platos agotados |

- El login acepta el correo o el nombre.
- Cada cuenta entra a su parte de la app: cliente → Inicio, repartidor → Inicio del repartidor, restaurante → `/cocina`.
- Desde la app se pueden crear más cuentas de cliente con **Regístrate**. La contraseña nueva debe tener al menos 8 caracteres, con letras y números. Las cuentas de repartidor se crean en la base.
- Cupones de prueba: `WELCOME20` (20 %), `SPEEDY5` (Bs 5) y `ENVIOFREE` (envío gratis).

> Solo para desarrollo local. No ejecutes las migraciones 014 y 016 en una base de producción: deja contraseñas conocidas.
