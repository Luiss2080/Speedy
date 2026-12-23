import type { ReactNode } from "react";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colores } from "../tema/tokens";
import { EncabezadoApp } from "./EncabezadoApp";
import { ANCHO_MAXIMO } from "./useDisposicion";

type Props = React.ComponentProps<typeof EncabezadoApp> & {
  children: ReactNode;
  /** Zona fija al pie (por ejemplo, un botón Guardar). */
  pie?: ReactNode;
  /** Cuánto se monta la hoja sobre la cabecera. */
  solape?: number;
  /** Tirar hacia abajo para recargar. */
  recargando?: boolean;
  onRecargar?: () => void;
};

/**
 * Marco común: cabecera de color arriba y hoja de contenido que se monta encima con
 * esquinas redondeadas (la estructura de las pantallas de CrucePass).
 */
export function Pantalla({ children, pie, solape = 28, recargando, onRecargar, ...cabecera }: Props) {
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={estilos.raiz}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: (pie ? 16 : 32) + bottom }}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          onRecargar ? (
            <RefreshControl refreshing={!!recargando} onRefresh={onRecargar} tintColor={colores.blanco} colors={[colores.carmesi]} />
          ) : undefined
        }
      >
        <EncabezadoApp {...cabecera} />
        {/* En tablet el contenido queda centrado con un ancho máximo. */}
        <View style={[estilos.hoja, { marginTop: -solape, zIndex: 1 }]}>
          <View style={estilos.centro}>{children}</View>
        </View>
      </ScrollView>
      {pie ? (
        <View style={[estilos.pie, { paddingBottom: 12 + bottom }]}>
          <View style={estilos.centro}>{pie}</View>
        </View>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: colores.fondo },
  hoja: {
    backgroundColor: colores.fondo,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 20,
    minHeight: 400,
  },
  centro: { width: "100%", maxWidth: ANCHO_MAXIMO, alignSelf: "center" },
  pie: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: colores.blanco,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colores.linea,
  },
});
