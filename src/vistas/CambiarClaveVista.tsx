import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View, type TextInput } from "react-native";

import { Aparece, Aviso, BotonDegradado, Campo, DialogoApp, Hoja, Pantalla } from "../componentes";
import { cambiarClave } from "../servicios/BaseDeDatos";
import { authHeaders, useAuthStore } from "../stores/useAuthStore";
import { colores } from "../tema/tokens";
import { reglasClave, validarCambioClave, type ErroresClave } from "../utils/reglasClave";

export default function CambiarClaveVista() {
  const router = useRouter();
  const { user } = useAuthStore();
  const refNueva = useRef<TextInput>(null);
  const refConfirmar = useRef<TextInput>(null);

  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [errores, setErrores] = useState<ErroresClave>({});
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [listo, setListo] = useState(false);

  const reglas = reglasClave(nueva, actual);

  const guardar = async () => {
    const e = validarCambioClave(actual, nueva, confirmar);
    setErrores(e);
    setErrorServidor(null);
    if (e.actual || e.nueva || e.confirmar || !user) return;
    setGuardando(true);
    const r = await cambiarClave(user.id, actual, nueva, authHeaders());
    setGuardando(false);
    if (!r.success) {
      if (r.message?.toLowerCase().includes("actual")) setErrores({ actual: r.message });
      else setErrorServidor(r.message || "No se pudo cambiar la contraseña.");
      return;
    }
    setListo(true);
  };

  const limpiar = (campo: keyof ErroresClave) => errores[campo] && setErrores({ ...errores, [campo]: undefined });

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Pantalla
        etiqueta="Seguridad"
        titulo="Cambiar contraseña"
        subtitulo="Protege tu cuenta"
        onAtras={() => router.back()}
        alto={120}
        pie={<BotonDegradado texto="Guardar contraseña" icono="shield-checkmark-outline" onPress={guardar} cargando={guardando} />}
      >
        <Aparece>
          <Hoja relleno={20}>
            <Campo
              etiqueta="Contraseña actual"
              icono="lock-closed-outline"
              clave
              value={actual}
              onChangeText={(t) => {
                setActual(t);
                limpiar("actual");
              }}
              textContentType="password"
              returnKeyType="next"
              onSubmitEditing={() => refNueva.current?.focus()}
              error={errores.actual}
            />
            <Campo
              ref={refNueva}
              etiqueta="Contraseña nueva"
              icono="key-outline"
              clave
              value={nueva}
              onChangeText={(t) => {
                setNueva(t);
                limpiar("nueva");
              }}
              textContentType="newPassword"
              returnKeyType="next"
              onSubmitEditing={() => refConfirmar.current?.focus()}
              error={errores.nueva}
            />
            <Campo
              ref={refConfirmar}
              etiqueta="Repite la contraseña nueva"
              icono="checkmark-done-outline"
              clave
              value={confirmar}
              onChangeText={(t) => {
                setConfirmar(t);
                limpiar("confirmar");
              }}
              textContentType="newPassword"
              returnKeyType="done"
              onSubmitEditing={guardar}
              error={errores.confirmar}
            />
          </Hoja>
        </Aparece>

        <Aparece indice={1} style={{ marginTop: 16 }}>
          <Hoja relleno={18}>
            <Text style={estilos.reglasTitulo}>La contraseña nueva debe tener</Text>
            {reglas.map((r) => (
              <View key={r.texto} style={estilos.regla} accessibilityLabel={`${r.texto}: ${r.cumple ? "cumple" : "falta"}`}>
                <Ionicons
                  name={r.cumple ? "checkmark-circle" : "ellipse-outline"}
                  size={20}
                  color={r.cumple ? colores.exito : colores.grisClaro}
                />
                <Text style={[estilos.reglaTexto, r.cumple && { color: colores.tinta }]}>{r.texto}</Text>
              </View>
            ))}
          </Hoja>
        </Aparece>

        {errorServidor ? (
          <View style={{ marginTop: 16 }}>
            <Aviso tipo="error" texto={errorServidor} />
          </View>
        ) : null}
      </Pantalla>

      <DialogoApp
        visible={listo}
        icono="shield-checkmark"
        titulo="Contraseña actualizada"
        mensaje="La próxima vez que entres, usa tu contraseña nueva."
        textoAceptar="Listo"
        onAceptar={() => {
          setListo(false);
          router.back();
        }}
      />
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  reglasTitulo: { fontSize: 15, fontWeight: "700", color: colores.tinta, marginBottom: 10 },
  regla: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 4 },
  reglaTexto: { fontSize: 14, color: colores.gris },
});
