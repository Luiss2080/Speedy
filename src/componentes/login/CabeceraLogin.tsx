import { Image, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colores } from "../../tema/tokens";
import { imagenes } from "../../tema/imagenes";

const PROPORCION = 1536 / 977;

/**
 * Cabecera del login (cabecera_login de CrucePass). La imagen ya trae el logo,
 * «Speedy», el eslogan y la curva blanca, así que no se dibuja texto encima.
 */
export function CabeceraLogin({ eslogan }: { eslogan: string }) {
  const { width } = useWindowDimensions();
  const { top } = useSafeAreaInsets();
  const alto = width / PROPORCION;
  return (
    <View style={{ paddingTop: top, backgroundColor: colores.blanco }} accessible accessibilityRole="header" accessibilityLabel={`Speedy. ${eslogan}`}>
      <Image source={imagenes.cabeceraLogin} style={{ width, height: alto }} resizeMode="cover" />
    </View>
  );
}
