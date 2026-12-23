# Auditoría de Speedy (23/12/2026, sexta vuelta)

Revisión hecha antes de cambiar nada: lectura de `backend/routes/*`, `src/`, `app/`, docs, y comparación con las capturas de CrucePass (`C:\laragon\www\CrucePass\docs\capturas\app\`). Punto de partida: `tsc` y `expo lint` limpios, 37 pruebas de la app y 94 del backend en verde.

Gravedad: **alta** (riesgo de seguridad o dato incorrecto), **media** (falta una función que el usuario espera o un doc pide), **baja** (pulido).

## Hallazgos

| # | Área | Hallazgo | Gravedad | Arreglo |
|---|---|---|---|---|
| 1 | Seguridad · pedidos | El servidor acepta el `precio` que manda la app si no es menor al del plato: los extras no se validan ni se guardan (`detalle_pedido.extras_json` queda vacío) y la cocina no sabe qué extras pidió el cliente. | alta | El servidor calcula el precio unitario con el plato y los extras de `opciones_producto` de ese plato; guarda `extras_json` y `notas_item`; si el precio de la app no coincide, responde 409. |
| 2 | Seguridad · pedidos | `cantidad` acepta decimales y valores enormes (`1.5`, `100000`). | alta | Entero de 1 a 50 por plato. |
| 3 | Seguridad · repartidor | `PUT /pedidos/:id/aceptar` no revisa `affectedRows`: dos repartidores a la vez pueden «aceptar» el mismo pedido y los dos quedan `ocupado`. | alta | Se revisa `affectedRows` y se responde 409 al segundo. |
| 4 | Seguridad · cocina | El cambio de estado de la cocina no condiciona el `UPDATE` al estado leído (carrera con el repartidor) y al rechazar un pedido ya aceptado el repartidor queda `ocupado`. | media | `UPDATE … WHERE estado = ?` y se libera al repartidor al cancelar. |
| 5 | Seguridad · login | Sin límite de intentos en `POST /api/login` (fuerza bruta). | alta | Límite en memoria por IP y usuario: 8 intentos fallidos en 15 min → 429 con el tiempo de espera. |
| 6 | Seguridad · errores | `GET /api/categorias`, `/restaurantes` y `/productos/:id` devuelven `err.message` de MySQL al cliente. | media | Mensaje genérico y el detalle solo en el registro del servidor. |
| 7 | Seguridad · cuerpo | `express.json()` sin límite explícito. | baja | `limit: "100kb"`. |
| 8 | Soporte | No hay pantalla para que soporte responda los reclamos (el README lo admite: «hoy se cambia el estado en la base»). | media | Rol `soporte`, cuenta `soporte@gmail.com`, API `/api/soporte/reclamos` (solo rol soporte) y pantalla con su chip en el acceso rápido. |
| 9 | Pedidos · cliente | El cliente no puede cancelar un pedido que nadie tomó todavía. | media | `PUT /api/pedidos/:id/cancelar` (dueño, solo `pendiente`) y botón en el seguimiento. |
| 10 | Direcciones | No se pueden borrar direcciones guardadas. | media | `DELETE /api/direcciones/:id` (oculta la dirección para no romper los pedidos viejos) y deslizar/borrar en la pantalla. |
| 11 | Tema | No hay tema oscuro: `darkMode: "class"` está puesto solo para que no siga al sistema. | media | Paleta con variables CSS (`global.css`), `useColores()` para íconos y opción Claro / Oscuro / Sistema en Preferencias, guardada. |
| 12 | Accesibilidad | El tamaño de texto es fijo (`text-[15px]`): no se puede agrandar dentro de la app. | media | Tamaños en `rem` (escala en `tailwind.config.js`) y opción de tamaño de texto en Preferencias. |
| 13 | Accesibilidad | Las pestañas no tienen `tabBarAccessibilityLabel` y hay botones de 36–40 px. | baja | Etiquetas en las pestañas y `hitSlop`/mínimo de 44 px. |
| 14 | Tipado | 108 `any` en `src/` y `app/` (el plan hablaba de 70). | media | Tipos en `src/modelos/tipos.ts` y en los servicios. |
| 15 | Limpieza | 22 scripts `check_*.js`, `seed_*.js` y `debug_db.js` sueltos en `backend/`, reemplazados por las migraciones y `demo:reiniciar`; `initDB`/`seedDB` vacías con `console.log` en la app; `fix_db.bat`, `migration_error.log` en la raíz. | media | Se borran (quedan en el historial de git). |
| 16 | Registros | 14 `console.*` en la app. | baja | Se quitan los que no ayudan a nadie. |
| 17 | Dependencias | `expo-router`, `expo-linking` y `expo-web-browser` con parches pendientes (`npx expo install --check`). | baja | Se actualizan a lo que pide Expo 54. |
| 18 | Docs | `01_Estructura`, `02_Dependencias`, `04_Metodologia`, `06_Esquema_BD` y `ARCHITECTURE.md` describen SQLite, `react-native-maps`, `src/estilos` y `MANUAL_IP`, que ya no existen. README sin capturas (tarea 15). | media | Docs al día con lo que hay y capturas en `docs/capturas/`. |
| 19 | Rendimiento | Ninguna lista usa `FlatList`; todo es `.map` dentro de `ScrollView`. Con los datos actuales (12 locales, 27 platos, menos de 100 pedidos por local) no se nota. | baja | Explorar (la lista más larga) pasa a `FlatList`; el resto queda anotado. |
| 20 | expo-sqlite | La app no usa `SQLiteProvider` (usa la API): el error de JornalCheck no aplica. Se comprueba en el navegador que cambiar el tema o el texto no vuelve al Inicio. | — | Nada que arreglar. |
| 21 | Comparación CrucePass | CrucePass tiene en Preferencias tarjetas de Contraseña y Privacidad, y sus reclamos muestran «respuesta en 48 h»; Speedy no dice cuánto tarda soporte. | baja | Aviso de tiempo de respuesta en Reclamos. |
| 22 | Pruebas | Sin pruebas: límite de intentos, precio con extras, aceptar en carrera, soporte, cancelar, borrar dirección, tema y tamaño de texto. | media | Pruebas nuevas en `backend/tests/` y `tests/`. |
