# 05 · Cuentas de demostración

Las crea la migración `backend/migrations/014_semillas_demo.sql` cuando se instala la base desde cero (`cd backend && node migrate.js`). Las contraseñas se guardan con bcrypt.

| Rol | Correo | Contraseña | Datos extra |
| --- | --- | --- | --- |
| Cliente | `cliente@gmail.com` | `Speedy2026` | Nombre «Ana Cliente», dirección «Casa» (Av. América 1234), 2 notificaciones y 2 favoritos |
| Repartidor | `moto@gmail.com` | `Speedy2026` | Nombre «Juan Moto», moto urbana de 150 cc (la migración 019 quita la marca) |

- El login acepta el correo o el nombre.
- Desde la app se pueden crear más cuentas de cliente con **Regístrate**. La contraseña nueva debe tener al menos 8 caracteres, con letras y números. Las cuentas de repartidor se crean en la base.
- Cupones de prueba: `WELCOME20` (20 %), `SPEEDY5` (Bs 5) y `ENVIOFREE` (envío gratis).

> Solo para desarrollo local. No ejecutes la migración 014 en una base de producción: deja contraseñas conocidas.
