import { Children, type ReactNode } from "react";
import { View } from "react-native";

import { useDisposicion } from "./useDisposicion";

type Props = { children: ReactNode; /** Columnas máximas (por defecto las de la pantalla: 1, 2 o 3). */ maxColumnas?: number; espacio?: number };

/** Lista de tarjetas que en celular va en una columna y en tablet en 2 o 3. */
export function Grilla({ children, maxColumnas = 3, espacio = 12 }: Props) {
  const { columnas } = useDisposicion();
  const n = Math.max(1, Math.min(columnas, maxColumnas));
  const hijos = Children.toArray(children).filter(Boolean);
  if (n === 1) return <>{hijos}</>;
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", marginHorizontal: -espacio / 2 }}>
      {hijos.map((h, i) => (
        <View key={i} style={{ width: `${100 / n}%`, paddingHorizontal: espacio / 2 }}>
          {h}
        </View>
      ))}
    </View>
  );
}
