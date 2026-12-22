import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View, type TextInput } from "react-native";

import { Aparece, Aviso, BotonDegradado, Campo, Hoja, Pantalla } from "../componentes";
import { registrarUsuario } from "../servicios/BaseDeDatos";
import { useAuthStore } from "../stores/useAuthStore";
import { colores } from "../tema/tokens";
import { reglasClave, validarRegistro, type ErroresRegistro } from "../utils/reglasClave";

export default function RegistroVista() {
  const router = useRouter();
  const { login } = useAuthStore();
  const refEmail = useRef<TextInput>(null);
  const refClave = useRef<TextInput>(null);
  const refConfirmar = useRef<TextInput>(null);
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [clave, setClave] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [errores, setErrores] = useState<ErroresRegistro>({});
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const reglas = reglasClave(clave, "").slice(0, 3);
  const limpiar = (c: keyof ErroresRegistro) => errores[c] && setErrores({ ...errores, [c]: undefined });

  const crear = async () => {
    const e = validarRegistro(nombre, email, clave, confirmar);
    setErrores(e);
    setErrorServidor(null);
    if (Object.values(e).some(Boolean)) return;
    setEnviando(true);
    const r = await registrarUsuario({ nombre: nombre.trim(), email: email.trim(), password: clave, telefono: telefono.trim() || undefined });
    setEnviando(false);
    if (!r?.success) {
      if (r?.errores?.email || /correo/i.test(r?.message || "")) setErrores({ email: r.message });
      else setErrorServidor(r?.message || "No se pudo crear la cuenta.");
      return;
    }
    login(r.user, undefined, r.token);
    router.replace("/(client-tabs)/inicio" as any);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Stack.Screen options={{ headerShown: false }} />
      <Pantalla
        etiqueta="Bienvenido"
        titulo="Crear cuenta"
        subtitulo="Pide en tus restaurantes favoritos"
        onAtras={() => router.back()}
        alto={130}
        pie={<BotonDegradado texto="Crear mi cuenta" icono="person-add-outline" onPress={crear} cargando={enviando} />}
      >
        <Aparece>
          <Hoja relleno={20}>
            <Campo
              etiqueta="Nombre y apellido"
              icono="person-outline"
              value={nombre}
              onChangeText={(t) => {
                setNombre(t);
                limpiar("nombre");
              }}
              autoCapitalize="words"
              textContentType="name"
              returnKeyType="next"
              onSubmitEditing={() => refEmail.current?.focus()}
              error={errores.nombre}
            />
            <Campo
              ref={refEmail}
              etiqueta="Correo"
              icono="mail-outline"
              value={email}
              onChangeText={(t) => {
                setEmail(t);
                limpiar("email");
              }}
              autoCapitalize="none"
              keyboardType="email-address"
              textContentType="emailAddress"
              returnKeyType="next"
              error={errores.email}
            />
            <Campo etiqueta="Teléfono (opcional)" icono="call-outline" value={telefono} onChangeText={setTelefono} keyboardType="phone-pad" textContentType="telephoneNumber" />
            <Campo
              ref={refClave}
              etiqueta="Contraseña"
              icono="lock-closed-outline"
              clave
              value={clave}
              onChangeText={(t) => {
                setClave(t);
                limpiar("clave");
              }}
              textContentType="newPassword"
              returnKeyType="next"
              onSubmitEditing={() => refConfirmar.current?.focus()}
              error={errores.clave}
            />
            <View style={estilos.reglas} accessible accessibilityLabel={reglas.map((r) => `${r.texto}: ${r.cumple ? "cumple" : "falta"}`).join(". ")}>
              {reglas.map((r) => (
                <View key={r.texto} style={estilos.regla}>
                  <Ionicons name={r.cumple ? "checkmark-circle" : "ellipse-outline"} size={16} color={r.cumple ? colores.exito : colores.grisClaro} />
                  <Text style={[estilos.reglaTexto, r.cumple && { color: colores.tinta }]}>{r.texto}</Text>
                </View>
              ))}
            </View>
            <Campo
              ref={refConfirmar}
              etiqueta="Repite la contraseña"
              icono="lock-closed-outline"
              clave
              value={confirmar}
              onChangeText={(t) => {
                setConfirmar(t);
                limpiar("confirmar");
              }}
              textContentType="newPassword"
              returnKeyType="done"
              onSubmitEditing={crear}
              error={errores.confirmar}
            />
          </Hoja>
        </Aparece>
        {errorServidor ? (
          <View style={{ marginTop: 14 }}>
            <Aviso tipo="error" texto={errorServidor} />
          </View>
        ) : null}
        <Text style={estilos.legal}>Las cuentas de repartidor las crea el equipo de Speedy.</Text>
      </Pantalla>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  reglas: { gap: 6, marginTop: -4, marginBottom: 14, paddingHorizontal: 4 },
  regla: { flexDirection: "row", alignItems: "center", gap: 8 },
  reglaTexto: { fontSize: 13.5, color: colores.gris },
  legal: { textAlign: "center", fontSize: 12.5, color: colores.grisClaro, marginTop: 16 },
});
