import { Ionicons } from "@expo/vector-icons";
import { forwardRef, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";

import { colores, radios } from "../tema/tokens";

type Props = TextInputProps & {
  etiqueta: string;
  icono: keyof typeof Ionicons.glyphMap;
  /** Campo de contraseña: oculta el texto y muestra el botón del ojo. */
  clave?: boolean;
  error?: string | null;
};

/** Campo en píldora con ícono a la izquierda (Campo de CrucePass). */
export const Campo = forwardRef<TextInput, Props>(function Campo({ etiqueta, icono, clave, error, style, ...resto }, ref) {
  const [visible, setVisible] = useState(false);
  const [foco, setFoco] = useState(false);
  return (
    <View style={estilos.contenedor}>
      <View style={[estilos.caja, foco && estilos.foco, !!error && estilos.conError]}>
        <View style={estilos.icono}>
          <Ionicons name={icono} size={18} color={error ? colores.peligro : colores.carmesiOscuro} />
        </View>
        <TextInput
          ref={ref}
          accessibilityLabel={etiqueta}
          placeholder={etiqueta}
          placeholderTextColor={colores.grisClaro}
          secureTextEntry={clave && !visible}
          autoCapitalize={clave ? "none" : resto.autoCapitalize}
          style={[estilos.entrada, style]}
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
        <Text style={estilos.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
});

const estilos = StyleSheet.create({
  contenedor: { marginBottom: 14 },
  caja: {
    flexDirection: "row",
    alignItems: "center",
    height: 54,
    paddingLeft: 6,
    paddingRight: 16,
    borderRadius: radios.pildora,
    backgroundColor: colores.campo,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  foco: { borderColor: colores.carmesi, backgroundColor: colores.blanco },
  conError: { borderColor: colores.peligro },
  icono: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colores.carmesiSuave,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  entrada: { flex: 1, fontSize: 15.5, color: colores.tinta, paddingVertical: 0 },
  error: { color: colores.peligro, fontSize: 13, marginTop: 6, marginLeft: 18 },
});
