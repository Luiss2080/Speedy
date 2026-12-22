import { Image, type ImageStyle, type StyleProp } from "react-native";

import { fuenteImagen, type TipoImagen } from "../tema/imagenes";

type Props = {
  /** Clave de imagen local ("comida/portada-pollo") o el valor que guarde la API. */
  valor?: string | null;
  tipo: TipoImagen;
  /** Nombre del restaurante, producto o categoría: se usa para elegir la imagen si falta. */
  nombre?: string;
  style: StyleProp<ImageStyle>;
};

/** Imagen de comida siempre local: nunca depende de sitios de terceros. */
export function MarcadorImagen({ valor, tipo, nombre, style }: Props) {
  return <Image source={fuenteImagen(valor, tipo, nombre)} style={style} resizeMode="cover" accessibilityIgnoresInvertColors />;
}
