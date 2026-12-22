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

1. [ ] **Quitar marcas reales.** Se renombran restaurantes, productos y bebidas en las migraciones, las semillas, `backup.sql` y las vistas de ejemplo. La migración `012_renombrar_marcas.sql` corrige una base ya cargada, y se quitan los logos alojados en Wikimedia, Twitter, TripAdvisor e Imgur.
   *Aceptación:* `backend/tests/marcas.test.js` pasa. Ninguna marca de la lista aparece fuera de la migración 012.
2. [ ] **Tema central.** Crear `src/tema/tokens.ts` con la paleta de IMAGENES-CODEX.md (carmesí `#E11D48`, carmesí oscuro `#C21833`, naranja `#FF7A18`, tinta `#1E293B`, gris `#64748B`, fondo `#F1F4F7`, línea `#DCE3E9`, éxito `#10B981`, peligro `#EF4444`), el degradado de marca, los radios (24 / 18 / 999), la sombra suave y el formato de dinero.
   *Aceptación:* el archivo existe y es la única fuente del rojo de marca en las pestañas y el login.
3. [ ] **Usar el tema en las pestañas y el login.** Cambiar `#C21833`, `#EA052C` y `#94a3b8` de `app/(client-tabs)/_layout.tsx`, `app/(driver-tabs)/_layout.tsx` y `LoginVista.tsx` por los tokens.
   *Aceptación:* ningún hex de marca en esos archivos; la app se ve igual.
4. [ ] **Sin imágenes de terceros en el Inicio y Explorar.** Los banners de freepik y ftcdn pasan a ser banners con el degradado de marca, un ícono y un texto. Los respaldos de picsum y via.placeholder pasan a un marcador local (fondo suave con el ícono del plato).
   *Aceptación:* `grep -r "freepik\|ftcdn\|picsum\|placeholder.com" src app` no encuentra nada.
5. [ ] **Borrar las 10 vistas sin usar.**
   *Aceptación:* `tsc` y lint siguen limpios; ninguna ruta cambia.
6. [ ] **Carga, error y vacío en el Inicio del cliente.** Un indicador mientras carga, un aviso con «Reintentar» si falla el servidor y un mensaje si no hay restaurantes.
   *Aceptación:* con el backend apagado se ve el aviso y no queda la pantalla en blanco.
7. [ ] **Componentes base.** Pasar a React Native `Hoja`, `EncabezadoApp`, `TituloSeccion`, `AccesoRapido`, `Campo`, `BotonDegradado`, `Aviso`, `EstadoVacio`, `DialogoApp` y `BarraInferior`, con el tema de la tarea 2.
   *Aceptación:* cada componente en `src/componentes/` y usado al menos en una pantalla.
8. [ ] **Llevar las pantallas a los componentes.** Primero las de cliente (Inicio, Explorar, Pedidos, Perfil), después las del repartidor (Inicio, Ganancias, Perfil, Pedido, Entrega).
   *Aceptación:* menos de 100 hex sueltos en `src/` y `app/`.
9. [ ] **Diálogos propios** en lugar de `Alert.alert`.
10. [ ] **Accesibilidad:** etiquetas en todos los botones con solo ícono, pestañas y campos; objetivos táctiles de 44 px o más.
11. [ ] **Animaciones** `Aparece` y `Pulsa` en listas y tarjetas.
12. [ ] **Pruebas de la app:** agregar Jest (`jest-expo`) y probar el formato de dinero, el carrito (`ContextoCarrito`) y el store de sesión.
13. [ ] **Imágenes nuevas:** usar las de IMAGENES-CODEX.md cuando estén generadas (ícono, splash, cabecera y pie del login, cabecera del inicio, vacíos y comida).
14. [ ] **Limpieza:** quitar `console.log`, reducir los `any` y sacar los scripts `check_*.js` y `run_0*.js` del backend a una carpeta `backend/scripts/`.
15. [ ] **Documentación:** README con capturas nuevas, como `docs/capturas/` en CrucePass.

## Notas

- `backend/migrate.js` borra la tabla `_migrations` en cada ejecución y vuelve a correr todas las migraciones. Las semillas no son idempotentes, así que hay que revisarlo antes de usarlo con una base con datos (va en la tarea 14).
- La migración 012 usa `UPDATE … WHERE nombre = '<viejo>'`, así que se puede correr más de una vez sin problemas.
