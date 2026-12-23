# Plan: llevar Speedy al nivel de CrucePass

> Referencia: la app de Flutter de CrucePass (`C:\laragon\www\CrucePass\frontend`). Tiene un tema central (`Tono`), un juego de widgets propios (Hoja, IconoVerde, EncabezadoApp, TituloSeccion, AccesoRapido, HojaApp/OpcionHoja, DialogoApp, Campo, BarraInferior, Aviso), animaciones de entrada y pulsación (Aparece, Pulsa), escalado por ancho de diseño (`Escalado`, 412 px), estados vacío, carga y error en cada lista, imágenes propias y 26 pruebas.
>
> Imágenes: ver [IMAGENES-CODEX.md](IMAGENES-CODEX.md). Este plan cubre todo lo demás.

## Resumen del estado (22/12/2026)

- **Tamaño:** 28 rutas en `app/` (716 líneas) y 55 archivos en `src/` (9.151 líneas). Hay dos grupos de pestañas: cliente (Inicio, Explorar, Pedidos, Perfil) y repartidor (Inicio, Ganancias, Perfil). Backend Express + MySQL en `backend/`.
- **Tema:** no existe un tema propio. `constants/theme.ts` sigue siendo el de la plantilla de Expo. En `src/` y `app/` hay **588 colores hex escritos a mano (78 distintos)**, repartidos en 15 archivos `*Estilos.ts` y en las vistas. El rojo de marca aparece de dos formas: `#EA052C` y `#C21833`.
- **Componentes:** no hay componentes propios reutilizables. `components/` solo tiene los de la plantilla de Expo (`hello-wave`, `parallax-scroll-view`, `themed-*`). Cada vista arma sus tarjetas, botones y cabeceras por su cuenta.
- **Código muerto:** 10 vistas no las importa ninguna ruta: `CalificarVista`, `DashboardVista`, `ExplorarVista`, `PedidosVista`, `PerfilVista`, `PerfilRepartidorVista` (en las dos carpetas), `cliente/MisDireccionesVista`, `repartidor/GananciasVista` y `repartidor/RepartidorHomeVista`.
- **Estados:** el Inicio del cliente no muestra carga ni error (`loadData` no captura fallos). Solo 7 archivos usan `ActivityIndicator`. Hay 22 `Alert.alert` en lugar de un diálogo propio.
- **Accesibilidad:** 0 `accessibilityLabel` en toda la app.
- **Imágenes:** dependen de sitios de terceros (freepik, ftcdn/Adobe Stock, picsum, via.placeholder, unsplash). Los íconos siguen siendo los de la plantilla de Expo.
- **Datos de ejemplo:** usaban marcas reales de restaurantes y bebidas (Burger King, Pizza Hut, KFC, Starbucks, Coca-Cola…) y logos de Wikimedia, Twitter y TripAdvisor. Se corrige en la tarea 1.
- **Pruebas:** el backend tiene 9 pruebas de autenticación (`node --test`). La app no tiene ninguna.
- **Calidad:** 49 `any` y 10 `console.log` en la app.

## Brechas frente a CrucePass

| Área | CrucePass | Speedy hoy | Prioridad | Esfuerzo |
|---|---|---|---|---|
| Marcas reales | Ninguna | Nombres, productos y logos reales en las semillas y en las vistas de ejemplo | **Alta** | Bajo |
| Tema central | `Tono` (colores), degradados, sombra, radios y `montoBs` | Sin tema: 588 hex sueltos y dos rojos de marca | **Alta** | Medio |
| Imágenes remotas de terceros | Todo en `assets/` | Banners de freepik y ftcdn, respaldo de picsum y via.placeholder | **Alta** | Bajo (sin imágenes nuevas: degradados e íconos) |
| Código muerto | Sin pantallas huérfanas | 10 vistas sin usar | **Alta** | Bajo |
| Estados vacío / carga / error | Los tres en cada lista | Parcial; el Inicio no tiene ninguno | **Alta** | Medio |
| Componentes base | Hoja, EncabezadoApp, TituloSeccion, AccesoRapido, Campo, Aviso, BarraInferior, DialogoApp | Ninguno propio | **Alta** | Alto |
| Pruebas | 26 pruebas de widgets y lógica | Solo 9 del backend | Media | Medio (la app necesita Jest) |
| Accesibilidad | Etiquetas en botones e íconos, objetivos de 48 px | 0 etiquetas | Media | Medio |
| Diálogos | `DialogoApp` con el estilo de la marca | 22 `Alert.alert` del sistema | Media | Medio |
| Animaciones | `Aparece` (entrada escalonada) y `Pulsa` (al tocar) | Solo la animación del login | Media | Bajo |
| Escalado | `Escalado` con 412 px de diseño | Medidas fijas; `Dimensions` en algunos sitios | Media | Medio |
| Formato de dinero | `montoBs` (falla con negativos: corregir al portarlo) | `toFixed` y prefijos sueltos | Media | Bajo |
| Tipado | Dart con tipos | 49 `any` | Baja | Medio |
| Registros | Sin `print` en producción | 10 `console.log` | Baja | Bajo |
| Imágenes de marca | Logo, cabeceras, pie e ilustraciones propias | Plantilla de Expo | Alta (depende de Codex) | Ver IMAGENES-CODEX.md |
| Documentación | README, capturas y docs por módulo | 7 docs técnicos y sin capturas | Baja | Bajo |

## Tareas en orden

Cada tarea se hace en uno o más commits pequeños. Antes de cada commit se corren `npx tsc --noEmit`, `npm run lint` y `npm test` en `backend/`.

1. [x] **Quitar marcas reales.** Se renombran restaurantes, productos y bebidas en las migraciones, las semillas, `backup.sql` y las vistas de ejemplo. La migración `012_renombrar_marcas.sql` corrige una base ya cargada, y se quitan los logos alojados en Wikimedia, Twitter, TripAdvisor e Imgur.
   *Aceptación:* `backend/tests/marcas.test.js` pasa. Ninguna marca de la lista aparece fuera de la migración 012.
2. [x] **Tema central.** Crear `src/tema/tokens.ts` con la paleta de IMAGENES-CODEX.md (carmesí `#E11D48`, carmesí oscuro `#C21833`, naranja `#FF7A18`, tinta `#1E293B`, gris `#64748B`, fondo `#F1F4F7`, línea `#DCE3E9`, éxito `#10B981`, peligro `#EF4444`), el degradado de marca, los radios (24 / 18 / 999), la sombra suave y el formato de dinero.
   *Aceptación:* el archivo existe y es la única fuente del rojo de marca en las pestañas y el login.
3. [x] **Usar el tema en las pestañas y el login.** Cambiar `#C21833`, `#EA052C` y `#94a3b8` de `app/(client-tabs)/_layout.tsx`, `app/(driver-tabs)/_layout.tsx` y `LoginVista.tsx` por los tokens.
   *Aceptación:* ningún hex de marca en esos archivos; la app se ve igual.
4. [x] **Sin imágenes de terceros en el Inicio y Explorar.** Los banners de freepik y ftcdn pasan a ser banners con el degradado de marca, un ícono y un texto. Los respaldos de picsum y via.placeholder pasan a un marcador local (fondo suave con el ícono del plato).
   *Aceptación:* `grep -r "freepik\|ftcdn\|picsum\|placeholder.com" src app` no encuentra nada.
5. [x] **Borrar las 10 vistas sin usar.**
   *Aceptación:* `tsc` y lint siguen limpios; ninguna ruta cambia.
6. [x] **Carga, error y vacío en el Inicio del cliente.** Un indicador mientras carga, un aviso con «Reintentar» si falla el servidor y un mensaje si no hay restaurantes.
   *Aceptación:* con el backend apagado se ve el aviso y no queda la pantalla en blanco.
7. [x] **Componentes base.** Pasar a React Native `Hoja`, `EncabezadoApp`, `TituloSeccion`, `AccesoRapido`, `Campo`, `BotonDegradado`, `Aviso`, `EstadoVacio`, `DialogoApp` y `BarraInferior`, con el tema de la tarea 2.
   *Aceptación:* cada componente en `src/componentes/` y usado al menos en una pantalla.
8. [x] **Llevar las pantallas a los componentes.** Primero las de cliente (Inicio, Explorar, Pedidos, Perfil), después las del repartidor (Inicio, Ganancias, Perfil, Pedido, Entrega).
   *Aceptación:* menos de 100 hex sueltos en `src/` y `app/`.
9. [x] **Diálogos propios** en lugar de `Alert.alert`.
10. [x] **Accesibilidad:** etiquetas en todos los botones con solo ícono, pestañas y campos; objetivos táctiles de 44 px o más.
11. [x] **Animaciones** `Aparece` y `Pulsa` en listas y tarjetas.
12. [x] **Pruebas de la app:** (hecho con `node --test`, sin Jest) probar el formato de dinero, el carrito (`ContextoCarrito`) y el store de sesión.
13. [x] **Imágenes nuevas:** usar las de IMAGENES-CODEX.md cuando estén generadas (ícono, splash, cabecera y pie del login, cabecera del inicio, vacíos y comida).
14. [x] **Limpieza:** quitar `console.log`, reducir los `any` y sacar los scripts `check_*.js` del backend a `backend/scripts/` (los `run_0*.js` ya se borraron).
15. [x] **Documentación:** README con capturas nuevas, como `docs/capturas/` en CrucePass.

## Estado al 22/12/2026 (después del trabajo)

`[x]` hecho, `[~]` a medias, `[ ]` pendiente.

- **Tarea 7:** están todos los componentes salvo `BarraInferior`, porque las pestañas siguen con `Tabs` de expo-router con los colores del tema. Además se agregaron `Pantalla`, `HojaApp`, `OpcionHoja`, `Chips`, `ChipEstado`, `BannerPromo`, `MarcadorImagen`, `IconoMarca`, `Aparece`, `Pulsa` y `useReducirMovimiento` (respeta «reducir movimiento»).
- **Tarea 8:** pantallas transformadas.
  - Cliente: Inicio, Explorar, Restaurante, Producto, Carrito, Mis pedidos, Seguimiento (incluye el detalle del pedido), Favoritos, Notificaciones, Perfil, Editar perfil, Cambiar contraseña, Direcciones, Métodos de pago y Ayuda.
  - Repartidor: Inicio, Aceptar pedido, Entrega en curso, Ganancias y Perfil.
  - Quedan **48** hex en `src/` y `app/`: 16 en `tokens.ts` y 8 en los colores de estado.
  - Ya no queda ningún archivo `*Estilos.ts`.
- **Tarea 9:** 0 `Alert.alert`. Se usan `DialogoApp` y `HojaApp`.
- **Tarea 10 (a medias):** hay 44 `accessibilityLabel`, con roles y estados en botones, chips y casillas. Falta revisar las pestañas y medir los objetivos táctiles.
- **Tarea 12 (pendiente):** sin Jest, para no agregar dependencias. Hoy hay 46 pruebas en el backend.
- **Tarea 13:** las 41 imágenes de Codex se usan desde `assets/images/{marca,cabeceras,promociones,vacios,ilustraciones,comida/{categorias,portadas,productos}}` con el mapa `src/tema/imagenes.ts`.
  - La migración `013_imagenes_locales.sql` cambia las URL de unsplash, pravatar y randomuser de la base por claves «comida/…».
  - Ya no hay ninguna URL de imágenes remotas en la app.
- **Tarea 14 (a medias):** quedan 70 `any` y los `check_*.js`. `migrate.js` ya no borra `_migrations` y los `run_0*.js` ya no están.

### Hecho además del plan

- **Cambio de contraseña:** endpoint `PUT /api/usuarios/:id/password` (token, dueño de la cuenta, bcrypt, reglas de `reglasClave.js`) con 6 pruebas, y su pantalla.
- **Rutas del repartidor:** `PUT /api/pedidos/:id/aceptar` y `PUT /api/pedidos/:id/estado`, con 8 pruebas. Antes Aceptar y Entrega eran simulaciones.
- **Datos reales en lugar de inventados:** Restaurante, Ganancias, Aceptar pedido, Entrega y Seguimiento.

### Fallos que existían y se corrigieron

- 8 llamadas iban a `/api/api/…` y daban 404.
- `GET /api/pedidos/:id` pedía `r.direccion` y `d.direccion`, columnas que no existen, y respondía 500. El seguimiento nunca cargaba.
- Las direcciones se guardaban en una columna inexistente, no pedían token y usaban el usuario 1 por defecto.
- El pedido se creaba con `usuario_id` 1 fijo y sin `restaurante_id`.
- El perfil del repartidor se guardaba sin token y daba 401.
- `migrate.js` volvía a correr la 009 (`DROP TABLE metodos_pago`) en cada ejecución.

### Segunda vuelta: Speedy funcional con base local

- **Rutas con token:** todo lo que tiene datos del usuario está en `backend/routes/` (`cuenta.js`, `pedidos.js`, `pedidosRepartidor.js`, `resenas.js` y `auth.js`) y toma el usuario del token. `GET /api/pedidos` respeta `?estado=` y el repartidor pide `?disponibles=1`. El servidor calcula los totales del pedido.
- **Registro** (`POST /api/registro`) y contraseñas nuevas de 8 o más caracteres con letras y números, en backend y app. Hay pantalla de registro.
- **Calificar:** endpoint sobre `resenas` (solo pedidos entregados del propio usuario, una vez, de 1 a 5 estrellas y comentario) y pantalla enlazada desde el seguimiento.
- **Base local:** base `speedy` (utf8mb4) en el MySQL de Laragon, instalada desde cero con `node migrate.js`.
  - Se corrigieron las migraciones 002 y 011, que rompían la instalación desde cero.
  - Se agregaron la 014 (datos demo con bcrypt) y la 015 (`avatar` con `DEFAULT NULL`).
  - Las cuentas están en [05_Credenciales.md](05_Credenciales.md).
- **Prueba en vivo** contra la API en el puerto 3100: 44 pasos y 11 comprobaciones extra, todos correctos.
  - Login, registro, catálogo, favoritos, direcciones, tarjetas y notificaciones.
  - Pedido con cupón, seguimiento, aceptar, en camino y entregado.
  - Ganancias, calificar y cambio de contraseña, además de los rechazos esperados (401, 403, 409 y 400).
- **Limpieza:**
  - Se quitó `react-native-maps` (la exportación web vuelve a funcionar).
  - Se borraron los `run_006…011.js`, que repetían migraciones sueltas.
  - `migration_error.log` dejó de versionarse.
  - La app acepta `EXPO_PUBLIC_API_URL` y `EXPO_PUBLIC_API_PORT`.
- **Pruebas:** hoy hay 46 en el backend.

### Pendiente

- Probar la app en un teléfono o emulador contra esta base. En el navegador (React Native Web) ya se recorrieron todas las pantallas de los cuatro perfiles (tercera vuelta).
- ~~Panel del restaurante~~: hecho en la tercera vuelta (ver abajo).
- ~~Pruebas de la app~~: hechas en la cuarta vuelta con `node --test` (sin Jest).
- ~~Accesibilidad~~: hecha en la sexta vuelta.
- ~~`any`, `console.log` y scripts sueltos~~: resueltos en la sexta vuelta.
- ~~`npx eslint .` en el backend~~: hoy `npx eslint backend` no marca errores.
- ~~Capturas nuevas en el README~~: hechas en la sexta vuelta (`docs/capturas/`).

### Cuarta vuelta: pendientes cerrados

- **Tarjetas sin marcas** (migración 020): `metodos_pago.clase` es `credito` o `debito` y se borró la columna `marca`. La app muestra «Crédito» o «Débito» con un ícono propio de tarjeta y los 4 últimos números. La prueba de marcas también busca redes y pasarelas de pago.
- **Categoría explícita de cada plato** (migración 021): `productos.categoria` con el valor correcto de los 27 platos (las Fajitas eran «Pollo»). La categoría 4 pasó de «Chifa» a «Sopas» (Sopas de la Casa). La lista sale de `routes/catalogo.js` (`?categoria=` y `/api/productos/categorias`) y Explorar arma los chips con las categorías que tienen platos.
- **Encargado para cada restaurante** (migración 022): once cuentas nuevas, todas con `Speedy2026` (ver [05_Credenciales.md](05_Credenciales.md)). El repartidor solo pasa a `en_camino` cuando la cocina marcó `listo_recojo` en los locales con encargado; la app muestra «Esperando a la cocina» y vuelve a consultar cada 10 s.
- **`npm run demo:reiniciar`** (backend): deja la base con solo los datos de demostración, idempotente. Se usó para borrar las 3 tarjetas 4242 repetidas, las dos direcciones «Trabajo», el usuario «Prueba Nueva» y los pedidos sueltos.
- **Pruebas de la app**: `npm test` en la raíz (`node --test "tests/*.test.ts"`), 22 pruebas de la lógica pura: carrito con extras y cupón, formularios, dinero, tarjetas, estados del pedido y categorías. La lógica salió de las pantallas a `src/utils/` (`carrito.ts`, `formularios.ts`, `catalogo.ts`, `tarjetas.ts`).
- `expo lint` sin advertencias (sobraba `colorScheme` en las pestañas del cliente).
- **Pruebas**: 72 en el backend y 22 en la app.
- **Arreglos vistos en el navegador**: la hoja de pago del carrito no mostraba las tarjetas si estaba elegido Efectivo (no había cómo pagar con tarjeta); las categorías Sopas, Mexicana, Cafetería, Japonesa y Parrillas del Inicio usaban la foto genérica (migración 023).

### Tercera vuelta: navegador, acceso rápido, panel del restaurante y catálogo completo

- **Acceso rápido de prueba** en el login (`CuentasDemo`, solo con `__DEV__`): un chip por cuenta (Ana, Carla, Juan y Horno). Al tocarlo se rellenan correo y contraseña; luego se pulsa Entrar.
- **Cuentas nuevas** (migración 016): `carla@gmail.com` (cliente sin datos) y `horno@gmail.com` (rol `restaurante`, encargado del Horno Napolitano por `restaurantes.propietario_id`).
- **Panel del restaurante** (`app/(restaurante-tabs)`: Pedidos `/cocina`, Menú y Perfil) y API `/api/restaurante/*` con 6 pruebas: nuevos → preparando → listo para recoger, rechazar con confirmación, entregar los de retiro, abrir/cerrar el local y platos agotados. El repartidor ya acepta pedidos que la cocina está preparando sin retroceder su estado y ve cómo va la cocina.
- **Catálogo completo con Codex**: 22 fotos de platos y 8 portadas nuevas (`docs/IMAGENES-CODEX.md` §4.4 y §4.5), enlazadas por la migración 017. Ya ningún plato comparte foto con otro de distinto tipo (el «Bife Angosto» mostraba un refresco).
- **Arreglos vistos en el navegador**:
  - Página en blanco: `import.meta` de `zustand/middleware` → `babel.config.js` con `unstable_transformImportMeta`.
  - La entrega en curso se caía al abrirla (el React Compiler leía `p.id` con el pedido en null).
  - Interruptores con el círculo verde azulado de react-native-web → componente `Interruptor`.
  - Botones dentro de botones (Favoritos, Mis pedidos) → aviso de React en web.
  - Cabecera con `ImagenFondo` (medida con onLayout) y hoja con zIndex.
  - «Sin dirección» al recoger (migración 018), «Sin teléfono» en el perfil (el login no lo devolvía), «1 guardados», marcas de vehículos (migración 019), texto de Ayuda que hablaba de un mapa inexistente.
- **Funcionalidad**: el carrito se guarda en el dispositivo y propone la primera dirección; el servidor rechaza precios menores que el del plato (antes se podía pagar Bs 1); editar perfil guarda el teléfono; editar el perfil ya no borra los datos del vehículo del repartidor; mensaje de login más claro.
- **Pruebas**: 56 en el backend.

### Quinta vuelta (23/12/2026): más funciones, animaciones, tablet y sin emojis

- **Pantallas nuevas:** Onboarding (3 pasos con imágenes de Codex), Estadísticas del cliente, Reclamos con seguimiento, Preferencias, Acerca de (términos y privacidad), Promociones y Ventas del restaurante.
- **Pantallas renovadas:** Notificaciones (filtros, agrupadas, deslizar, menú, deshacer), Historial (buscador, ordenar, repetir, compartir, reclamar), Ayuda (acordeón animado, buscador, temas), Ganancias del repartidor (gráfico semanal).
- **Backend:** migraciones 024 (reclamos y preferencias) y 025 (cupones, idempotente); rutas `soporte.js`, `cupones.js`, notificaciones una por una, `restaurante/estadisticas` y avisos automáticos de estado (`notificar.js`). `demo:reiniciar` vacía reclamos y preferencias y crea un reclamo en revisión para Ana.
- **Componentes:** Esqueleto con brillo (reemplaza al spinner en `Cargando`), ToastApp con «Deshacer», ContadorAnimado, GraficoBarras y GraficoDona (`react-native-svg`), Acordeon, FilaDeslizable, HojaApp con resorte, Grilla y `useDisposicion`. Pulsa en chips y opciones; transición entre pestañas. Todo respeta «reducir movimiento» del sistema y de Preferencias.
- **Tablet:** contenido centrado con 960 px de ancho máximo y listas en 2 o 3 columnas desde 768 px; revisado con capturas a 412×915 y 820×1180.
- **Sin emojis** en el código, los scripts y los documentos (se quitaron de los `console.log` del backend, del README y de ARCHITECTURE).
- Tarea 15 (capturas en el README) sigue pendiente. Tarea 12: hecha con `node --test` (sin Jest).

### Sexta vuelta (23/12/2026): auditoría, seguridad, soporte, tema oscuro y tamaño de texto

Detalle y tabla de cumplimiento en [AUDITORIA.md](AUDITORIA.md).

- **Seguridad:** el servidor calcula el precio con los extras del plato (409 si no coincide) y limita la cantidad a 1–50; aceptar un pedido y los cambios de la cocina son `UPDATE` condicionados (409 en carrera) y rechazar libera al repartidor; límite de intentos en el login (429); errores de MySQL ya no llegan al cliente; cuerpo JSON de hasta 100 kB.
- **Soporte:** rol `soporte` (migración 026), cuenta `soporte@gmail.com`, `/api/soporte/reclamos` y bandeja con respuesta sugerida; chip «Sara · Soporte» en el acceso rápido.
- **Cliente:** cancelar un pedido que nadie tomó; borrar direcciones (migración 027, se ocultan); la cocina y el seguimiento ven extras e instrucciones; Reclamos dice «respuesta en menos de 24 h».
- **Tema oscuro real** (Claro / Oscuro / Sistema) y **tamaño del texto** (4 escalas en `rem`) en Preferencias, guardados en el dispositivo y aplicados a toda la app sin volver al Inicio.
- **Accesibilidad:** etiquetas en las 12 pestañas, objetivos de 44 px, `KeyboardAvoidingView` en `Pantalla`.
- **Limpieza:** 0 `any`, 0 `console.log`, 27 scripts sueltos borrados, dependencias de Expo 54 al día.
- **Docs:** 01, 02, 03, 04, 05, 06, Guía maestra y ARCHITECTURE al día; README con capturas.

## Notas

- `backend/migrate.js` ya no borra la tabla `_migrations` (corregido en 41a0e26).
- La migración 012 usa `UPDATE … WHERE nombre = '<viejo>'`, así que se puede correr más de una vez sin problemas.
