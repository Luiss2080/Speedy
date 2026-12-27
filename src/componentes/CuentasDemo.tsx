import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";

import { colores } from "../tema/tokens";
import { Pulsa } from "./Pulsa";
import { MODO_DEMO } from '../modoDemo';

export type CuentaDemo = {
  /** Texto corto del chip, por ejemplo «Ana». */
  etiqueta: string;
  /** Detalle debajo, por ejemplo «Cliente». */
  detalle: string;
  icono: keyof typeof Ionicons.glyphMap;
  email: string;
  clave: string;
};

type Props = {
  cuentas: CuentaDemo[];
  /** Rellena el formulario; el usuario luego pulsa «Entrar». */
  onElegir: (cuenta: CuentaDemo) => void;
  /** Correo de la cuenta elegida, para marcarla. */
  elegida?: string;
};

/**
 * Fila de cuentas de prueba: al tocar una se rellenan correo y contraseña (no entra sola).
 * Solo se muestra en modo demostración (MODO_DEMO): en la app publicada no aparece.
 */
export function CuentasDemo({ cuentas, onElegir, elegida }: Props) {
  if (!MODO_DEMO) return null;
  return (
    <View className="mb-[16px]">
      <View className="flex-row items-center gap-[6px] mb-[8px]">
        <Ionicons name="flash" size={14} color={colores.naranja} />
        <Text className="text-12.5 font-bold text-gris tracking-[0.3px]">Acceso rápido de prueba</Text>
      </View>
      {/* Fila que pasa a la línea siguiente si no caben: en web un ScrollView horizontal cortaba el chip. */}
      <View className="flex-row flex-wrap gap-[8px]">
        {cuentas.map((c) => {
          const activa = c.email === elegida;
          return (
            <Pulsa
              key={c.email}
              accessibilityLabel={`Rellenar con la cuenta de ${c.etiqueta} (${c.detalle})`}
              accessibilityState={{ selected: activa }}
              onPress={() => onElegir(c)}
              className={`flex-row items-center gap-[8px] py-[7px] pl-[7px] pr-[14px] rounded-pildora border-[1.5px] ${activa ? 'border-carmesi bg-carmesi-suave' : 'border-linea bg-superficie'}`}
            >
              <View className={`w-[30px] h-[30px] rounded-[15px] items-center justify-center ${activa ? 'bg-carmesi' : 'bg-carmesi-suave'}`}>
                <Ionicons name={c.icono} size={16} color={activa ? colores.blanco : colores.carmesi} />
              </View>
              <View>
                <Text className={`text-13.5 font-extrabold ${activa ? 'text-carmesi-oscuro' : 'text-tinta'}`}>{c.etiqueta}</Text>
                <Text className={`text-11.5 mt-[1px] ${activa ? 'text-carmesi-oscuro' : 'text-gris'}`} numberOfLines={1}>
                  {c.detalle}
                </Text>
              </View>
            </Pulsa>
          );
        })}
      </View>
    </View>
  );
}
