<div align="center">
  <img src="docs/assets/logo.svg" width="96" alt="Logo de Speedy" />
  <h1>Speedy</h1>
  <p><b>App móvil de delivery de comida con vistas de cliente y de repartidor, hecha con React Native (Expo) y una API Express + MySQL.</b></p>
  <img src="https://img.shields.io/badge/estado-prototipo%20funcional-orange?style=for-the-badge" alt="Estado: prototipo funcional" />
  <img src="https://img.shields.io/badge/Expo-54-000020?style=for-the-badge&logo=expo" alt="Expo 54" />
  <img src="https://img.shields.io/badge/React%20Native-0.81-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React Native 0.81" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 5.9" />
  <img src="https://img.shields.io/badge/Express-4-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Express 4" />
  <img src="https://img.shields.io/badge/MySQL-mysql2-4479A1?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL" />
  <img src="https://img.shields.io/badge/tests%20backend-9%20pasan-brightgreen?style=for-the-badge" alt="9 tests del backend pasan" />
  <img src="https://img.shields.io/badge/licencia-MIT-green?style=for-the-badge" alt="Licencia MIT" />
  <p>
    <a href="#-inicio-rápido">Inicio rápido</a> ·
    <a href="#-características">Características</a> ·
    <a href="#️-arquitectura">Arquitectura</a> ·
    <a href="#-pruebas">Pruebas</a> ·
    <a href="#-lo-que-todavía-no-existe">Limitaciones</a> ·
    <a href="#-contribuir">Contribuir</a>
  </p>
</div>

Speedy es un **prototipo** de app de delivery: el cliente explora restaurantes y productos, arma un carrito, crea pedidos y guarda favoritos, direcciones y métodos de pago; el repartidor tiene su propio conjunto de pantallas. Consta de una app Expo (Expo Router) y un backend Express + MySQL en `backend/`. **No es** una plataforma lista para producción: la autenticación es básica y parte del flujo del repartidor y del seguimiento es simulado (ver [limitaciones](#-lo-que-todavía-no-existe)).

## 🎬 Vista rápida

Capturas reales de la **versión web** de la app (390 × 844) conectada a la API con una base local y datos de ejemplo. Las fotos de productos, restaurantes y perfil se cargan de sitios externos; aquí se ven **imágenes de relleno** en su lugar.

<table>
 <tr>
  <td align="center" valign="top"><img src="docs/screenshots/acceso.png" width="240" alt="Inicio de sesión de Speedy"><br><sub>Inicio de sesión</sub></td>
  <td align="center" valign="top"><img src="docs/screenshots/inicio.png" width="240" alt="Inicio del cliente con promociones, categorías y restaurantes"><br><sub>Inicio del cliente</sub></td>
  <td align="center" valign="top"><img src="docs/screenshots/explorar.png" width="240" alt="Explorar productos con buscador y categorías"><br><sub>Explorar productos</sub></td>
  <td align="center" valign="top"><img src="docs/screenshots/producto.png" width="240" alt="Detalle de un producto con cantidad e instrucciones"><br><sub>Detalle del producto</sub></td>
 </tr>
 <tr>
  <td align="center" valign="top"><img src="docs/screenshots/carrito.png" width="240" alt="Carrito con delivery o retiro, dirección, pago y notas"><br><sub>Carrito y datos de entrega</sub></td>
  <td align="center" valign="top"><img src="docs/screenshots/pedidos.png" width="240" alt="Historial de pedidos con su estado y total"><br><sub>Historial de pedidos</sub></td>
  <td align="center" valign="top"><img src="docs/screenshots/perfil.png" width="240" alt="Perfil del cliente con contacto y opciones de cuenta"><br><sub>Perfil del cliente</sub></td>
  <td align="center" valign="top"><img src="docs/screenshots/ganancias.png" width="240" alt="Ganancias del repartidor con importes de ejemplo"><br><sub>Ganancias del repartidor (datos fijos)</sub></td>
 </tr>
</table>

Flujo principal tal como está implementado:

```text
Login (usuario/correo + contraseña) ──► rol cliente ─────► Inicio · Explorar · Pedidos · Perfil
                                    └─► rol repartidor ──► Inicio · Ganancias · Perfil

Cliente:    Restaurante ─► Producto ─► Carrito ─► (cupón) ─► Crear pedido ─► Seguimiento (simulado)
Repartidor: Pedido ─► Aceptar ─► Entrega activa ─► Completar   (pantallas con datos de ejemplo)
```

## ✨ Características

| Característica | Detalle |
| --- | --- |
| Dos roles | Tras el login se abre `app/(client-tabs)` o `app/(driver-tabs)` según `usuarios.rol` (`cliente` / `repartidor`). |
| Catálogo | Categorías, restaurantes y productos (con detalle) leídos de la API (`/api/categorias`, `/api/restaurantes`, `/api/productos`). La pantalla de detalle de un restaurante todavía muestra un menú fijo de ejemplo (`useRestauranteControlador.ts`). |
| Carrito | Estado en `ContextoCarrito` y pantalla de carrito; el pedido se envía a `POST /api/pedidos`. |
| Pedidos | El backend crea el pedido y su detalle dentro de una transacción MySQL y asigna un repartidor `disponible` si es delivery. Listado y detalle de pedidos. |
| Cupones | `POST /api/cupones/validar` reconoce tres códigos fijos escritos en el código (`WELCOME20`, `ENVIOFREE`, `SPEEDY5`); no lee la tabla `cupones`. |
| Favoritos, direcciones, métodos de pago, notificaciones | Endpoints propios en la API y pantallas correspondientes en `app/`. |
| Sesión persistente | Store de Zustand con `AsyncStorage` (`useAuthStore`). |
| Seguimiento con mapa | `react-native-maps` con una animación **simulada en el cliente** (temporizador de 20 s); no lee la posición real de un repartidor. |
| Ganancias del repartidor | La pestaña **Ganancias** muestra importes fijos de ejemplo. Existe otra vista (`GananciasVista.tsx`) que consulta la API, pero la pestaña aún no la usa. |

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
src/estilos/        Estilos por pantalla
src/context/        Carrito y favoritos (Context API)
src/stores/         useAuthStore (Zustand + AsyncStorage)
src/servicios/      BaseDeDatos.ts: cliente HTTP hacia la API
src/modelos/        Tipos TypeScript
backend/            server.js (API), migrate.js, migrations/*.sql, scripts de siembra y diagnóstico
database/           Esquema y datos iniciales alternativos
docs/               Documentación (estructura, comandos, esquema de BD, guía maestra)
```
</details>

## 🚀 Inicio rápido

| Requisito | Notas |
| --- | --- |
| Node.js | Sin `engines` declarado; Expo 54 requiere una versión LTS reciente |
| MySQL | Servidor local (p. ej. Laragon o XAMPP) |
| Expo Go o emulador | Para ejecutar en móvil |

1. Instala las dependencias de la app y del backend:
   ```bash
   npm install
   cd backend && npm install
   ```
2. Copia `backend/.env.example` a `backend/.env` y configúralo (`PORT`, `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`; la base por defecto se llama `Speedy`).
3. Crea el esquema y los datos de ejemplo (el script crea la base si no existe y aplica `backend/migrations/*.sql`):
   ```bash
   cd backend && node migrate.js
   ```
4. Arranca la API y luego la app:
   ```bash
   cd backend && npm start     # API en http://0.0.0.0:3000
   npx expo start              # desde la raíz; también npm run android | ios | web
   ```
5. En un dispositivo físico la app deduce la IP del servidor desde Expo; si aparece `Network request failed`, fija tu IP en `src/servicios/BaseDeDatos.ts` (ver `ARCHITECTURE.md`).

> **Probado** con MariaDB 10.11 y la versión web; no se probó en un teléfono. `node migrate.js` se detiene en `002_add_order_details.sql` porque la columna `metodo_pago` ya existe en `001_initial_schema.sql`. Para seguir, aplica los `.sql` de `backend/migrations/` en orden alfabético con `mysql --force`, que omite ese error.
>
> Para la versión web también hubo que reemplazar `react-native-maps` por un componente vacío y usar la versión CommonJS de `zustand` en la configuración de Metro; esos ajustes no están en el repositorio.

<details>
<summary>Variables de entorno (backend/.env)</summary>

| Variable | Uso | Valor por defecto en el código |
| --- | --- | --- |
| `PORT` | Puerto de la API | `3000` |
| `DB_HOST` | Host MySQL | `localhost` |
| `DB_USER` | Usuario MySQL | `root` |
| `DB_PASSWORD` | Contraseña MySQL | vacío |
| `DB_NAME` | Nombre de la base | `Speedy` |
| `JWT_SECRET` | Firma de los JWT | obligatorio si `NODE_ENV=production` (en desarrollo usa un valor de prueba) |
| `CORS_ORIGINS` | Orígenes web permitidos (separados por comas) | `http://localhost:8081,http://localhost:19006` |
</details>

## 🧪 Pruebas

El backend tiene tests con `node:test` (`cd backend && npm test`) para hash de contraseñas, JWT, middleware y las rutas de login/perfil con una base simulada. No hay tests de la app ni CI. Solo hay `npm run lint` (`expo lint`, ESLint con `eslint-config-expo`). Los scripts `backend/check_*.js` y `backend/seed_*.js` son utilidades de diagnóstico y siembra, no tests.

## 🔒 Seguridad

Estado real, **no apto para producción**:

- Contraseñas con bcrypt (las cuentas antiguas en texto plano se aceptan una vez y se re-guardan con hash al iniciar sesión). `POST /api/login` devuelve un JWT (HS256, 12 h) firmado con `JWT_SECRET` (obligatorio en producción). Con token y comprobación de propietario: perfil (`/api/usuarios/:id`, que ya no devuelve la contraseña) y métodos de pago (`/api/pagos`). **Sin proteger todavía:** pedidos, favoritos, direcciones, notificaciones y demás rutas.
- CORS limitado a los orígenes de `CORS_ORIGINS` (por defecto los de Expo web en localhost); las apps nativas no envían `Origin`.
- `backend/.env` y `CREDENCIALES.md` ya no se versionan (usa `backend/.env.example`; los usuarios de prueba los crean las migraciones/seeds). Como estuvieron en el historial de git, rota las credenciales de MySQL y las contraseñas de los usuarios de prueba que hayas usado.

## 🚧 Lo que todavía no existe

- Autorización por rol y token en el resto de rutas de la API (hoy solo perfil y métodos de pago).
- Seguimiento en tiempo real: mapa y estado se animan con un temporizador local; no hay WebSockets ni GPS del repartidor.
- Flujo de repartidor conectado: `PedidoAceptacionVista` usa datos de ejemplo y no llama a la API; no hay endpoint para cambiar el estado de un pedido.
- Cupones desde base de datos: **es una demo por diseño**. Hoy `POST /api/cupones/validar` acepta tres códigos fijos escritos en `server.js` (`WELCOME20`, `ENVIOFREE`, `SPEEDY5`) y no lee la tabla `cupones`.
- Pagos reales: los métodos de pago solo se guardan y listan.
- Detalle de restaurante y ganancias del repartidor conectados a la API: hoy muestran datos fijos.
- Pruebas de la app, CI y guía de despliegue (el backend sí tiene 9 pruebas).
- El README anterior era la plantilla de `create-expo-app` y no describía el proyecto.

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Para errores o ideas, abre un [issue](../../issues/new). Para cambios de código, haz un fork, crea una rama y envía un pull request explicando qué cambia y cómo lo probaste.

## 📄 Licencia

[MIT](LICENSE).

<div align="center"><sub>Hecho por Luiss2080 · Speedy, prototipo de delivery con Expo y Express</sub></div>
