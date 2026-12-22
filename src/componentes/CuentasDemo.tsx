import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { colores, espacios, radios } from "../tema/tokens";
import { Pulsa } from "./Pulsa";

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
 * Solo se muestra en desarrollo (__DEV__): en la app publicada no aparece.
 */
export function CuentasDemo({ cuentas, onElegir, elegida }: Props) {
  if (!__DEV__) return null;
  return (
    <View style={estilos.caja}>
      <View style={estilos.cabeza}>
        <Ionicons name="flash" size={14} color={colores.naranja} />
        <Text style={estilos.titulo}>Acceso rápido de prueba</Text>
      </View>
      {/* Fila que pasa a la línea siguiente si no caben: en web un ScrollView horizontal cortaba el chip. */}
      <View style={estilos.fila}>
        {cuentas.map((c) => {
          const activa = c.email === elegida;
          return (
            <Pulsa
              key={c.email}
              accessibilityLabel={`Rellenar con la cuenta de ${c.etiqueta} (${c.detalle})`}
              accessibilityState={{ selected: activa }}
              onPress={() => onElegir(c)}
              style={[estilos.chip, activa && estilos.chipActivo]}
            >
              <View style={[estilos.icono, activa && estilos.iconoActivo]}>
                <Ionicons name={c.icono} size={16} color={activa ? colores.blanco : colores.carmesi} />
              </View>
              <View>
                <Text style={[estilos.etiqueta, activa && estilos.textoActivo]}>{c.etiqueta}</Text>
                <Text style={[estilos.detalle, activa && estilos.textoActivo]} numberOfLines={1}>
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

const estilos = StyleSheet.create({
  caja: { marginBottom: espacios.l },
  cabeza: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: espacios.s },
  titulo: { fontSize: 12.5, fontWeight: "700", color: colores.gris, letterSpacing: 0.3 },
  fila: { flexDirection: "row", flexWrap: "wrap", gap: espacios.s },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: espacios.s,
    paddingVertical: 7,
    paddingLeft: 7,
    paddingRight: 14,
    borderRadius: radios.pildora,
    borderWidth: 1.5,
    borderColor: colores.linea,
    backgroundColor: colores.blanco,
  },
  chipActivo: { borderColor: colores.carmesi, backgroundColor: colores.carmesiSuave },
  icono: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colores.carmesiSuave,
  },
  iconoActivo: { backgroundColor: colores.carmesi },
  etiqueta: { fontSize: 13.5, fontWeight: "800", color: colores.tinta },
  detalle: { fontSize: 11.5, color: colores.gris, marginTop: 1 },
  textoActivo: { color: colores.carmesiOscuro },
});
