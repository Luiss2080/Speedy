import type { ImageSourcePropType } from "react-native";

/**
 * Imágenes locales de la app (generadas con Codex, ver docs/IMAGENES-CODEX.md).
 * La API y las semillas guardan la clave (por ejemplo "comida/portada-pollo");
 * la app la convierte en la imagen local con `fuenteImagen`.
 */
export const imagenes = {
  cabeceraLogin: require("../../assets/images/cabeceras/cabecera-login.png"),
  pieLogin: require("../../assets/images/cabeceras/pie-login.png"),
  cabeceraInicio: require("../../assets/images/cabeceras/cabecera-inicio.png"),
  cabeceraRepartidor: require("../../assets/images/cabeceras/cabecera-repartidor.png"),
  bannerPromo1: require("../../assets/images/promociones/banner-promo-1.png"),
  bannerPromo2: require("../../assets/images/promociones/banner-promo-2.png"),
  buscandoPedidos: require("../../assets/images/ilustraciones/buscando-pedidos.png"),
  pedidoConfirmado: require("../../assets/images/ilustraciones/pedido-confirmado.png"),
  pedidoEnCamino: require("../../assets/images/ilustraciones/pedido-en-camino.png"),
  pedidoEntregado: require("../../assets/images/ilustraciones/pedido-entregado.png"),
  repartidor: require("../../assets/images/ilustraciones/repartidor.png"),
  vacioCarrito: require("../../assets/images/vacios/vacio-carrito.png"),
  vacioDirecciones: require("../../assets/images/vacios/vacio-direcciones.png"),
  vacioFavoritos: require("../../assets/images/vacios/vacio-favoritos.png"),
  vacioGanancias: require("../../assets/images/vacios/vacio-ganancias.png"),
  vacioNotificaciones: require("../../assets/images/vacios/vacio-notificaciones.png"),
  vacioPedidos: require("../../assets/images/vacios/vacio-pedidos.png"),
} as const;

export const comida: Record<string, ImageSourcePropType> = {
  "comida/cat-bebidas": require("../../assets/images/comida/categorias/cat-bebidas.png"),
  "comida/cat-hamburguesas": require("../../assets/images/comida/categorias/cat-hamburguesas.png"),
  "comida/cat-pizza": require("../../assets/images/comida/categorias/cat-pizza.png"),
  "comida/cat-pollo": require("../../assets/images/comida/categorias/cat-pollo.png"),
  "comida/cat-postres": require("../../assets/images/comida/categorias/cat-postres.png"),
  "comida/cat-saludable": require("../../assets/images/comida/categorias/cat-saludable.png"),
  "comida/cat-tradicional": require("../../assets/images/comida/categorias/cat-tradicional.png"),
  "comida/combo-pollo": require("../../assets/images/comida/productos/combo-pollo.png"),
  "comida/hamburguesa-doble": require("../../assets/images/comida/productos/hamburguesa-doble.png"),
  "comida/papas-queso": require("../../assets/images/comida/productos/papas-queso.png"),
  "comida/pizza-pepperoni": require("../../assets/images/comida/productos/pizza-pepperoni.png"),
  "comida/refresco": require("../../assets/images/comida/productos/refresco.png"),
  "comida/portada-generica": require("../../assets/images/comida/portadas/portada-generica.png"),
  "comida/portada-hamburguesas": require("../../assets/images/comida/portadas/portada-hamburguesas.png"),
  "comida/portada-pizzeria": require("../../assets/images/comida/portadas/portada-pizzeria.png"),
  "comida/portada-pollo": require("../../assets/images/comida/portadas/portada-pollo.png"),
  "comida/producto-generico": require("../../assets/images/comida/productos/producto-generico.png"),
};

export type TipoImagen = "portada" | "producto" | "categoria";

const REGLAS: { palabras: RegExp; portada: string; producto: string; categoria: string }[] = [
  { palabras: /hamburgues|burger|parrilla/i, portada: "portada-hamburguesas", producto: "hamburguesa-doble", categoria: "cat-hamburguesas" },
  { palabras: /pizza|horno|napolitan/i, portada: "portada-pizzeria", producto: "pizza-pepperoni", categoria: "cat-pizza" },
  { palabras: /pollo|brasa|crocante|nugget|alita|wrap/i, portada: "portada-pollo", producto: "combo-pollo", categoria: "cat-pollo" },
  { palabras: /papa|frita/i, portada: "portada-hamburguesas", producto: "papas-queso", categoria: "cat-hamburguesas" },
  { palabras: /bebida|gaseosa|refresco|jugo|agua|limonada|caf[eé]|frapp|cappuccino/i, portada: "portada-generica", producto: "refresco", categoria: "cat-bebidas" },
  { palabras: /postre|helado|churro|dona|pastel|torta|volc[aá]n|chocolate|gelato/i, portada: "portada-generica", producto: "cat-postres", categoria: "cat-postres" },
  { palabras: /ensalada|saludable|verde|bowl/i, portada: "portada-generica", producto: "cat-saludable", categoria: "cat-saludable" },
  { palabras: /tradicional|criollo|sopa|tex mex|fajita|taco|sushi|nikkei|roll/i, portada: "portada-generica", producto: "cat-tradicional", categoria: "cat-tradicional" },
];

const GENERICA: Record<TipoImagen, string> = { portada: "portada-generica", producto: "producto-generico", categoria: "cat-tradicional" };

/**
 * Imagen local para una portada, un producto o una categoría.
 * - Si `valor` es una clave conocida ("comida/…"), usa esa imagen.
 * - Si no (URL vieja de terceros o vacío), elige por palabras del nombre.
 */
export function fuenteImagen(valor: string | null | undefined, tipo: TipoImagen, nombre = ""): ImageSourcePropType {
  if (valor) {
    const clave = valor.replace(/^\/+/, "").replace(/\.png$/i, "");
    if (comida[clave]) return comida[clave];
    if (comida[`comida/${clave}`]) return comida[`comida/${clave}`];
  }
  const regla = REGLAS.find((r) => r.palabras.test(nombre));
  return comida[`comida/${regla ? regla[tipo] : GENERICA[tipo]}`];
}
