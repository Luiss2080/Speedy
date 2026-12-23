# 02_Dependencias Principales

## Core

- **`expo`** (SDK 54): Framework principal.
- **`react-native`** (0.81): Motor de renderizado móvil; en el navegador, `react-native-web`.
- **`expo-router`**: Navegación basada en archivos, con rutas tipadas.

## UI y estilos

- **`nativewind`** + **`tailwindcss`** 3: estilos con `className`. Los colores del tema son variables CSS (`global.css`) y los tamaños de texto van en `rem` para la opción «Tamaño del texto».
- **`expo-linear-gradient`**: Degradados de marca.
- **`@expo/vector-icons`**: Íconos vectoriales (Ionicons, FontAwesome). La app no usa emojis.
- **`react-native-svg`**: Gráficos de barras y dona.
- **`expo-haptics`**: Vibración suave (se puede apagar en Preferencias).
- **`expo-image-picker`**: Foto de perfil.

## Datos

- La app no tiene base local: todo pasa por la API (`src/servicios/BaseDeDatos.ts`) hacia MySQL. `expo-sqlite` y `react-native-maps` ya no se usan (se quitaron para que la versión web funcione).
- **`@react-native-async-storage/async-storage`**: Sesión, carrito, tema y tamaño de texto guardados en el dispositivo.
- **`expo-location`**: Instalada; hoy no hay mapa ni GPS del repartidor.

## Gestión de estado

- **Zustand** (`useAuthStore`, `usePreferencias`, toast) con `persist`.
- **React Context API**: Carrito y Favoritos.
- **Hooks** de `src/controladores/` con la lógica de cada pantalla.

## Backend (`backend/package.json`)

- **`express`** 4, **`mysql2`**, **`cors`**, **`dotenv`**.
- **`bcryptjs`** (contraseñas) y **`jsonwebtoken`** (JWT HS256, 12 h).
