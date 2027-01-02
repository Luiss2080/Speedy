<div align="center">
  <img src="docs/assets/logo.svg" width="96" alt="Logo de Speedy" />
  <h1>Speedy</h1>
  <p><b>App móvil de delivery de comida con vistas de cliente, repartidor, restaurante y soporte, hecha con React Native (Expo) y una API Express + MySQL.</b></p>
  <img src="https://img.shields.io/badge/estado-prototipo%20funcional-orange?style=for-the-badge" alt="Estado: prototipo funcional" />
  <img src="https://img.shields.io/badge/Expo-54-000020?style=for-the-badge&logo=expo" alt="Expo 54" />
  <img src="https://img.shields.io/badge/React%20Native-0.81-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React Native 0.81" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 5.9" />
  <img src="https://img.shields.io/badge/Express-4-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Express 4" />
  <img src="https://img.shields.io/badge/MySQL-mysql2-4479A1?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL" />
  <img src="https://img.shields.io/badge/tests-110%20%2B%2049-brightgreen?style=for-the-badge" alt="110 pruebas del backend y 49 de la app" />
  <img src="https://img.shields.io/badge/licencia-MIT-green?style=for-the-badge" alt="Licencia MIT" />
  <img src="https://img.shields.io/github/last-commit/Luiss2080/Speedy" alt="Último commit" />
  <p>
    <a href="#-inicio-rápido">Inicio rápido</a> ·
    <a href="#-características">Características</a> ·
    <a href="#️-arquitectura">Arquitectura</a> ·
    <a href="#-pruebas">Pruebas</a> ·
    <a href="#-lo-que-todavía-no-existe">Limitaciones</a> ·
    <a href="#-contribuir">Contribuir</a>
  </p>
</div>

Speedy es un **prototipo** de app de delivery: el cliente explora restaurantes y productos, arma un carrito, crea pedidos y guarda favoritos, direcciones y métodos de pago; el repartidor tiene su propio conjunto de pantallas. Consta de una app Expo (Expo Router) y un backend Express + MySQL en `backend/`. Todo el recorrido funciona contra la API: pedir, seguir, aceptar, entregar y calificar. Las rutas con datos de usuario piden token. **No es** una plataforma lista para producción (ver [limitaciones](#-lo-que-todavía-no-existe)).

## 🎬 Vista rápida

<p align="center">
  <img src="docs/screenshots/tablet-inicio-vista.png" width="85%" alt="Inicio del cliente de Speedy con saludo, buscador, banners de envío gratis y 2x1 en pizzas, accesos rápidos, categorías y locales recomendados" />
</p>

<sub>Capturas reales de la app en el navegador (Expo web, Chromium headless) contra la base de demostración: tableta 820 px de ancho, celular 390 × 844 a doble densidad.</sub>

| Explorar platos | Detalle del plato con extras |
|---|---|
| <img src="docs/screenshots/tablet-explorar.png" alt="Explorar con 27 platos, buscador, filtros por categoría y precios en Bs" /> | <img src="docs/screenshots/tablet-producto.png" alt="Hamburguesa Doble Brava con adicionales, bebidas, indicaciones para la cocina y botón Agregar con el monto" /> |
| **Carrito** | **Seguimiento del pedido** |
| <img src="docs/screenshots/tablet-carrito.png" alt="Carrito con delivery o retiro, dirección, método de pago, cupón, notas y resumen con subtotal, envío y total en Bs" /> | <img src="docs/screenshots/tablet-seguimiento.png" alt="Pedido entregado con línea de tiempo, datos del repartidor, dirección de entrega y detalle del pedido" /> |
| **Historial de pedidos** | **Estadísticas de gasto** |
| <img src="docs/screenshots/tablet-pedidos.png" alt="Historial con buscador, filtros por estado, pedidos entregados y botón Repetir pedido" /> | <img src="docs/screenshots/tablet-estadisticas.png" alt="Estadísticas con gasto total, pedidos entregados, promedio, gasto por mes y reparto por local" /> |

**Versión móvil (390×844)**

| Acceso | Inicio | Menú de un local |
|---|---|---|
| <img src="docs/screenshots/movil-acceso.png" width="260" alt="Inicio de sesión de Speedy con acceso rápido de prueba por rol" /> | <img src="docs/screenshots/movil-inicio.png" width="260" alt="Inicio del cliente en celular con buscador, banner de envío gratis, accesos rápidos y categorías" /> | <img src="docs/screenshots/movil-restaurante.png" width="260" alt="Menú del Horno Napolitano con calificación, tiempo de entrega, envío en Bs y platos" /> |

**Otros roles** (repartidor, soporte y restaurante, con las cuentas de demostración)

| Repartidor | Soporte | Menú del restaurante |
|---|---|---|
| <img src="docs/screenshots/panel-repartidor.png" width="260" alt="Inicio del repartidor con estado Disponible, pedidos disponibles y accesos a entrega, ganancias y perfil" /> | <img src="docs/screenshots/panel-soporte.png" width="260" alt="Bandeja de soporte con reclamos por estado y un reclamo en revisión" /> | <img src="docs/screenshots/panel-menu.png" width="260" alt="Menú del local con platos por categoría y interruptor de disponibilidad" /> |

Más capturas (tema oscuro, tableta y texto grande) en [`docs/capturas/`](docs/capturas/).

```text
Login / Registro ──► rol cliente ─────► Inicio · Explorar · Pedidos · Perfil
                 ├─► rol repartidor ──► Inicio · Ganancias · Perfil
                 ├─► rol restaurante ─► Pedidos (cocina) · Menú · Perfil
                 └─► rol soporte ─────► Reclamos · Perfil

Cliente:    Restaurante ─► Producto ─► Carrito ─► (cupón) ─► Hacer pedido ─► Seguimiento ─► Calificar
Restaurante: Nuevo ─► Preparar ─► Listo para recoger ─► (retiro: entregado en el local)
Repartidor: Pedidos disponibles ─► Aceptar ─► Ya lo recogí (en camino) ─► Entregado ─► Ganancias
```

## ✨ Características

| Característica | Detalle |
| --- | --- |
| Cuatro roles | Tras el login se abre `app/(client-tabs)`, `app/(driver-tabs)`, `app/(restaurante-tabs)` o `app/(soporte-tabs)` según `usuarios.rol` (`cliente` / `repartidor` / `restaurante` / `soporte`). |
| Soporte | `/api/soporte/reclamos` (solo rol `soporte`, migración 026): bandeja con filtros, pasar a revisión y responder (con respuesta sugerida); el cliente recibe una notificación. |
| Panel del restaurante | `/api/restaurante/*` (cuenta con `restaurantes.propietario_id`): pedidos del local por etapa, pasar a `preparando` y `listo_recojo`, rechazar, entregar los de retiro, abrir/cerrar el local y marcar platos agotados. |
| Registro | `POST /api/registro`: cliente nuevo con contraseña de 8 o más caracteres con letras y números (bcrypt). |
| Catálogo | Categorías, restaurantes y productos con extras (`/api/categorias`, `/api/restaurantes`, `/api/productos?categoria=`, `/api/productos/categorias`). Cada plato guarda su categoría en `productos.categoria` (migración 021) y Explorar la usa tal cual. Las imágenes son locales (`assets/images/…`). |
| Pedidos | `POST /api/pedidos` con token. El servidor comprueba restaurante, platos (disponibles y con un precio no menor al de la base) y dirección, y calcula subtotal, envío, descuento y total. La app manda solo el código del cupón (`cupon`): el servidor revisa vigencia, pedido mínimo y usos, calcula el descuento sin pasar del subtotal (envío gratis descuenta el envío) e ignora cualquier `descuento` o `total` del cuerpo. El uso queda en `cupones_usuario`. El carrito se guarda en el dispositivo. |
| Seguimiento | Estado real del pedido, actualizado cada 15 s, con línea de tiempo, repartidor y detalle. |
| Repartidor | Ve los pedidos disponibles con el estado de la cocina, los acepta y los avanza a `en_camino` y `entregado` (`PUT /api/pedidos/:id/aceptar` y `/estado`). En los locales con encargado (hoy todos) solo puede salir cuando la cocina marcó «listo para recoger»; mientras tanto ve «Esperando a la cocina». Las ganancias salen de los envíos entregados. |
| Calificar | `POST /api/pedidos/:id/resena`: de 1 a 5 estrellas para el restaurante y el repartidor, con comentario. Actualiza los promedios. |
| Cuenta | Favoritos, direcciones, tarjetas (crédito o débito y 4 últimos números, sin la red de pago), notificaciones, editar perfil y cambiar contraseña. |
| Cupones y promociones | Tabla `cupones` (migración 025): `GET /api/cupones` (vigentes) y `POST /api/cupones/validar` con pedido mínimo. Pantalla Promociones con «Usar en mi carrito». |
| Notificaciones | Avisos automáticos cuando el pedido cambia de estado (`backend/notificar.js`, respeta las preferencias). Filtros, agrupadas por fecha, deslizar para marcar o borrar con «Deshacer», insignia en el inicio. |
| Historial | Buscador, filtros con conteo, ordenar por fecha o monto, agrupado por fecha, repetir pedido con los precios de hoy, compartir y reclamar. |
| Estadísticas | Cliente: gasto por mes (barras) y por local (dona). Repartidor: ganancias de los últimos 7 días. Restaurante: ventas por día y platos más pedidos (`GET /api/restaurante/estadisticas`). Gráficos con `react-native-svg`. |
| Ayuda y reclamos | Preguntas frecuentes en acordeón con buscador y temas. Reclamos de pedido (`/api/reclamos`, migración 024) con seguimiento recibido → en revisión → resuelto, respuesta de soporte y aviso de «respuesta en menos de 24 h». Cancelar un pedido que nadie tomó y borrar direcciones. |
| Preferencias | `/api/preferencias` (migración 024): avisos de pedidos y promociones, vibración y reducir animaciones, guardados en la cuenta. Tema Claro / Oscuro / Sistema y tamaño del texto (4 escalas), guardados en el dispositivo. Acerca de con versión, términos y privacidad. |
| Bienvenida | Onboarding de tres pasos la primera vez, con «Saltar». |
| Celular y tablet | `useDisposicion` (ancho real con `useWindowDimensions`): desde 768 px el contenido se centra con ancho máximo de 960 px, las listas van en 2 o 3 columnas y las hojas, diálogos, toast y pestañas se centran. |
| Interfaz | Tema propio (`src/tema/`), componentes al estilo de CrucePass (`src/componentes/`), estados de carga, error y vacío, `DialogoApp`/`HojaApp` en lugar de `Alert` y animaciones que respetan «reducir movimiento». |

## 🏗️ Arquitectura

```mermaid
flowchart LR
    subgraph App["App Expo (app/ + src/)"]
        R["Expo Router<br/>(client-tabs / driver-tabs)"]
        V["Vistas + Controladores<br/>(patrón MVC en español)"]
        S["Zustand + Context<br/>(sesión, carrito, favoritos)"]
        SVC["servicios/BaseDeDatos.ts<br/>(fetch a la API)"]
        R --> V --> S
        V --> SVC
    end
    subgraph API["backend/server.js (Express)"]
        E["Endpoints /api/*"]
        P["Pool mysql2"]
        E --> P
    end
    DB[("MySQL<br/>base Speedy")]
    SVC -- "HTTP :3000" --> E
    P --> DB
```

<details>
<summary>Estructura de carpetas</summary>

```text
app/                Rutas de Expo Router: (client-tabs), (driver-tabs), carrito, producto, restaurante, seguimiento, perfil…
src/vistas/         Pantallas (subcarpetas cliente/ y repartidor/)
src/controladores/  Hooks con la lógica de cada pantalla
src/componentes/    Componentes base (Pantalla, Hoja, Campo, BotonDegradado, HojaApp, DialogoApp…)
src/tema/           tokens.ts (colores, radios, Bs), imagenes.ts (mapa de imágenes locales) y nativewind.ts
tailwind.config.js  Tokens de Speedy para NativeWind: los estilos van en className (Tailwind); style solo para
                    imágenes, valores animados o calculados y componentes de terceros
src/context/        Carrito y favoritos (Context API)
src/stores/         useAuthStore (Zustand + AsyncStorage)
src/servicios/      BaseDeDatos.ts: cliente HTTP hacia la API
src/modelos/        Tipos TypeScript
backend/            server.js, routes/ (auth, catalogo, cuenta, pedidos, repartidor, panel del restaurante, reseñas), migrate.js, migrations/*.sql, scripts/reiniciarDemo.js, tests/
tests/              Pruebas de la app (lógica pura de src/utils, node --test)
database/           Esquema y datos iniciales alternativos
docs/               Documentación (estructura, comandos, esquema de BD, guía maestra)
```
</details>

## 🚀 Inicio rápido

| Requisito | Notas |
| --- | --- |
| Node.js | LTS reciente (Expo 54) |
| MySQL 8 | Local, por ejemplo el de Laragon (`root` sin contraseña) |
| Expo Go o emulador | Para ejecutar en el móvil |

1. Instala las dependencias de la app y del backend:
   ```bash
   npm install
   cd backend && npm install
   ```
2. Crea `backend/.env` a partir de `backend/.env.example`:
   ```ini
   PORT=3000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=speedy
   JWT_SECRET=<cadena larga y aleatoria>
   ```
   Para generar el secreto: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. `backend/.env` no se versiona.
3. Crea la base y los datos de demostración. El script crea la base `speedy` (utf8mb4) si no existe, aplica `backend/migrations/*.sql` en orden y anota cada una en `_migrations` para no repetirla:
   ```bash
   cd backend && node migrate.js
   ```
4. Arranca la API y luego la app:
   ```bash
   cd backend && npm start     # API en http://0.0.0.0:3000
   npx expo start              # desde la raíz; también npm run android | ios | web
   ```
5. Entra con las cuentas de [docs/05_Credenciales.md](docs/05_Credenciales.md) (`cliente@gmail.com`, `carla@gmail.com`, `moto@gmail.com`, `horno@gmail.com` o el encargado de cualquier otro local, contraseña `Speedy2026`). En desarrollo, la fila **«Acceso rápido de prueba»** del login las rellena con un toque.
6. Después de probar, vuelve a la base de demostración con `cd backend && npm run demo:reiniciar` (borra pedidos y cuentas de prueba; ver [docs/03_Comandos.md](docs/03_Comandos.md)).

### Ver la app en el navegador (sin emulador)

Toda la app funciona con React Native Web. Con la API en otro puerto (por ejemplo 3200) y Expo web en el 8084:

```bash
cd backend && PORT=3200 CORS_ORIGINS=http://localhost:8084 npm start
EXPO_PUBLIC_API_PORT=3200 npx expo start --web --port 8084   # abre http://localhost:8084
```

- `babel.config.js` activa `unstable_transformImportMeta`: sin eso la página queda en blanco («Cannot use 'import.meta' outside a module», por `zustand/middleware`).
- No arranques Expo con `CI=1` mientras editas: en ese modo Metro no vigila los archivos y sigue sirviendo el código viejo.
- Para ver el tamaño de un teléfono, usa las herramientas de desarrollo del navegador (412 × 915).

La app busca la API en la IP de la computadora que sirve Metro, en el puerto 3000. Si la API corre en otro puerto o en otra máquina, arranca Expo con `EXPO_PUBLIC_API_PORT=3100` o con `EXPO_PUBLIC_API_URL=http://192.168.1.15:3100/api`.

<details>
<summary>Variables de entorno (backend/.env)</summary>

| Variable | Uso | Valor por defecto en el código |
| --- | --- | --- |
| `PORT` | Puerto de la API | `3000` |
| `DB_HOST` | Host MySQL | `localhost` |
| `DB_USER` | Usuario MySQL | `root` |
| `DB_PASSWORD` | Contraseña MySQL | vacío |
| `DB_NAME` | Nombre de la base | `Speedy` (usa `speedy`) |
| `JWT_SECRET` | Firma de los JWT | obligatorio si `NODE_ENV=production` (en desarrollo usa un valor de prueba) |
| `CORS_ORIGINS` | Orígenes web permitidos (separados por comas) | `http://localhost:8081,http://localhost:19006` |
</details>

## 🧪 Pruebas

```bash
cd backend && npm test     # 110 pruebas con node:test y un pool MySQL falso
npm test                   # 49 pruebas de la app (lógica pura y revisiones estáticas, node --test)
npx tsc --noEmit           # tipos de la app
npm run lint               # expo lint
```

Las pruebas cubren contraseñas y JWT, login, registro, perfil (con teléfono) y cambio de contraseña, rutas de la cuenta, pedidos (incluido el precio mínimo de cada plato), rutas del repartidor (incluida la espera a «listo para recoger»), el panel del restaurante, el catálogo por categoría, las cuentas de encargado, reseñas, el precio con extras, las carreras al aceptar, el límite de intentos del login, el panel de soporte, cancelar pedidos y borrar direcciones. También revisan que las consultas solo usen columnas del esquema, que las claves de imagen existan y que no haya marcas reales (tampoco redes de pago).

Las pruebas de la app (`tests/*.test.ts`) cubren los totales del carrito con extras y cupones, las validaciones de los formularios, el formato del dinero y de las tarjetas, los estados del pedido, las categorías de Explorar, el tema y el tamaño de texto, los reclamos y que no vuelvan los `any`, los `console.log` ni los botones de menos de 44 px. Node 24 quita los tipos de TypeScript, así que no hace falta Jest ni tsx.

## 🔒 Seguridad

Estado real, **no apto para producción**:

- Contraseñas con bcrypt (8 o más caracteres con letras y números para las nuevas). Las cuentas antiguas en texto plano se aceptan una vez y se vuelven a guardar con hash. `POST /api/login` y `POST /api/registro` devuelven un JWT (HS256, 12 h) firmado con `JWT_SECRET`.
- Piden token y toman el usuario del token, no del cuerpo ni de la URL: perfil, cambio de contraseña, favoritos, direcciones, tarjetas, notificaciones, pedidos (crear, listar y detalle), acciones del repartidor y reseñas. Catálogo y cupones son públicos.
- El servidor calcula el precio de cada línea con el plato y sus extras (409 si la app manda otro), limita la cantidad a 1–50 y calcula totales y descuentos.
- Aceptar un pedido y los cambios de la cocina son `UPDATE` condicionados al estado leído: dos repartidores a la vez no pueden quedarse con el mismo pedido.
- `POST /api/login`: 8 intentos fallidos en 15 min por usuario (30 por IP) → 429.
- Los errores de MySQL no llegan al cliente («Error en el servidor»); cuerpo JSON de hasta 100 kB.
- CORS limitado a los orígenes de `CORS_ORIGINS`; las apps nativas no envían `Origin`.
- `backend/.env` no se versiona. Las migraciones 014, 016, 022 y 026 dejan contraseñas de demo conocidas: no las apliques en producción.

## 🚧 Lo que todavía no existe

- Tiempo real: el seguimiento consulta el estado cada 15 s. No hay WebSockets, GPS del repartidor ni mapa.
- Pagos reales (las tarjetas solo se guardan).
- Notificaciones push: las notificaciones son filas de la base (se crean solas al cambiar el estado del pedido).
- Pruebas de interfaz de la app (hoy solo se prueba la lógica pura), CI y guía de despliegue.

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Para errores o ideas, abre un [issue](../../issues/new). Para cambios de código, crea una rama, haz commits pequeños y envía un pull request explicando qué cambia y cómo lo probaste.

## 📄 Licencia

[MIT](LICENSE).

<div align="center"><sub>Hecho por Luiss2080 · Speedy, prototipo de delivery con Expo y Express</sub></div>
