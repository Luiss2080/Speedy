import { Image, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { imagenes } from "../../tema/imagenes";
import { RedesSociales } from "./RedesSociales";

const PROPORCION = 1536 / 466;

/** Pie del login con ola oscura y eslogan dibujado (pie_login de CrucePass) y la fila «Síguenos en redes». */
export function PieLogin({ texto }: { texto: string }) {
  const { width } = useWindowDimensions();
  const { bottom } = useSafeAreaInsets();
  return (
    <View className="mt-[24px] bg-tinta-fuerte" style={{ paddingBottom: bottom }}>
      <View accessible accessibilityLabel={texto}>
        <Image source={imagenes.pieLogin} style={{ width, height: width / PROPORCION }} resizeMode="cover" />
      </View>
      <RedesSociales />
    </View>
  );
}
