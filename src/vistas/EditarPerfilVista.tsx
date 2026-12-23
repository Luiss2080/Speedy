import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, View } from "react-native";

import { Aparece, Aviso, BotonDegradado, Campo, DialogoApp, Hoja, OpcionHoja, Pantalla } from "../componentes";
import { actualizarPerfil } from "../servicios/BaseDeDatos";
import { authHeaders, useAuthStore } from "../stores/useAuthStore";

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type ErroresPerfil = { nombre?: string; email?: string; telefono?: string };

/** Errores del formulario de perfil (vacío si está bien). El teléfono es opcional. */
export function validarPerfil(nombre: string, email: string, telefono = ""): ErroresPerfil {
  const e: ErroresPerfil = {};
  if (nombre.trim().length < 2) e.nombre = "Escribe tu nombre (al menos 2 letras).";
  if (!CORREO.test(email.trim())) e.email = "Escribe un correo válido, por ejemplo ana@correo.com.";
  const digitos = telefono.replace(/\D/g, "");
  if (telefono.trim() && (digitos.length < 7 || digitos.length > 15 || !/^\+?[\d\s-]+$/.test(telefono.trim())))
    e.telefono = "Escribe un teléfono válido, por ejemplo 70012345.";
  return e;
}

export default function EditarPerfilVista() {
  const router = useRouter();
  const { user, login } = useAuthStore();
  const [nombre, setNombre] = useState(user?.nombre || "");
  const [email, setEmail] = useState(user?.email || "");
  const [telefono, setTelefono] = useState(user?.telefono || "");
  const [errores, setErrores] = useState<ErroresPerfil>({});
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [listo, setListo] = useState(false);

  const guardar = async () => {
    const e = validarPerfil(nombre, email, telefono);
    setErrores(e);
    setErrorServidor(null);
    if (e.nombre || e.email || e.telefono || !user) return;
    setGuardando(true);
    const r = await actualizarPerfil(user.id, { nombre: nombre.trim(), email: email.trim(), telefono: telefono.trim() }, authHeaders());
    setGuardando(false);
    if (!r.success) {
      setErrorServidor(r.message || "No se pudo guardar el perfil.");
      return;
    }
    login({ ...user, nombre: nombre.trim(), email: email.trim(), telefono: telefono.trim() || undefined }, undefined);
    setListo(true);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Stack.Screen options={{ headerShown: false }} />
      <Pantalla
        etiqueta="Tu cuenta"
        titulo="Editar perfil"
        subtitulo="Así te verán los repartidores"
        avatar={{ inicial: nombre || "?", uri: user?.avatar }}
        onAtras={() => router.back()}
        alto={130}
        pie={<BotonDegradado texto="Guardar cambios" icono="save-outline" onPress={guardar} cargando={guardando} />}
      >
        <Aparece>
          <Hoja relleno={20}>
            <Campo
              etiqueta="Nombre"
              icono="person-outline"
              value={nombre}
              onChangeText={(t) => {
                setNombre(t);
                if (errores.nombre) setErrores({ ...errores, nombre: undefined });
              }}
              autoCapitalize="words"
              textContentType="name"
              error={errores.nombre}
            />
            <Campo
              etiqueta="Correo"
              icono="mail-outline"
              value={email}
              onChangeText={(t) => {
                setEmail(t);
                if (errores.email) setErrores({ ...errores, email: undefined });
              }}
              autoCapitalize="none"
              keyboardType="email-address"
              textContentType="emailAddress"
              error={errores.email}
            />
            <Campo
              etiqueta="Teléfono (opcional)"
              icono="call-outline"
              value={telefono}
              onChangeText={(t) => {
                setTelefono(t);
                if (errores.telefono) setErrores({ ...errores, telefono: undefined });
              }}
              keyboardType="phone-pad"
              textContentType="telephoneNumber"
              maxLength={20}
              error={errores.telefono}
            />
          </Hoja>
        </Aparece>
        <Aparece indice={1} style={{ marginTop: 16 }}>
          <Hoja relleno={12}>
            <OpcionHoja icono="key-outline" titulo="Cambiar contraseña" detalle="Pide la actual y una nueva" onPress={() => router.push("/perfil/clave" as any)} ultima />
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
        icono="checkmark-circle"
        titulo="Perfil actualizado"
        mensaje="Guardamos tu nombre, tu correo y tu teléfono."
        textoAceptar="Listo"
        onAceptar={() => {
          setListo(false);
          router.back();
        }}
      />
    </KeyboardAvoidingView>
  );
}
