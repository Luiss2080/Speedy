import { Switch, type SwitchProps } from "react-native";

import { useColores } from "../tema/useColores";

/**
 * Interruptor con los colores de la marca. En web, react-native-web pinta el círculo
 * encendido de verde azulado (#009688) si no se le pasa `activeThumbColor`.
 */
export function Interruptor(props: Omit<SwitchProps, "trackColor" | "thumbColor">) {
  const colores = useColores();
  const extraWeb = { activeThumbColor: colores.blanco, activeTrackColor: colores.carmesi } as object;
  return (
    <Switch
      trackColor={{ false: colores.linea, true: colores.carmesi }}
      thumbColor={colores.blanco}
      {...extraWeb}
      {...props}
    />
  );
}
