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
| 19 | Rendimiento | Ninguna lista usa `FlatList`; todo es `.map` dentro de `ScrollView`. Con los datos actuales (12 locales, 27 platos, menos de 100 pedidos por local) no se nota. | baja | **No se hace:** `Pantalla` ya es un `ScrollView` y una `FlatList` adentro avisa «VirtualizedLists should never be nested»; con 27 platos no compensa rehacer la pantalla. Queda anotado para cuando el catálogo crezca. |
| 20 | expo-sqlite | La app no usa `SQLiteProvider` (usa la API): el error de JornalCheck no aplica. Se comprueba en el navegador que cambiar el tema o el texto no vuelve al Inicio. | — | Nada que arreglar. |
| 21 | Comparación CrucePass | CrucePass tiene en Preferencias tarjetas de Contraseña y Privacidad, y sus reclamos muestran «respuesta en 48 h»; Speedy no dice cuánto tarda soporte. | baja | Aviso de tiempo de respuesta en Reclamos. |
| 22 | Pruebas | Sin pruebas: límite de intentos, precio con extras, aceptar en carrera, soporte, cancelar, borrar dirección, tema y tamaño de texto. | media | Pruebas nuevas en `backend/tests/` y `tests/`. |

## Qué se arregló (sexta vuelta)

Todos los hallazgos altos y medios quedaron resueltos; de los bajos solo queda el 19 (anotado arriba).

| # | Dónde quedó | Prueba |
|---|---|---|
| 1, 2 | `backend/routes/pedidos.js` (`precioLinea`, `MAX_CANTIDAD`) · `src/utils/carrito.ts` (`limitarCantidad`, `idItemCarrito`) · la cocina y el seguimiento muestran extras e instrucciones (`src/utils/extras.ts`) | `backend/tests/pedidos.test.js` «precio del carrito» · `tests/carrito.test.ts` · `tests/extras.test.ts` |
| 3 | `backend/routes/pedidosRepartidor.js` (`UPDATE … WHERE estado = ? AND (repartidor_id IS NULL OR …)`) | `pedidosRepartidor.test.js` «dos repartidores a la vez» |
| 4 | `backend/routes/panelRestaurante.js` | `panelRestaurante.test.js` «rechazar libera al repartidor» y 409 |
| 5 | `backend/limiteIntentos.js` · `routes/auth.js` | `limiteIntentos.test.js` · `auth.test.js` «después de 8 claves malas… 429» |
| 6, 7 | `backend/server.js` | revisado en el código (los tres manejadores responden «Error en el servidor») |
| 8 | Migración 026, `routes/soporte.js`, `app/(soporte-tabs)`, `src/vistas/soporte/BandejaSoporteVista.tsx`, chip «Sara · Soporte» | `soporte.test.js` · `tests/reclamos.test.ts` · recorrido en el navegador (abrir, respuesta sugerida, resolver) |
| 9 | `PUT /api/pedidos/:id/cancelar` · botón en `SeguimientoVista` (`sePuedeCancelar`) | `pedidos.test.js` «el cliente cancela su pedido» · `tests/estados.test.ts` |
| 10 | Migración 027 · `DELETE /api/direcciones/:id` · `DireccionesVista` | `cuenta.test.js` |
| 11, 12 | `global.css`, `tailwind.config.js`, `src/tema/{tokens,useColores,apariencia}.ts`, `src/utils/apariencia.ts`, `PreferenciasVista` | `tests/apariencia.test.ts` · capturas claro/oscuro y «Muy grande» |
| 13 | `tabBarAccessibilityLabel` en las 12 pestañas · chips con `hitSlop`, filtros de 44 px | `tests/accesibilidad.test.ts` |
| 14 | `src/modelos/tipos.ts` (0 `any`) | `tests/accesibilidad.test.ts` «sin any» · `tsc` |
| 15 | 27 scripts borrados; quedan `start_app.js` (lo usa `.vscode/tasks.json`), `get_ip.js` y `fix_firewall.ps1` | `marcas.test.js` (archivos sueltos) |
| 16 | `src/utils/registro.ts` (`registrarError`, solo en desarrollo) | `tests/accesibilidad.test.ts` «sin console.log» |
| 17 | `package.json` con lo que pide Expo 54 (`npx expo install --check`: «Dependencies are up to date») | — |
| 18 | `docs/01`, `02`, `03`, `04`, `06`, `GUIA_MAESTRA_DESARROLLO.md`, `ARCHITECTURE.md`, README con capturas en `docs/capturas/` | `reiniciarDemo.test.js` (credenciales del doc) |
| 21 | `ReclamosVista`: «Respuesta en menos de 24 h» | — |
| 22 | Ver columna «Prueba» | — |

## Cumplimiento de documentos

Estado: **hecho** (ya estaba), **hecho ahora** (sexta vuelta), **imposible aquí** (necesita un teléfono, una tienda o un servicio externo que no hay en esta computadora).

### PLAN-CRUCEPASS.md

| Punto | Estado | Dónde / prueba |
|---|---|---|
| Tarea 1. Quitar marcas reales | hecho | Migración 012 · `backend/tests/marcas.test.js` |
| Tarea 2. Tema central | hecho (ahora con paleta oscura) | `src/tema/tokens.ts`, `tailwind.config.js`, `global.css` |
| Tarea 3. Tema en pestañas y login | hecho | `app/(*-tabs)/_layout.tsx`, `LoginVista` |
| Tarea 4. Sin imágenes de terceros | hecho | `src/tema/imagenes.ts` · `backend/tests/imagenes.test.js` |
| Tarea 5. Borrar vistas sin usar | hecho | — |
| Tarea 6. Carga, error y vacío en el Inicio | hecho | `ClienteHomeVista` (`Cargando`, `Aviso` con Reintentar, `EstadoVacio`) |
| Tarea 7. Componentes base | hecho (`BarraInferior` lo cubre `Tabs` con el tema) | `src/componentes/` |
| Tarea 8. Pantallas con los componentes | hecho | `src/vistas/` |
| Tarea 9. Diálogos propios | hecho | 0 `Alert.alert` · `DialogoApp`, `HojaApp` |
| Tarea 10. Accesibilidad | hecho ahora | 73 `accessibilityLabel`, etiquetas en las 12 pestañas, objetivos de 44 px · `tests/accesibilidad.test.ts` |
| Tarea 11. Animaciones | hecho | `Aparece`, `Pulsa`, `useReducirMovimiento` |
| Tarea 12. Pruebas de la app | hecho (con `node --test`, sin Jest) | `tests/*.test.ts` |
| Tarea 13. Imágenes de Codex | hecho | `assets/images/**` · `imagenes.test.js` |
| Tarea 14. Limpieza (`console.log`, `any`, scripts) | hecho ahora | 0 `any`, 0 `console.log`, scripts borrados · `tests/accesibilidad.test.ts`, `marcas.test.js` |
| Tarea 15. README con capturas | hecho ahora | `docs/capturas/` · README «Vista rápida» |
| Brecha «Escalado» | hecho | `useDisposicion` (celular y tablet) y tamaño de texto en `rem` |
| Brecha «Formato de dinero» con negativos | hecho | `formatoMonto` · `tests/formato.test.ts` |
| Pendiente: probar en un teléfono o emulador | **imposible aquí** | No hay teléfono ni emulador; todo se recorrió en el navegador (React Native Web) a 412×915 y 820×1180 |
| Pendiente: `npx eslint .` con errores en el backend | hecho ahora | `npx eslint backend` sin errores |
| Segunda a quinta vuelta (registro, calificar, base local, panel del restaurante, cupones, reclamos, preferencias, onboarding, estadísticas, tablet, sin emojis) | hecho | Rutas en `backend/routes/`, pruebas en `backend/tests/` |

### GUIA_MAESTRA_DESARROLLO.md

| Punto | Estado | Dónde / prueba |
|---|---|---|
| Estructura MVC | hecho | `src/{modelos,vistas,controladores,servicios}` (doc actualizado) |
| Detección automática de la IP (QR) | hecho | `src/servicios/BaseDeDatos.ts` (`hostUri`, `EXPO_PUBLIC_API_URL`) |
| Paleta de marca | hecho | `tokens.ts` (doc actualizado a la paleta real) |
| `SafeAreaView` en las vistas raíz | hecho | `Pantalla`, `EncabezadoApp` con `useSafeAreaInsets` |
| `KeyboardAvoidingView` en formularios | hecho ahora en `Pantalla` (ya estaba en Login, Registro, Editar perfil, Cambiar clave y `HojaApp`) | `src/componentes/Pantalla.tsx` |
| Base con `database/mysql_setup.sql` | reemplazado | `backend/migrations` + `node migrate.js` + `npm run demo:reiniciar` |

### 01 a 06 y ARCHITECTURE.md

| Punto | Estado | Dónde / prueba |
|---|---|---|
| 01 Estructura | hecho ahora (al día) | Cuatro grupos de pestañas, `tema/`, `utils/`, `tests/` |
| 02 Dependencias | hecho ahora (al día) | Sin `expo-sqlite` ni `react-native-maps`; NativeWind, SVG, Zustand |
| 03 Comandos | hecho ahora | Ver en el navegador, `expo install --check`, pruebas |
| 04 Metodología | hecho ahora (al día) | Estilos con `className`, el servidor calcula precios y permisos |
| 05 Credenciales | hecho ahora | Cuenta de soporte · `reiniciarDemo.test.js` |
| 06 Esquema | hecho ahora (al día) | Tablas MySQL reales con `extras_json`, `oculta`, `atendido_por` |
| ARCHITECTURE: IP manual | hecho ahora | `EXPO_PUBLIC_API_URL` en lugar de `MANUAL_IP` |

### IMAGENES-CODEX.md

| Punto | Estado | Dónde / prueba |
|---|---|---|
| Ícono, ícono adaptativo, splash y favicon | hecho | `assets/images/marca/` (rutas en `app.json`) |
| Cabeceras, pie del login, banners, vacíos, ilustraciones | hecho | `assets/images/{cabeceras,promociones,vacios,ilustraciones}` |
| Comida: categorías, portadas y un plato por producto | hecho | `assets/images/comida/**` · `imagenes.test.js` |
| Borrar las imágenes de la plantilla de Expo | hecho | Sin `react-logo*` ni `splash-icon.png` |

### README (características y limitaciones)

| Punto | Estado | Dónde / prueba |
|---|---|---|
| Roles cliente, repartidor, restaurante y soporte | hecho ahora (soporte) | `destinoPorRol` · `tests/formularios.test.ts` |
| Pedidos con precio calculado por el servidor | hecho ahora (extras) | `pedidos.test.js` |
| Tema oscuro y tamaño de texto | hecho ahora | `tests/apariencia.test.ts` |
| Panel de soporte | hecho ahora | `soporte.test.js` |
| Tiempo real (WebSockets), GPS y mapa | **imposible aquí** sin un servidor de tiempo real y la ubicación de un teléfono; se consulta cada 10–15 s |
| Pagos reales | **imposible aquí** (necesita una pasarela de pago) |
| Notificaciones push | **imposible aquí** (necesita un teléfono y el servicio de Expo/FCM); son filas de la base |
| APK y tiendas | **fuera de este encargo** (los APK los hace el dueño, sin Gradle aquí) |
| Pruebas de interfaz y CI | pendiente | Hoy se prueba la lógica pura, la API y revisiones estáticas |
