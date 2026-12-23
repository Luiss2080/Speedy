# 06_Esquema y Semillas de Base de Datos

Este documento sirve como registro histórico de la estructura de la base de datos y los datos de prueba iniciales (seeders) utilizados en la aplicación.

## 1. Tablas (Esquema)

### Usuarios

```sql
CREATE TABLE IF NOT EXISTS usuarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  avatar TEXT
);
```

### Categorías

```sql
CREATE TABLE IF NOT EXISTS categorias (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  icono TEXT NOT NULL,
  color TEXT NOT NULL
);
```

### Restaurantes

```sql
CREATE TABLE IF NOT EXISTS restaurantes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  descripcion TEXT,
  imagen TEXT,
  calificacion REAL,
  tiempo_estimado TEXT,
  categoria_id INTEGER,
  envio REAL DEFAULT 0
);
```

### Productos

```sql
CREATE TABLE IF NOT EXISTS productos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  restaurante_id INTEGER NOT NULL,
  nombre TEXT NOT NULL,
  descripcion TEXT,
  precio REAL NOT NULL,
  imagen TEXT,
  categoria TEXT,
  FOREIGN KEY (restaurante_id) REFERENCES restaurantes(id)
);
```

### Direcciones

```sql
CREATE TABLE IF NOT EXISTS direcciones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER DEFAULT 1,
  titulo TEXT NOT NULL,
  direccion TEXT NOT NULL,
  referencia TEXT,
  icono TEXT DEFAULT 'map-marker'
);
```

### Pedidos

```sql
CREATE TABLE IF NOT EXISTS pedidos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER NOT NULL,
  fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
  total REAL NOT NULL,
  estado TEXT NOT NULL,
  restaurante TEXT,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);
```

### Detalle de Pedido

```sql
CREATE TABLE IF NOT EXISTS detalle_pedido (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pedido_id INTEGER NOT NULL,
  producto_id INTEGER NOT NULL,
  cantidad INTEGER NOT NULL,
  precio_unitario REAL NOT NULL,
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id),
  FOREIGN KEY (producto_id) REFERENCES productos(id)
);
```

---

## 2. Seeders (Datos de Prueba)

Estos datos se insertan automáticamente si la tabla de categorías está vacía.

### Categorías

```sql
INSERT INTO categorias (nombre, icono, color) VALUES
('Hamburguesas', 'hamburger', '#ffedd5'),
('Pizza', 'pizza-slice', '#fee2e2'),
('Sushi', 'fish', '#dcfce7'),
('Postres', 'ice-cream', '#f3e8ff'),
('Bebidas', 'glass-cheers', '#e0f2fe');
```

### Restaurantes

```sql
INSERT INTO restaurantes (nombre, descripcion, imagen, calificacion, tiempo_estimado, categoria_id, envio) VALUES
('Parrilla Brava', 'Hamburguesas a la parrilla', 'https://images.unsplash.com/photo-1571091718767-18b5b1457add', 4.5, '30-40 min', 1, 5.0),
('Doble Queso', 'Clásicos rápidos', 'https://images.unsplash.com/photo-1550547660-d9450f859349', 4.3, '15-20 min', 1, 3.5),
('Barrio Burger', 'Como Barrio Burger no hay otra', 'https://images.unsplash.com/photo-1561758033-d89a9ad46330', 4.7, '30 min', 1, 4.0),
('Horno Napolitano', 'Pizzas y pastas', 'https://images.unsplash.com/photo-1590947132387-155cc02f3212', 4.2, '40-50 min', 2, 6.0),
('Pizzería Don Pepe', 'Mejores ingredientes', 'https://images.unsplash.com/photo-1628840042765-356cda07504e', 4.4, '35-45 min', 2, 5.5),
('Sakura Roll', 'Sushi fusion nikkei', 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c', 4.8, '50-60 min', 3, 8.0),
('Kumo Nikkei', 'Cocina Nikkei de autor', 'https://images.unsplash.com/photo-1611143669185-af224c5e3252', 4.9, '60 min', 3, 10.0),
('Café Grano de Oro', 'Café y postres', 'https://images.unsplash.com/photo-1509042239860-f550ce710b93', 4.6, '15 min', 5, 2.0),
('Donas Dulce Hora', 'Donas y cafe', 'https://images.unsplash.com/photo-1551024601-563799a6327c', 4.5, '20 min', 4, 3.0),
('Gelato Andino', 'Helados gourmet', 'https://images.unsplash.com/photo-1563805042-7684c019e1cb', 4.7, '25 min', 4, 4.5);
```

### Productos (Muestra de 20+ registros)

```sql
INSERT INTO productos (restaurante_id, nombre, descripcion, precio, imagen, categoria) VALUES
(1, 'Hamburguesa Doble Brava', 'Doble carne, queso, lechuga, tomate', 18.50, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd', 'Hamburguesas'),
(1, 'Hamburguesa Brava Junior', 'Versión pequeña del clásico', 12.90, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd', 'Hamburguesas'),
(2, 'Doble Clásica', 'Dos carnes, salsa especial, lechuga', 16.50, 'https://images.unsplash.com/photo-1550547660-d9450f859349', 'Hamburguesas'),
(2, 'Nuggets de pollo x10', 'Crujientes trozos de pollo', 14.00, 'https://images.unsplash.com/photo-1562967960-93d43d517c5f', 'Combos'),
(3, 'Hamburguesa Completa', 'Con huevo y plátano frito', 19.90, 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5', 'Hamburguesas'),
(4, 'Pizza Pepperoni', 'Masa gruesa, pepperoni, queso extra', 35.00, 'https://images.unsplash.com/photo-1628840042765-356cda07504e', 'Pizza'),
(4, 'Pizza Hawaiana', 'Jamón y piña', 34.00, 'https://images.unsplash.com/photo-1513104890138-7c749659a591', 'Pizza'),
(5, 'Pizza Suprema', 'Todas las carnes', 42.00, 'https://images.unsplash.com/photo-1574071318000-84318fd1c31a', 'Pizza'),
(6, 'Acevichado Maki', 'Relleno de langostino, cubierto de atún', 28.00, 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c', 'Sushi'),
(6, 'California Roll', 'Cangrejo, palta y pepino', 24.00, 'https://images.unsplash.com/photo-1611143669185-af224c5e3252', 'Sushi'),
(7, 'Tiradito Nikkei', 'Finas láminas de pescado', 45.00, 'https://images.unsplash.com/photo-1553621042-f6e147245754', 'Sushi'),
(8, 'Frappé Moca', 'Café, leche y chocolate con hielo', 14.50, 'https://images.unsplash.com/photo-1572490122747-3968b75cc699', 'Bebidas'),
(8, 'Croissant de Jamón', 'Caliente y crujiente', 12.00, 'https://images.unsplash.com/photo-1555507036-ab1f4038808a', 'Bebidas'),
(9, 'Caja x6 Donas', 'Selección variada', 25.00, 'https://images.unsplash.com/photo-1551024601-563799a6327c', 'Postres'),
(9, 'Bolitas de dona x20', 'Centros de dona', 18.00, 'https://images.unsplash.com/photo-1551024601-563799a6327c', 'Postres'),
(10, 'Helado 1 Litro', 'Sabores artesanales', 30.00, 'https://images.unsplash.com/photo-1563805042-7684c019e1cb', 'Postres'),
(1, 'Papas Medianas', 'Clásicas y saladas', 6.90, 'https://images.unsplash.com/photo-1573080496987-a199f8cd4054', 'Combos'),
(2, 'Helado batido con galleta', 'Helado de vainilla con galleta', 8.50, 'https://images.unsplash.com/photo-1563805042-7684c019e1cb', 'Postres'),
(3, 'Gaseosa dorada 1,5 L', 'La bebida del Perú', 9.00, 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97', 'Bebidas'),
(4, 'Pan de Ajo', '6 unidades con queso', 12.00, 'https://images.unsplash.com/photo-1573140247632-f84660f67126', 'Combos');
```

## Tablas agregadas en la quinta vuelta (migraciones 024 y 025)

| Tabla | Para qué | Columnas clave |
|---|---|---|
| `reclamos` | Reclamos de un pedido con su seguimiento | `usuario_id`, `pedido_id` (opcional), `motivo` (`faltante`, `equivocado`, `demora`, `calidad`, `cobro`, `otro`), `detalle`, `estado` (`recibido` → `en_revision` → `resuelto`), `respuesta` |
| `preferencias_usuario` | Preferencias de la cuenta (una fila por usuario; sin fila valen los valores por defecto) | `notif_pedidos`, `notif_promos`, `vibracion`, `reducir_animaciones` |
| `cupones` | Cupones vigentes (ya existía en el esquema; la 025 carga `WELCOME20`, `ENVIOFREE`, `SPEEDY5` y `CAFE10` sin duplicar) | `codigo`, `tipo_descuento`, `valor`, `pedido_minimo`, `activo`, `fecha_inicio`, `fecha_expiracion` |

Las notificaciones de estado de pedido se crean en `backend/notificar.js` cuando la cocina o el repartidor cambian el estado, salvo que el cliente tenga `notif_pedidos` apagado.
