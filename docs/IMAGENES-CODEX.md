# Imágenes para generar con Codex — Speedy

Este documento lista todas las imágenes que hay que generar con Codex para que Speedy tenga la misma terminación visual que **CrucePass**. Cada una trae su archivo de destino, su tamaño, la pantalla donde se usa y el prompt completo para copiar y pegar.

> **Cómo usarlo:** generar primero el ícono, porque las cabeceras lo incluyen. Guardar cada imagen en `assets/images/` (las de comida, en `assets/images/comida/`) con el nombre exacto. Al final, marcar el checklist. El cambio del código que las usa se hace en otra tarea, con un commit por cambio.

---

## 1. Identidad visual

**Concepto:** delivery de comida rápido y cálido, con vista de cliente y de repartidor. La sensación que buscamos es energía, velocidad, comida apetitosa y una ciudad viva al atardecer.

| Token | Hex | Uso |
|---|---|---|
| `carmesi` (primario) | `#E11D48` | Botones, pestaña activa y precios |
| `carmesiOscuro` | `#C21833` | Final del degradado y textos de acento |
| `naranja` (acento) | `#FF7A18` | Arco del logo, rayo, subrayados y destellos |
| `naranjaClaro` | `#FFB37A` | Brillos y halos |
| `tinta` | `#1E293B` | Textos y pie del login |
| `gris` | `#64748B` | Textos secundarios |
| `fondo` | `#F1F4F7` | Fondo de pantallas (igual que CrucePass) |
| `exito` | `#10B981` | Pedido entregado |

**Degradado de marca:** `#FF7A18 → #E11D48 → #C21833`, en diagonal, de arriba a la izquierda hacia abajo a la derecha. Es el mismo del `docs/assets/logo.svg`.

> El código usa hoy `#EA052C` (`src/vistas/LoginVista.tsx:22`) y `#C21833`. Conviene unificarlos en un solo archivo de tema con estos tokens (es otra tarea).

**Fórmula CrucePass que se replica:**
- **Logo:** un objeto 3D semirrealista visto de frente, dentro de un cuadrado redondeado con degradado y un arco de acento que lo rodea.
- **Cabecera del login:** una escena fotorrealista a la derecha. A la izquierda van el logo, el nombre, el eslogan y un subrayado curvo. Abajo, una base blanca con una curva diagonal de color.
- **Pie del login:** una ola con degradado oscuro, un skyline tenue y el eslogan.
- **Cabecera del inicio:** una escena a la derecha y el lado izquierdo despejado para el saludo y el avatar. Abajo, una curva que se funde con `#F1F4F7`.
- **Estados vacíos:** ilustraciones planas con trazo del color primario y una sombra elíptica `#DCE3E9`.

**Reglas que se pegan al final de todos los prompts:**

```
Restricciones: sin marcas reales, sin logos de terceros (nada de Burger King, Pizza Hut, Coca-Cola, PedidosYa, Rappi, Uber Eats ni similares), sin envases con marca, sin rostros identificables (personas de espalda, de lejos o estilizadas), sin marcas de agua, sin texto salvo el que se indica exactamente entre comillas, con esa ortografía y acentos. Alta nitidez, colores fieles a los hex indicados.
```

---

## 2. Inventario actual → acción

| Archivo o recurso actual | Dónde se usa | Acción | Archivo nuevo |
|---|---|---|---|
| `assets/images/icon.png` (1024²) | `app.json` → `icon` | **Reemplazar** | `assets/images/icon.png` |
| `assets/images/android-icon-foreground.png` (512²) | `app.json` → `android.adaptiveIcon.foregroundImage` | **Reemplazar** | `assets/images/android-icon-foreground.png` (1024²) |
| `assets/images/android-icon-background.png` (512²) | `app.json` → `android.adaptiveIcon.backgroundImage` | **Reemplazar** por un degradado de marca liso (sin prompt: degradado `#FF7A18 → #E11D48` de 1024²) | `assets/images/android-icon-background.png` |
| `assets/images/android-icon-monochrome.png` (432²) | `app.json` → `android.adaptiveIcon.monochromeImage` | **Reemplazar** por la silueta blanca del ícono (se deriva del foreground) | `assets/images/android-icon-monochrome.png` |
| `assets/images/splash-icon.png` (plantilla Expo) | `app.json` → `splash.image` | **Reemplazar** | `assets/images/splash.png` (borrar `splash-icon.png`) |
| `assets/images/favicon.png` (48²) | `app.json` → `web.favicon` | **Reemplazar** (se deriva) | `assets/images/favicon.png` |
| `assets/images/react-logo.png`, `react-logo@2x.png`, `react-logo@3x.png` | Plantilla Expo, sin uso | **Eliminar** | — |
| `assets/images/partial-react-logo.png` | Plantilla Expo, sin uso | **Eliminar** | — |
| `public/favicon.svg` | Demo web | **Reemplazar** por el vector del logo nuevo | `public/favicon.svg` |
| Ícono FontAwesome `shipping-fast` en un círculo | `src/vistas/LoginVista.tsx:93` | **Nueva** imagen | `cabecera-login.png` + `pie-login.png` |
| Banner remoto de freepik | `src/vistas/cliente/ClienteHomeVista.tsx:20` | **Reemplazar** | `banner-promo-1.png` |
| Banner remoto de ftcdn (Adobe Stock) | `src/vistas/cliente/ClienteHomeVista.tsx:21` | **Reemplazar** | `banner-promo-2.png` |
| Respaldo `picsum.photos` (400×300) | `src/vistas/cliente/ClienteHomeVista.tsx:46` | **Reemplazar** | `comida/portada-generica.png` |
| Respaldo `picsum.photos` (200) | `src/vistas/cliente/ExplorarCompletoVista.tsx:39` | **Reemplazar** | `comida/producto-generico.png` |
| Respaldo `picsum.photos` (200) | `src/vistas/cliente/HistorialPedidosVista.tsx:111` | **Reemplazar** | `comida/producto-generico.png` |
| Respaldo `via.placeholder.com` | `src/vistas/cliente/ClienteHomeVista.tsx:42` | **Reemplazar** | `comida/portada-generica.png` |
| Portada del restaurante en Unsplash | `src/controladores/useRestauranteControlador.ts:20` | **Reemplazar** | `comida/portada-hamburguesas.png` |
| Producto en Unsplash (hamburguesa) | `src/controladores/useRestauranteControlador.ts:30` y `backend/migrations/002_initial_seeds.sql:26` | **Reemplazar** | `comida/hamburguesa-doble.png` |
| Producto en Unsplash (papas) | `src/controladores/useRestauranteControlador.ts:41` y `backend/migrations/002_initial_seeds.sql:27` | **Reemplazar** | `comida/papas-queso.png` |
| Producto en Unsplash (refresco) | `src/controladores/useRestauranteControlador.ts:51` | **Reemplazar** | `comida/refresco.png` |
| Categorías con ícono FontAwesome (`hamburger`, `pizza-slice`) | `backend/migrations/002_initial_seeds.sql:15-17` → `ClienteHomeVista.tsx:185` | **Nueva** imagen por categoría | `comida/cat-*.png` |
| Inicio del cliente y del repartidor sin cabecera | `ClienteHomeVista.tsx`, `repartidor/RepartidorHomeVista.tsx` | **Nueva** | `cabecera-inicio.png`, `cabecera-repartidor.png` |
| Seguimiento sin ilustración | `src/vistas/SeguimientoVista.tsx:380` | **Nueva** | `pedido-en-camino.png`, `repartidor.png` |
| Listas vacías | Carrito, pedidos, favoritos, notificaciones, direcciones y ganancias | **Nueva** | `vacio-*.png` |

**Resumen:** 14 para reemplazar (6 de la app y 8 imágenes remotas), 4 para eliminar y 26 nuevas.

> **Nota de datos (otra tarea):** la semilla `backend/migrations/002_initial_seeds.sql` y `useRestauranteControlador.ts` usan marcas reales («Burger King», «Pizza Hut», «Whopper Doble»). Hay que cambiarlas por nombres propios, por ejemplo «La Parrilla Express», «Pizzería Don Horno» y «Hamburguesa Doble». Las imágenes de este documento ya están pensadas para esos nombres genéricos.

---

## 3. Imágenes de la marca

### 3.1 Ícono de la app — `assets/images/icon.png`

- **Generar:** 1024×1024. **Final:** 1024×1024, PNG **sin** transparencia.
- **Uso:** `app.json` (`icon`), el logo de las cabeceras y el login.

```
Ícono de aplicación móvil para "Speedy", una app de delivery de comida rápida. Estilo 3D semirrealista y brillante, como un ícono premium de iOS: cuadrado con esquinas muy redondeadas (radio 22%) que ocupa todo el lienzo. Fondo con degradado diagonal de #FF7A18 (arriba a la izquierda) a #E11D48 y #C21833 (abajo a la derecha), con un brillo radial suave arriba. En el centro, una bolsa de delivery térmica de tela, blanca con detalles carmesí #E11D48, vista de frente y ligeramente inclinada como si avanzara rápido. En el frente lleva un rayo naranja #FF7A18 en relieve. De la bolsa salen hacia la izquierda tres líneas de velocidad blancas semitransparentes. Un arco luminoso naranja #FFB37A, grueso y con brillo, rodea la bolsa desde abajo a la izquierda hasta arriba a la derecha. Sombra suave debajo de la bolsa. Composición centrada con margen interior del 10%, que se lea bien a 48 px. Sin texto, sin letras, sin marcas.
```

### 3.2 Ícono adaptativo de Android — `assets/images/android-icon-foreground.png`

- **Generar:** 1024×1024. **Final:** 1024×1024, PNG **con fondo transparente**.
- **Uso:** `app.json` → `android.adaptiveIcon.foregroundImage`. El monocromo se obtiene de este archivo pasándolo a blanco puro con alfa.

```
La misma bolsa de delivery térmica blanca con detalles carmesí #E11D48 y un rayo naranja #FF7A18 del ícono de Speedy, con las líneas de velocidad y el arco naranja #FFB37A, pero SIN el cuadrado de fondo: fondo completamente transparente (PNG con canal alfa). El conjunto ocupa solo el 60% central del lienzo (zona segura del ícono adaptativo de Android). Estilo 3D semirrealista brillante, sombra suave debajo. Sin texto.
```

### 3.3 Pantalla de carga — `assets/images/splash.png`

- **Generar:** 1024×1536. **Final:** 1284×2778, extendiendo el degradado hacia arriba y hacia abajo. PNG.
- **Uso:** `app.json` → `splash.image` con `resizeMode: "cover"` y `backgroundColor: "#C21833"`. El fondo oscuro `#000000` se puede quitar.

```
Pantalla de carga vertical para la app de delivery "Speedy". Fondo con degradado vertical de #FF7A18 (arriba) a #E11D48 y #C21833 (abajo), con un brillo radial cálido detrás del centro. En el centro exacto va el ícono de Speedy: una bolsa térmica blanca con un rayo naranja y líneas de velocidad, dentro de un cuadrado redondeado con degradado carmesí y sombra difusa. Debajo del ícono, el texto "Speedy" en tipografía sans serif gruesa e itálica, en blanco, y debajo un subrayado curvo naranja claro #FFB37A. En el tercio inferior, la silueta muy tenue de un repartidor en moto visto de lado, en carmesí oscuro translúcido, con estelas de luz que sugieren velocidad sobre el skyline de una ciudad. Minimalista y con mucho aire. El único texto permitido es "Speedy".
```

### 3.4 Favicon — `assets/images/favicon.png`

- **No se genera.** Se reduce `icon.png` a 48×48 y a 192×192. `public/favicon.svg` se reemplaza por el vector del logo nuevo.

### 3.5 Cabecera del login — `assets/images/cabecera-login.png`

- **Generar:** 1536×1024. **Final:** 1536×977 (proporción 841:535 de CrucePass). PNG.
- **Uso:** parte superior de `src/vistas/LoginVista.tsx`, en lugar del círculo con `shipping-fast`. La hoja blanca del formulario va debajo.

```
Banner superior horizontal para la pantalla de inicio de sesión de la app móvil "Speedy", con la composición de una cabecera premium de app de delivery.

Lado derecho (60% del ancho): escena fotorrealista al atardecer en una calle comercial animada de una ciudad latinoamericana. Un repartidor en moto urbana, visto de 3/4 y de espaldas a la cámara con casco cerrado (sin rostro visible), lleva una caja térmica carmesí #E11D48 con un rayo naranja #FF7A18 genérico. Hay vitrinas de restaurantes desenfocadas con luces cálidas y un cielo con degradado de naranja #FF7A18 a rosado y carmesí. Bokeh de luces y estelas de luz naranja en el asfalto que sugieren velocidad.

Lado izquierdo (40% del ancho): fondo blanco que se funde con la escena. Arriba a la izquierda, el ícono de la app (cuadrado redondeado con degradado naranja a carmesí y una bolsa térmica blanca con un rayo). Debajo, el nombre "Speedy" muy grande en tipografía sans serif gruesa e itálica, en carmesí #C21833. Debajo, el eslogan "Tu delivery, al instante" en gris #64748B, tamaño mediano, y bajo él un subrayado curvo fino con degradado de #FF7A18 a #E11D48.

Borde inferior: una base blanca con una curva diagonal amplia que sube de izquierda a derecha, con una cinta fina de degradado #FF7A18 → #E11D48 que sigue la curva, para que la hoja blanca del formulario continúe sin corte.

Los únicos textos permitidos son "Speedy" y "Tu delivery, al instante", con esa ortografía exacta.
```

### 3.6 Pie del login — `assets/images/pie-login.png`

- **Generar:** 1536×1024. **Final:** 1536×466 (proporción 841:255). PNG.
- **Uso:** parte inferior de `src/vistas/LoginVista.tsx`.

```
Franja horizontal decorativa para el pie de la pantalla de login de la app "Speedy". La mitad superior es blanca. Desde la izquierda sube una ola amplia y suave rellena con un degradado oscuro de #1E293B a #C21833, con una segunda ola más fina encima en #E11D48 y un borde brillante naranja #FF7A18. Dentro de la ola, a la derecha, la silueta muy tenue de un skyline de ciudad con un repartidor en moto pequeño, en blanco translúcido (opacidad 20%). Centrado sobre la parte oscura, el texto "Pide fácil, pide con Speedy" en blanco y tipografía sans serif itálica, con "Speedy" en naranja #FF7A18 y un subrayado curvo naranja. Estilo vectorial limpio con degradados suaves. El único texto permitido es "Pide fácil, pide con Speedy", con esa ortografía exacta.
```

### 3.7 Cabecera del inicio del cliente — `assets/images/cabecera-inicio.png`

- **Generar:** 1536×1024. **Final:** 1536×685 (proporción 841:375). PNG.
- **Uso:** fondo superior de `src/vistas/cliente/ClienteHomeVista.tsx`, detrás del saludo, la dirección de entrega y el buscador.

```
Banner horizontal para la cabecera de la pantalla principal de una app de delivery de comida. Fotografía cenital y en ángulo de 45° de una mesa de madera clara con comida apetitosa concentrada a la DERECHA: una hamburguesa doble con queso derretido, una pizza artesanal en tabla, papas fritas en un cono de papel liso, un vaso de limonada con hielo y hojas de menta, y salsas en cuencos pequeños. Luz cálida natural lateral y vapor suave. Servilletas y envoltorios lisos, sin marcas. El tercio izquierdo es más claro y desenfocado, con la madera clara y una luz suave sin objetos, para poner encima un saludo y la dirección en texto oscuro. Borde inferior: una curva amplia y suave que se funde con el gris muy claro #F1F4F7, con una cinta fina de degradado #FF7A18 → #E11D48 sobre la curva. Sin texto, sin logos, sin personas.
```

### 3.8 Cabecera del inicio del repartidor — `assets/images/cabecera-repartidor.png`

- **Generar:** 1536×1024. **Final:** 1536×685. PNG.
- **Uso:** fondo superior de `src/vistas/repartidor/RepartidorHomeVista.tsx`, detrás del saludo, el interruptor «En línea» y las ganancias del día.

```
Banner horizontal para la cabecera de la vista de repartidor de una app de delivery. Escena fotorrealista al atardecer: una avenida urbana con edificios y luces cálidas. A la DERECHA, un repartidor en moto urbana detenido en un semáforo, visto de espaldas con casco cerrado y chaqueta carmesí #E11D48, con una caja térmica carmesí y un rayo naranja #FF7A18 genérico. Tiene un soporte para teléfono en el manubrio que muestra una pantalla en blanco. El tercio izquierdo queda despejado: cielo y edificios lejanos difuminados en tonos naranja y rosado, para el saludo en texto oscuro. Borde inferior: una curva amplia que se funde con #F1F4F7 y una cinta fina de degradado #FF7A18 → #E11D48. Sin rostros, sin texto, sin marcas.
```

### 3.9 Banners de promoción

- **Generar:** 1536×1024. **Final:** 1200×600 (proporción 2:1, para el carrusel del inicio). PNG.
- **Uso:** el carrusel `EXAMPLE_BANNERS` en `src/vistas/cliente/ClienteHomeVista.tsx:19-22`.

`banner-promo-1.png`:

```
Banner promocional horizontal para una app de delivery. A la izquierda (45%), un fondo con degradado de #E11D48 a #C21833 y formas orgánicas naranja #FF7A18 suaves, con el texto "Envío gratis" en blanco, grande y en sans serif gruesa, y debajo "en tu primer pedido" en blanco más pequeño. A la derecha (55%), una fotografía de una hamburguesa doble con queso derretido y papas fritas sobre una tabla de madera, recortada sobre el degradado, con salpicaduras de sal y un leve vapor. Esquinas redondeadas de 24 px. Los únicos textos permitidos son "Envío gratis" y "en tu primer pedido", con esa ortografía exacta.
```

`banner-promo-2.png`:

```
Banner promocional horizontal para una app de delivery. A la izquierda (45%), un fondo con degradado de #FF7A18 a #E11D48 con un patrón muy sutil de rayos blancos semitransparentes, el texto "2x1 en pizzas" en blanco, grande y en sans serif gruesa, y debajo "todos los martes" en blanco más pequeño. A la derecha (55%), una fotografía de dos pizzas artesanales con queso que se estira al levantar una porción, sobre una tabla de madera oscura con hojas de albahaca. Esquinas redondeadas de 24 px. Los únicos textos permitidos son "2x1 en pizzas" y "todos los martes", con esa ortografía exacta.
```

---

## 4. Imágenes de comida (catálogo y semilla)

Todas comparten estilo para que el catálogo se vea parejo:

```
Estilo común: fotografía gastronómica profesional, luz natural cálida lateral desde la izquierda, fondo liso de madera clara o crema #FFF4EC desenfocado, ángulo de 45°, profundidad de campo corta, colores apetitosos y saturados sin exagerar, envases y vajilla lisos sin marcas, sin texto, sin manos ni personas.
```

### 4.1 Categorías — `assets/images/comida/cat-*.png`

- **Generar:** 1024×1024. **Final:** 256×256, PNG **transparente**.
- **Uso:** el carrusel de categorías de `ClienteHomeVista.tsx:185` y `ExplorarCompletoVista.tsx`. Se agrega un campo `imagen` en la tabla `categorias`.

Plantilla común (reemplazar `{PLATO}`):

```
Render 3D semirrealista estilo ícono de app de comida: {PLATO}, centrado, ocupando el 70% del lienzo, con iluminación cálida de estudio, brillo suave y una sombra elíptica difusa debajo. Fondo completamente transparente (PNG con canal alfa). Sin texto, sin marcas, sin envases con logo. Misma cámara, escala y luz que el resto de la serie de categorías.
```

| Archivo | Categoría | `{PLATO}` |
|---|---|---|
| `cat-hamburguesas.png` | Hamburguesas | una hamburguesa doble con queso cheddar, lechuga y tomate |
| `cat-pizza.png` | Pizza | una porción de pizza de pepperoni con el queso estirándose |
| `cat-pollo.png` | Pollo | un balde de piezas de pollo frito dorado |
| `cat-bebidas.png` | Bebidas | un vaso de limonada con hielo, rodaja de limón y pajilla |
| `cat-postres.png` | Postres | una porción de torta de chocolate con una frutilla encima |
| `cat-saludable.png` | Saludable | un bowl de ensalada con palta, quinua, tomate cherry y huevo |
| `cat-tradicional.png` | Comida típica | un plato de pique macho boliviano con carne, salchicha, huevo duro, locoto y papas |

### 4.2 Portadas de restaurante — `assets/images/comida/portada-*.png`

- **Generar:** 1536×1024. **Final:** 800×450 (16:9), PNG o WebP.
- **Uso:** la portada de la tarjeta de restaurante y la cabecera de `src/vistas/RestauranteVista.tsx`. Cada portada corresponde a `imagen_portada` en `backend/migrations/001_initial_schema.sql:73`.

| Archivo | Para | Prompt (agregar el «Estilo común» al final) |
|---|---|---|
| `portada-hamburguesas.png` | Restaurante de hamburguesas (reemplaza la de `useRestauranteControlador.ts:20`) | `Interior cálido de una hamburguesería moderna con barra de madera, plancha con llamas suaves al fondo y dos hamburguesas recién servidas en primer plano a la derecha; tercio izquierdo más oscuro y desenfocado para superponer el nombre del local.` |
| `portada-pizzeria.png` | Pizzería | `Horno de leña encendido con una pizza artesanal saliendo en pala de madera, harina en la mesa, luz anaranjada del fuego; tercio izquierdo desenfocado para el nombre.` |
| `portada-pollo.png` | Pollería | `Bandeja con pollo a la brasa dorado, papas fritas y ensalada fresca sobre una mesa de madera, ambiente de pollería acogedora desenfocado; tercio izquierdo despejado.` |
| `portada-generica.png` | Respaldo cuando falta la imagen (reemplaza a `picsum` y a `via.placeholder`) | `Mesa de madera clara con varios platos variados desenfocados en tonos cálidos y una servilleta crema, composición abstracta y apetitosa que sirve para cualquier restaurante.` |

### 4.3 Productos base — `assets/images/comida/*.png`

- **Generar:** 1024×1024. **Final:** 600×600, PNG o WebP **con fondo crema** `#FFF4EC` (no transparente, para que la foto se vea natural).
- **Uso:** `src/vistas/ProductoVista.tsx`, la lista de `RestauranteVista.tsx`, el carrito y el historial. Reemplazan las URL de Unsplash de `useRestauranteControlador.ts` y de la semilla `002_initial_seeds.sql:26-27`.

| Archivo | Producto | Prompt (agregar el «Estilo común» al final) |
|---|---|---|
| `hamburguesa-doble.png` | Hamburguesa Doble | `Hamburguesa doble con dos carnes a la parrilla, queso cheddar derretido, lechuga, tomate, cebolla morada y mayonesa, pan brioche con sésamo, centrada sobre papel encerado liso.` |
| `papas-queso.png` | Papas con queso y tocino | `Porción generosa de papas fritas en un cono de papel liso, bañadas en salsa de queso cheddar y trocitos de tocino crujiente, con perejil picado.` |
| `refresco.png` | Refresco | `Vaso alto de vidrio con refresco de color ámbar, burbujas, hielo y una rodaja de limón, gotas de condensación, sin lata ni botella con marca.` |
| `pizza-pepperoni.png` | Pizza de pepperoni | `Pizza entera de pepperoni con bordes inflados y dorados, queso burbujeante, vista desde arriba sobre una tabla de madera.` |
| `combo-pollo.png` | Combo de pollo | `Combo con un cuarto de pollo a la brasa, papas fritas, ensalada y un vaso de limonada, en una bandeja de cartón kraft lisa.` |
| `producto-generico.png` | Respaldo (reemplaza a `picsum` en `ExplorarCompletoVista.tsx:39` y `HistorialPedidosVista.tsx:111`) | `Plato hondo blanco con cubiertos cruzados encima y una servilleta crema, sobre madera clara, composición minimalista y cálida, sin comida reconocible.` |

### 4.4 Catálogo completo: un plato por producto — `assets/images/comida/productos/*.png`

Cada producto de la base tiene su propia foto (antes varios compartían `combo-pollo`, `refresco` o la categoría; el «Bife Angosto» mostraba un refresco). Las enlaza la migración `016_catalogo_y_cuentas.sql`.

- **Generar:** 1024×1024. **Final:** 600×600, PNG con fondo crema `#FFF4EC`.
- **Prompt:** el texto de la tabla + el «Estilo común» de la sección 4 + las restricciones de la sección 1.

| Archivo | Producto (id) | Prompt |
|---|---|---|
| `mega-banquete.png` | Mega Banquete (3) | `Banquete familiar de pollo frito crocante: ocho piezas doradas, papas fritas, ensalada de col y tres salsas en cuencos lisos, todo en una bandeja grande de cartón kraft liso.` |
| `wrap-crocante.png` | Wrap Crocante Clásico (4) | `Wrap de tortilla de harina cortado en diagonal mostrando tiras de pollo crocante, lechuga, tomate y salsa cremosa, sobre papel encerado liso.` |
| `fajitas.png` | Fajitas Clásicas (5) | `Sartén de hierro humeante con tiras de carne, pimientos rojos, verdes y amarillos y cebolla, con tortillas de harina dobladas y cuencos de guacamole y pico de gallo al lado.` |
| `volcan-chocolate.png` | Volcán de Chocolate (6) | `Volcán de chocolate recién cortado con el centro líquido derramándose, una bola de helado de vainilla y frutillas, en plato blanco liso.` |
| `frappe-caramelo.png` | Frappé de Caramelo (7) | `Vaso alto transparente liso con frappé de café helado, crema batida y un hilo de caramelo cayendo por el borde, pajilla de papel crema.` |
| `cappuccino.png` | Cappuccino (8) | `Taza de cerámica blanca lisa con cappuccino y arte latte en forma de hoja, sobre platito, con granos de café alrededor.` |
| `croissant-jamon-queso.png` | Croissant de Jamón y Queso (9) | `Croissant de mantequilla dorado abierto y relleno de jamón y queso fundido, sobre una tabla de madera.` |
| `acevichado-roll.png` | Acevichado Roll (12) | `Ocho piezas de sushi roll acevichado con salsa naranja cremosa encima, láminas de pescado y cebollín, en plato rectangular negro liso, palitos de madera lisos.` |
| `sashimi-variado.png` | Sashimi Variado (13) | `Sashimi variado de salmón, atún y pescado blanco en láminas sobre hielo picado, con hojas de shiso, rábano rallado y wasabi, en bandeja de cerámica lisa.` |
| `bife-angosto.png` | Bife Angosto 300g (14) | `Bife angosto a la parrilla cortado en tajadas jugosas término medio, con marcas de parrilla, papas rústicas y chimichurri, sobre tabla de madera.` |
| `fettuccine-huancaina.png` | Fettuccine a la Huancaína (15) | `Plato hondo de fettuccine bañado en salsa huancaína amarilla cremosa, con aceitunas negras, huevo duro en cuartos y perejil.` |
| `churros-rellenos.png` | Churros Rellenos (16) | `Tres churros dorados rellenos de dulce de leche espolvoreados con azúcar y canela, en un cucurucho de papel crema liso, con un cuenco de chocolate para mojar.` |
| `chocolate-caliente.png` | Chocolate Caliente (17) | `Taza grande de chocolate caliente espeso con espuma y cacao en polvo, junto a una rama de canela y dos onzas de chocolate.` |
| `gaseosa-2l.png` | Gaseosa 2 litros (18) | `Botella de plástico transparente de dos litros sin etiqueta ni logo con gaseosa oscura y burbujas, junto a dos vasos con hielo.` |
| `pizza-margarita.png` | Pizza Margarita Mediana (19) | `Pizza margarita entera vista desde arriba con salsa de tomate, círculos de mozzarella fresca derretida y hojas de albahaca, bordes inflados con manchas del horno de leña, sobre tabla de madera.` |
| `cuarto-pollo-brasa.png` | Cuarto de Pollo a la Brasa (21) | `Cuarto de pollo a la brasa con piel dorada y crujiente, papas fritas y ensalada fresca de lechuga y tomate, en plato blanco liso, con cremas en potecitos.` |
| `limonada-frozen.png` | Limonada Frozen (22) | `Vaso alto liso con limonada frozen verde clara escarchada, rodaja de limón en el borde, hojas de menta y pajilla de papel.` |
| `pollo-entero.png` | Pollo Entero Familiar (23) | `Pollo entero a la brasa dorado en una bandeja grande, con una montaña de papas fritas, ensalada y cuatro cremas en cuencos lisos, para compartir.` |
| `chairo.png` | Chairo Paceño (24) | `Plato hondo de barro con chairo, sopa espesa andina con chuño, trigo, carne, papas, zanahoria y hierbabuena encima.` |
| `sopa-mani.png` | Sopa de Maní (25) | `Plato hondo con sopa de maní cremosa de color beige, trozos de carne, fideos cortos y papas fritas en bastón encima, perejil picado.` |
| `bowl-quinua.png` | Bowl de Quinua y Pollo (26) | `Bowl de cerámica liso con quinua, pollo a la plancha en tajadas, palta, tomate cherry, maíz y verduras asadas, ordenado por secciones.` |
| `ensalada-cesar.png` | Ensalada César (27) | `Ensalada césar con lechuga romana, crutones dorados, láminas de parmesano y aderezo cremoso, con tiras de pollo a la plancha, en bowl blanco liso.` |

### 4.5 Portadas por tipo de restaurante — `assets/images/comida/portadas/*.png`

- **Generar:** 1536×1024. **Final:** 800×450, PNG. Mismo estilo que la sección 4.2 (tercio izquierdo más oscuro o desenfocado para el nombre).

| Archivo | Restaurante | Prompt |
|---|---|---|
| `portada-brasas.png` | Brasas del Valle | `Asador de pollos a la leña con varios pollos dorados girando sobre brasas encendidas, chispas naranjas, pared de ladrillo; tercio izquierdo oscuro y desenfocado.` |
| `portada-sopas.png` | Sopas de la Casa | `Mesa rústica de comedor andino con ollas de barro humeantes, platos hondos de sopa, pan y hierbas frescas, luz cálida de ventana; tercio izquierdo desenfocado.` |
| `portada-texmex.png` | Cactus Tex Mex | `Mesa colorida de comida tex mex con tacos, nachos con queso, guacamole y una sartén de fajitas humeante, un cactus en maceta al fondo desenfocado; tercio izquierdo despejado.` |
| `portada-saludable.png` | Verde Fresco | `Mesa de madera clara con bowls de ensaladas, quinua, palta y frutas frescas, hojas verdes y luz natural de mañana; tercio izquierdo despejado y claro.` |
| `portada-cafe.png` | Café Grano de Oro | `Barra de cafetería acogedora con una máquina de espresso cromada sin marca, tazas de cappuccino y croissants en una vitrina, luz cálida; tercio izquierdo desenfocado.` |
| `portada-sushi.png` | Sakura Roll | `Barra de sushi moderna con tablas de rolls y nigiris, palitos de madera, ramas de cerezo en flor desenfocadas al fondo; tercio izquierdo oscuro.` |
| `portada-pasta.png` | Fuego y Pasta | `Cocina abierta con una parrilla con bifes chisporroteando y un plato de pasta fresca humeante en primer plano a la derecha, llamas suaves; tercio izquierdo oscuro.` |
| `portada-churros.png` | Churros La Abuela | `Mostrador de churrería tradicional con churros recién fritos en papel, tazas de chocolate caliente espeso y azúcar con canela, luz cálida; tercio izquierdo desenfocado.` |

---

## 5. Ilustraciones del flujo de pedido

Usan el mismo estilo plano de CrucePass:

```
Estilo común: ilustración plana moderna con volumen suave, trazo redondeado, paleta carmesí #E11D48, naranja #FF7A18, tinta #1E293B, crema #FFF4EC y gris #DCE3E9, sombra elíptica suave debajo, fondo completamente transparente (PNG con alfa), sin texto, personas estilizadas sin rasgos faciales.
```

- **Generar:** 1024×1024. **Final:** 600×600, PNG transparente.

| Archivo | Uso | Escena |
|---|---|---|
| `pedido-en-camino.png` | `src/vistas/SeguimientoVista.tsx:380`, mientras el pedido va en camino | `Un repartidor estilizado en moto con caja térmica carmesí avanza por una ruta curva punteada que va de un ícono de tienda a un pin de casa, con líneas de velocidad naranjas.` |
| `repartidor.png` | El avatar por defecto del repartidor en `SeguimientoVista.tsx` y `repartidor/PerfilRepartidorVista.tsx` | `Busto de un repartidor estilizado con casco carmesí y visera levantada, chaqueta carmesí con un rayo naranja en el pecho, dentro de un círculo crema, sin rasgos faciales detallados (solo forma de cabeza).` |
| `pedido-confirmado.png` | `src/vistas/CarritoVista.tsx`, después de pagar | `Una bolsa de papel kraft cerrada con un sello circular carmesí con un check blanco, confeti naranja y carmesí alrededor.` |
| `pedido-entregado.png` | `src/vistas/CalificarVista.tsx`, al calificar | `Una puerta de casa con una bolsa de delivery entregada en el umbral, un check verde #10B981 grande y cinco estrellas naranjas encima.` |
| `buscando-pedidos.png` | `repartidor/RepartidorHomeVista.tsx`, en línea sin pedidos | `Un pin de ubicación carmesí con ondas de radar naranjas concéntricas y tres pequeñas bolsas de delivery alrededor.` |

---

## 6. Estados vacíos

- **Generar:** 1024×1024. **Final:** 600×600, PNG **transparente**.

Plantilla común (reemplazar `{ESCENA}`):

```
Ilustración plana minimalista para el estado vacío de una app móvil, estilo ícono de línea amable: trazo de 3 px en carmesí #E11D48, rellenos blancos y crema #FFF4EC, algún detalle naranja #FF7A18, sombra elíptica suave gris #DCE3E9 debajo. Escena: {ESCENA}. Composición centrada y simple, con mucho aire. Fondo transparente (PNG con alfa), sin texto, sin personas.
```

| Archivo | Vista | `{ESCENA}` |
|---|---|---|
| `vacio-carrito.png` | `CarritoVista.tsx` | una bolsa de compras abierta y vacía con un rayo pequeño |
| `vacio-pedidos.png` | `PedidosVista.tsx`, `cliente/HistorialPedidosVista.tsx` | un recibo largo en blanco con un tenedor y un cuchillo cruzados |
| `vacio-favoritos.png` | `FavoritosVista.tsx` | un corazón de contorno junto a un plato vacío |
| `vacio-notificaciones.png` | `NotificacionesVista.tsx` | una campana con un check naranja |
| `vacio-direcciones.png` | `DireccionesVista.tsx`, `cliente/MisDireccionesVista.tsx` | una casita con un pin de mapa encima y un signo + |
| `vacio-ganancias.png` | `repartidor/GananciasVista.tsx` | una billetera abierta con una moneda y una flecha hacia arriba |

---

## 9. Onboarding y soporte (segunda vuelta)

Mismo estilo común de la sección 5 (plano con volumen suave, paleta carmesí #E11D48, naranja #FF7A18, tinta #1E293B, crema #FFF4EC y gris #DCE3E9, sombra elíptica, fondo transparente, sin texto, personas sin rasgos faciales). Se pegan al final las restricciones de la sección 1.

- **Generar:** 1024×1024. **Final:** 600×600, PNG transparente.

| Archivo | Uso | Escena |
|---|---|---|
| `onboarding/onboarding-1.png` | `src/vistas/OnboardingVista.tsx`, paso 1 «Todo lo que te gusta» | `Un teléfono móvil estilizado del que salen flotando una hamburguesa, una porción de pizza, un vaso de bebida sin marca y un bowl de ensalada, con destellos naranjas.` |
| `onboarding/onboarding-2.png` | `OnboardingVista.tsx`, paso 2 «Síguelo en vivo» | `Un mapa plegado estilizado con una ruta curva punteada carmesí, un pin de tienda al inicio, un pin de casa al final y una pequeña moto de reparto con caja térmica carmesí a mitad de camino.` |
| `onboarding/onboarding-3.png` | `OnboardingVista.tsx`, paso 3 «Paga como quieras» | `Una bolsa de delivery carmesí con un rayo naranja, al lado una tarjeta bancaria lisa sin logos y unas monedas, con un check blanco dentro de un círculo carmesí encima.` |
| `vacios/vacio-reclamos.png` | `src/vistas/ReclamosVista.tsx`, sin reclamos | `Un portapapeles con una lista de tres casillas marcadas con check carmesí y un pequeño globo de diálogo naranja con un corazón.` |

**Estado:** las cuatro generadas con Codex (gpt-6-luna) el 23/12/2026: 600×600 RGBA con transparencia real, sin texto ni marcas, de 190 a 280 KB cada una.

---

## 7. Checklist al recibir las imágenes

- [ ] Los nombres y rutas coinciden con este documento (`assets/images/` y `assets/images/comida/`).
- [ ] Los colores siguen la paleta (carmesí `#E11D48` / `#C21833`, naranja `#FF7A18`). No hay verde de CrucePass.
- [ ] No hay marcas reales en la comida, los envases, las cajas ni los vasos, ni rostros identificables.
- [ ] Los únicos textos son «Speedy», «Tu delivery, al instante», «Pide fácil, pide con Speedy», «Envío gratis», «en tu primer pedido», «2x1 en pizzas» y «todos los martes», sin errores.
- [ ] Las 7 categorías tienen la misma cámara, escala y luz.
- [ ] Los PNG transparentes no tienen fondo blanco ni cuadriculado falso.
- [ ] Las cabeceras dejan libre la zona izquierda y la curva inferior se funde con `#F1F4F7` o con blanco.
- [ ] Se borraron `react-logo*.png`, `partial-react-logo.png` y `splash-icon.png`.
- [ ] Ninguna imagen pesa más de 500 KB.

## 8. Optimización

- **Cabeceras, banners y portadas:** WebP con calidad 80, o PNG cuantizado con `pngquant --quality 70-85`. Objetivo: menos de 300 KB.
- **Productos:** WebP de 600×600. Objetivo: menos de 120 KB.
- **Categorías:** PNG o WebP con alfa de 256×256. Objetivo: menos de 60 KB.
- **Backend:** servir las imágenes de comida desde `backend/public/img/` y guardar en la semilla una ruta relativa (`/img/hamburguesa-doble.webp`) en lugar de URL de Unsplash.
- **Ícono:** `icon.png` sin alfa; foreground y monocromo de 1024² con alfa.
