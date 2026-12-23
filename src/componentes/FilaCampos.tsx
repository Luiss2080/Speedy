import { Children, type ReactNode } from "react";
import { View } from "react-native";

import { useDisposicion } from "./useDisposicion";

/**
 * Campos de un formulario uno al lado del otro en tablet (2 columnas);
 * en celular quedan uno debajo del otro, como siempre.
 */
export function FilaCampos({ children }: { children: ReactNode }) {
  const { esTablet } = useDisposicion();
  const hijos = Children.toArray(children).filter(Boolean);
  if (!esTablet) return <>{hijos}</>;
  return (
    <View className="flex-row items-start gap-[14px]">
      {hijos.map((h, i) => (
        <View key={i} className="flex-1">
          {h}
        </View>
      ))}
    </View>
  );
}
