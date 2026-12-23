import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Text, type StyleProp, type TextStyle } from "react-native";

import { useReducirMovimiento } from "./useReducirMovimiento";

type Props = {
  valor: number;
  /** Cómo se escribe el número (por defecto, entero). */
  formato?: (n: number) => string;
  duracion?: number;
  style?: StyleProp<TextStyle>;
  /** Clases de NativeWind (Tailwind) del texto. */
  className?: string;
};

/** Número que sube desde 0 (o desde el valor anterior) hasta el nuevo, como los montos de CrucePass. */
export function ContadorAnimado({ valor, formato = (n) => String(Math.round(n)), duracion = 900, style, className }: Props) {
  const reducir = useReducirMovimiento();
  const anim = useRef(new Animated.Value(0)).current;
  const [mostrado, setMostrado] = useState(reducir ? valor : 0);

  useEffect(() => {
    if (reducir) {
      anim.setValue(valor);
      setMostrado(valor);
      return;
    }
    const id = anim.addListener(({ value }) => setMostrado(value));
    const a = Animated.timing(anim, { toValue: valor, duration: duracion, easing: Easing.out(Easing.cubic), useNativeDriver: false });
    a.start(() => setMostrado(valor));
    return () => {
      a.stop();
      anim.removeListener(id);
    };
  }, [anim, valor, duracion, reducir]);

  return (
    <Text className={className} style={style} accessibilityLabel={formato(valor)}>
      {formato(mostrado)}
    </Text>
  );
}
