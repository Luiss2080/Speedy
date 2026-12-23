import { Ionicons } from "@expo/vector-icons";
import { forwardRef, useState } from "react";
import { Pressable, Text, TextInput, View, type TextInputProps } from "react-native";

import { useColores } from "../tema/useColores";

type Props = TextInputProps & {
  etiqueta: string;
  icono: keyof typeof Ionicons.glyphMap;
  /** Campo de contraseña: oculta el texto y muestra el botón del ojo. */
  clave?: boolean;
  error?: string | null;
};

/** Campo en píldora con ícono a la izquierda (Campo de CrucePass). */
export const Campo = forwardRef<TextInput, Props>(function Campo({ etiqueta, icono, clave, error, style, ...resto }, ref) {
  const colores = useColores();
  const [visible, setVisible] = useState(false);
  const [foco, setFoco] = useState(false);
  return (
    <View className="mb-[14px]">
      <View className={`flex-row items-center h-[54px] pl-[6px] pr-[16px] rounded-pildora border-[1.5px] ${foco ? 'border-carmesi bg-superficie' : 'bg-campo border-transparent'} ${!!error ? 'border-peligro' : ''}`}>
        <View className="w-[42px] h-[42px] rounded-[21px] bg-carmesi-suave items-center justify-center mr-[10px]">
          <Ionicons name={icono} size={18} color={error ? colores.peligro : colores.carmesiOscuro} />
        </View>
        <TextInput
          ref={ref}
          accessibilityLabel={etiqueta}
          placeholder={etiqueta}
          placeholderTextColor={colores.grisClaro}
          secureTextEntry={clave && !visible}
          autoCapitalize={clave ? "none" : resto.autoCapitalize}
          className="flex-1 text-15.5 text-tinta py-0" style={style}
          {...resto}
          onFocus={(e) => {
            setFoco(true);
            resto.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFoco(false);
            resto.onBlur?.(e);
          }}
        />
        {clave ? (
          <Pressable
            onPress={() => setVisible((v) => !v)}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          >
            <Ionicons name={visible ? "eye-off-outline" : "eye-outline"} size={20} color={colores.gris} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text className="text-peligro text-13 mt-[6px] ml-[18px]" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
});
