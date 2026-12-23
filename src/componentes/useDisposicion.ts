import { useWindowDimensions } from "react-native";

/** Desde este ancho la app se acomoda como tablet. */
export const ANCHO_TABLET = 768;
/** Ancho máximo del contenido en pantallas grandes (centrado). */
export const ANCHO_MAXIMO = 960;

/**
 * Datos de disposición según el ancho real de la ventana (cambia al girar o redimensionar).
 * columnas: 1 en celular, 2 en tablet y 3 en pantallas de 1200 px o más.
 */
export function useDisposicion() {
  const { width, height } = useWindowDimensions();
  const esTablet = width >= ANCHO_TABLET;
  const columnas = width >= 1200 ? 3 : esTablet ? 2 : 1;
  return { ancho: width, alto: height, esTablet, columnas, anchoContenido: Math.min(width, ANCHO_MAXIMO) };
}
