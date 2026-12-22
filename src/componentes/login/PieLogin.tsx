import { Image, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colores } from "../../tema/tokens";
import { imagenes } from "../../tema/imagenes";

const PROPORCION = 1536 / 466;

/** Pie del login con ola oscura y eslogan dibujado (pie_login de CrucePass). */
export function PieLogin({ texto }: { texto: string }) {
  const { width } = useWindowDimensions();
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={{ marginTop: 24, backgroundColor: colores.tintaFuerte, paddingBottom: bottom }} accessible accessibilityLabel={texto}>
      <Image source={imagenes.pieLogin} style={{ width, height: width / PROPORCION }} resizeMode="cover" />
    </View>
  );
}
