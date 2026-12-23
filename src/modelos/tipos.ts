export interface Usuario {
  nombre: string;
  email: string;
  avatar: string;
}

export interface Extra {
  id: string;
  nombre: string;
  precio: number;
}

export interface Producto {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  imagen: string;
  restaurante: string;
  calorias?: number;
  tiempoPreparacion?: string;
  extrasDisponibles?: Extra[];
  categoria?: string;
}

export interface ItemCarrito {
  id: string;
  producto_id?: string; // Original database ID
  restaurante_id?: number;
  imagen?: string | null;
  nombre: string;
  precio: number;
  cantidad: number;
  restaurante: string;
  extrasSeleccionados?: Extra[];
  instrucciones?: string;
}

// --- Filas que devuelve la API (backend/routes). Los DECIMAL de MySQL llegan como texto. ---

/** Número que puede llegar como texto desde MySQL (DECIMAL). */
export type Decimal = number | string;

export interface Categoria {
  id: number;
  nombre: string;
  slug?: string | null;
  imagen?: string | null;
  imagen_cover?: string | null;
  color?: string | null;
}

export interface Restaurante {
  id: number;
  nombre: string;
  descripcion?: string | null;
  imagen?: string | null;
  imagen_portada?: string | null;
  calificacion?: Decimal | null;
  costo_envio_base?: Decimal | null;
  tiempo_estimado?: string | null;
  tiempo_estimado_min?: number | null;
  tiempo_estimado_max?: number | null;
  categoria_id?: number | null;
  estado?: string | null;
  direccion_texto?: string | null;
}

export interface Direccion {
  id: number;
  titulo: string;
  direccion: string;
  calle_numero?: string;
  referencia?: string | null;
}

export interface Tarjeta {
  id: number;
  clase: "credito" | "debito" | string;
  ultimos_digitos: string;
  es_principal?: boolean | number;
  fecha_agregado?: string;
}

/** Cupón aceptado por POST /api/cupones/validar. */
export interface CuponAplicado {
  codigo: string;
  descripcion?: string | null;
  tipo: "porcentaje" | "monto_fijo" | "envio_gratis" | string;
  descuento: number;
  pedido_minimo?: number;
}

/** Plato de un pedido (detalle_pedido). */
export interface LineaPedido {
  id: number;
  producto_id: number;
  cantidad: number;
  precio_unitario: Decimal;
  nombre_producto_snapshot?: string | null;
  extras_json?: unknown;
  notas_item?: string | null;
}

/** Pedido de GET /api/pedidos (lista) y /api/pedidos/:id (detalle, con items y reseña). */
export interface PedidoApi {
  id: number;
  codigo_seguimiento?: string | null;
  estado: string;
  usuario_id?: number;
  restaurante_id?: number;
  repartidor_id?: number | null;
  subtotal?: Decimal;
  costo_envio?: Decimal;
  descuento_aplicado?: Decimal;
  total_final: Decimal;
  metodo_pago?: string | null;
  notas?: string | null;
  tipo_servicio?: "delivery" | "retiro" | string;
  fecha_creacion: string;
  fecha_entrega_real?: string | null;
  restaurante_nombre?: string | null;
  restaurante_logo?: string | null;
  restaurante_direccion?: string | null;
  restaurante_con_cocina?: number | boolean;
  direccion_entrega_titulo?: string | null;
  direccion_entrega_texto?: string | null;
  repartidor_nombre?: string | null;
  repartidor_telefono?: string | null;
  repartidor_vehiculo?: string | null;
  items?: LineaPedido[];
  resena?: { calificacion_restaurante: number; comentario_restaurante?: string | null } | null;
}

/** Plato de GET /api/productos y /api/productos/:id. */
export interface ProductoApi {
  id: number;
  nombre: string;
  descripcion?: string | null;
  precio: Decimal;
  imagen?: string | null;
  restaurante_id: number;
  categoria?: string | null;
  categoria_interna?: string | null;
  disponible?: number | boolean;
  tiempo_preparacion_min?: number | null;
  extrasDisponibles?: { id: string; nombre: string; precio: Decimal; grupo_id?: number; tipo?: string }[];
}
