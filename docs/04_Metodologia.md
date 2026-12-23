# 04_Metodología de Desarrollo

## Flujo de Trabajo

1.  **Diseño (Vista)**: Los componentes visuales van en `src/vistas` y `src/componentes`, con estilos en `className` (NativeWind). `style` solo para imágenes, valores animados o calculados.
2.  **Lógica (Controlador)**: Estados, llamadas a la API y validaciones en hooks de `src/controladores`; la lógica pura (cuentas del carrito, validaciones, estados) en `src/utils`, con pruebas en `tests/`. Las vistas solo «pintan» datos.
3.  **Datos (Modelo/Servicio)**:
    - Las interfaces TS (`src/modelos/tipos.ts`) definen la estructura, también de las respuestas de la API.
    - `BaseDeDatos.ts` centraliza las llamadas HTTP a la API; el SQL vive solo en el backend.
    - Los datos iniciales salen de las migraciones (`backend/migrations/*.sql`) y de `npm run demo:reiniciar` (patrón «seed»).

## Patrones Utilizados

- **Separation of Concerns (SoC)**: Vistas tontas, controladores inteligentes.
- **Provider Pattern**: Estados globales (Favoritos, Carrito) accesibles desde cualquier pantalla.
- **Persistence**: Los datos críticos (usuarios, direcciones, pedidos) se guardan en MySQL a través de la API. En el dispositivo, con AsyncStorage, solo la sesión, el carrito y las preferencias de apariencia.
- **El servidor manda**: precios, totales, descuentos y permisos se calculan y revisan en el backend; la app solo muestra.

## Estándares

- Nombres de archivos en PascalCase (`MiComponente.tsx`); utilidades en camelCase (`estadosPedido.ts`).
- Variables y funciones en camelCase (`miFuncion`).
- Interfaces en PascalCase (`MiInterfaz`).
- Textos en español, tratando de «tú», sin emojis (íconos vectoriales).
- Commit por cada cambio, con mensaje en español.
