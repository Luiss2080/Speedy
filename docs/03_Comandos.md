# 03_Comandos del Proyecto

## Scripts de Ejecución (`package.json`)

### Iniciar Proyecto (Recomendado)

```bash
npm run start:offline
```

_Inicia el servidor de desarrollo omitiendo comprobaciones de red (evita errores de fetch)._

### Iniciar Estándar

```bash
npx expo start
```

_Comando estándar de Expo._

### Limpiar Caché

```bash
npx expo start -c
```

_Útil si tienes problemas de estilos o dependencias "pegadas"._

## Ver la app en el navegador

```bash
cd backend && PORT=3200 CORS_ORIGINS=http://localhost:8084 npm start
EXPO_PUBLIC_API_PORT=3200 npx expo start --web --port 8084
```

_Si no aparecen clases nuevas de Tailwind, reinicia Expo con `--clear`._

## Dependencias de Expo

```bash
npx expo install --check   # avisa si algún paquete no es la versión que pide el SDK
npx expo install --fix     # las corrige
```

## Verificación de Tipos

```bash
npx tsc --noEmit
```

_Ejecuta el compilador de TypeScript para buscar errores sin generar archivos._

## Reiniciar la base de demostración

```bash
cd backend && npm run demo:reiniciar
```

_Deja la base local `speedy` con solo los datos de demostración (ver [05_Credenciales.md](05_Credenciales.md)). Primero aplica las migraciones pendientes. Luego borra las cuentas que no son de la demo (las que crea el registro al probar) y todos los pedidos, reseñas, tarjetas, direcciones, favoritos y notificaciones. Después vuelve a crear los de la demo: Ana con la dirección «Casa», una tarjeta de crédito 4242, 2 favoritos, 2 notificaciones y 2 pedidos entregados (el de Parrilla Brava ya calificado y el del Café Grano de Oro por calificar). Por último devuelve todas las contraseñas a `Speedy2026`, abre los locales, repone los platos agotados y recalcula las calificaciones._

_Es idempotente: correrlo dos veces deja lo mismo. Se niega a correr con `NODE_ENV=production`. Lee la conexión de `backend/.env`._

## Pruebas

```bash
npm test                 # pruebas de la app (lógica pura, node --test: Node 24 quita los tipos, sin Jest ni tsx)
cd backend && npm test   # pruebas del backend (node --test y un pool MySQL falso)
npx tsc --noEmit
npx expo lint
```
