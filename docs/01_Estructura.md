# 01_Estructura del Proyecto

## Estructura de Carpetas (MVC)

El proyecto sigue una arquitectura **Modelo-Vista-Controlador (MVC)** adaptada a React Native con Expo. Los datos viven en el backend (Express + MySQL); la app no tiene base local.

- **`app/`**: Rutas y navegación (Expo Router, rutas tipadas).
  - `_layout.tsx`: Configuración global (contextos, tema claro u oscuro, tamaño de texto, toast).
  - `(client-tabs)/`: Pestañas del cliente (Inicio, Explorar, Pedidos, Perfil).
  - `(driver-tabs)/`: Pestañas del repartidor (Inicio, Ganancias, Perfil).
  - `(restaurante-tabs)/`: Pestañas del encargado del local (Pedidos de la cocina, Menú, Perfil).
  - `(soporte-tabs)/`: Pestañas de soporte (Reclamos, Perfil).
  - El resto (`carrito`, `producto/[id]`, `restaurante/[id]`, `seguimiento/[id]`, `perfil/*`, `repartidor/*`, `panel/*`…) son pantallas apiladas.

- **`src/`**: Código fuente principal.
  - **`modelos/`**: Tipos TypeScript (`tipos.ts`), incluidas las filas que devuelve la API.
  - **`vistas/`**: Pantallas (subcarpetas `cliente/`, `repartidor/`, `restaurante/`, `soporte/` y `comun/`).
  - **`controladores/`**: Hooks con la lógica de cada pantalla.
  - **`componentes/`**: Componentes base (Pantalla, Hoja, Campo, BotonDegradado, HojaApp, DialogoApp, Chips…).
  - **`tema/`**: `tokens.ts` (paleta clara y oscura, tonos, formato de dinero), `useColores.ts`, `apariencia.ts` (tema y tamaño de texto) e `imagenes.ts`.
  - **`context/`**: Estados globales (Carrito, Favoritos).
  - **`stores/`**: Sesión (`useAuthStore`) y Preferencias (`usePreferencias`), con Zustand y AsyncStorage.
  - **`servicios/`**: `BaseDeDatos.ts`, el cliente HTTP de la API.
  - **`utils/`**: Lógica pura con pruebas (carrito, formularios, estados, reclamos, apariencia…).

- Los estilos van en `className` (NativeWind / Tailwind, `tailwind.config.js` y `global.css`); no hay carpeta `estilos/`.
- **`assets/`**: Imágenes, fuentes y recursos estáticos.
- **`tests/`**: Pruebas de la lógica de la app (`node --test`).
- **`backend/`**: API Express (`server.js`, `routes/`, `migrations/`, `scripts/reiniciarDemo.js`, `tests/`).
