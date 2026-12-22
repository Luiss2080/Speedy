import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View, type TextInput } from "react-native";

import { Aparece, Aviso, BotonDegradado, Campo, CuentasDemo, DialogoApp, Hoja, type CuentaDemo } from "../componentes";
import { CabeceraLogin } from "../componentes/login/CabeceraLogin";
import { PieLogin } from "../componentes/login/PieLogin";
import { loginUsuario } from "../servicios/BaseDeDatos";
import { guardarUsuarioRecordado, leerUsuarioRecordado } from "../servicios/usuarioRecordado";
import { useAuthStore } from "../stores/useAuthStore";
import { colores, radios } from "../tema/tokens";

type Errores = { usuario?: string; clave?: string };

/** Cuentas de la migración de demostración (ver docs/05_Credenciales.md), para entrar rápido al probar. */
const CUENTAS_DEMO: CuentaDemo[] = [
  { etiqueta: "Ana", detalle: "Cliente", icono: "person", email: "cliente@gmail.com", clave: "Speedy2026" },
  { etiqueta: "Carla", detalle: "Cliente nueva", icono: "person-outline", email: "carla@gmail.com", clave: "Speedy2026" },
  { etiqueta: "Juan", detalle: "Repartidor", icono: "bicycle", email: "moto@gmail.com", clave: "Speedy2026" },
  { etiqueta: "Horno", detalle: "Restaurante", icono: "restaurant", email: "horno@gmail.com", clave: "Speedy2026" },
];

/** Valida el formulario de login. Devuelve los errores por campo (vacío si está bien). */
export function validarLogin(usuario: string, clave: string): Errores {
  const e: Errores = {};
  if (!usuario.trim()) e.usuario = "Escribe tu usuario o correo.";
  if (!clave) e.clave = "Escribe tu contraseña.";
  else if (clave.length < 4) e.clave = "La contraseña tiene al menos 4 caracteres.";
  return e;
}

const vibrar = (tipo: "ok" | "error") => {
  if (Platform.OS === "web") return;
  if (tipo === "ok") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  else Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
};

export default function LoginVista() {
  const router = useRouter();
  const { login } = useAuthStore();
  const refClave = useRef<TextInput>(null);

  const [usuario, setUsuario] = useState("");
  const [clave, setClave] = useState("");
  const [recordar, setRecordar] = useState(false);
  const [errores, setErrores] = useState<Errores>({});
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const [dialogo, setDialogo] = useState<{ titulo: string; mensaje: string } | null>(null);

  useEffect(() => {
    leerUsuarioRecordado().then((u) => {
      if (u) {
        setUsuario(u);
        setRecordar(true);
      }
    });
  }, []);

  const entrar = async () => {
    const e = validarLogin(usuario, clave);
    setErrores(e);
    setErrorServidor(null);
    if (e.usuario || e.clave) {
      vibrar("error");
      return;
    }
    setCargando(true);
    vibrar("ok");
    const res = await loginUsuario(usuario.trim(), clave);
    setCargando(false);

    if (!res?.success) {
      vibrar("error");
      setErrorServidor(res?.message || "Usuario o contraseña incorrectos.");
      return;
    }
    await guardarUsuarioRecordado(recordar ? usuario.trim() : null);
    login(res.user, res.repartidor, res.token);
    const destino =
      res.user.rol === "repartidor" ? "/(driver-tabs)/" : res.user.rol === "restaurante" ? "/(restaurante-tabs)/cocina" : "/(client-tabs)/inicio";
    router.replace(destino as any);
  };

  return (
    <KeyboardAvoidingView style={estilos.raiz} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
        <CabeceraLogin eslogan="Tu delivery, al instante" />

        <Aparece indice={1} style={estilos.contenido}>
          <Hoja relleno={22}>
            <View style={estilos.tituloFila}>
              <View style={estilos.barra} />
              <View>
                <Text style={estilos.titulo} accessibilityRole="header">
                  Iniciar sesión
                </Text>
                <Text style={estilos.subtitulo}>Entra para pedir, repartir o atender tu local</Text>
              </View>
            </View>

            <Campo
              etiqueta="Usuario o correo"
              icono="person-outline"
              value={usuario}
              onChangeText={(t) => {
                setUsuario(t);
                if (errores.usuario) setErrores({ ...errores, usuario: undefined });
              }}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              textContentType="username"
              returnKeyType="next"
              onSubmitEditing={() => refClave.current?.focus()}
              error={errores.usuario}
            />
            <Campo
              ref={refClave}
              etiqueta="Contraseña"
              icono="lock-closed-outline"
              clave
              value={clave}
              onChangeText={(t) => {
                setClave(t);
                if (errores.clave) setErrores({ ...errores, clave: undefined });
              }}
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={entrar}
              error={errores.clave}
            />

            <View style={estilos.opciones}>
              <Pressable
                style={estilos.recordar}
                onPress={() => setRecordar((r) => !r)}
                hitSlop={8}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: recordar }}
                accessibilityLabel="Recordarme"
              >
                <View style={[estilos.casilla, recordar && estilos.casillaMarcada]}>
                  {recordar ? <Ionicons name="checkmark" size={15} color={colores.blanco} /> : null}
                </View>
                <Text style={estilos.textoOpcion}>Recordarme</Text>
              </Pressable>
              <Pressable
                hitSlop={8}
                accessibilityRole="link"
                onPress={() =>
                  setDialogo({
                    titulo: "Recuperar acceso",
                    mensaje:
                      "La recuperación por correo todavía no está disponible. Pide al administrador que restablezca tu contraseña y luego cámbiala desde tu perfil.",
                  })
                }
              >
                <Text style={estilos.enlace}>¿Olvidaste tu contraseña?</Text>
              </Pressable>
            </View>

            {errorServidor ? (
              <View style={{ marginBottom: 14 }}>
                <Aviso tipo="error" texto={errorServidor} />
              </View>
            ) : null}

            <CuentasDemo
              cuentas={CUENTAS_DEMO}
              elegida={usuario.trim().toLowerCase()}
              onElegir={(c) => {
                vibrar("ok");
                setUsuario(c.email);
                setClave(c.clave);
                setErrores({});
                setErrorServidor(null);
              }}
            />

            <BotonDegradado texto="Entrar" icono="log-in-outline" onPress={entrar} cargando={cargando} />

            <View style={estilos.registro}>
              <Text style={estilos.textoOpcion}>¿No tienes cuenta?</Text>
              <Pressable
                hitSlop={8}
                accessibilityRole="link"
                onPress={() => router.push("/registro" as any)}
              >
                <Text style={estilos.enlace}> Regístrate</Text>
              </Pressable>
            </View>
          </Hoja>
        </Aparece>

        <View style={{ flex: 1 }} />
        <PieLogin texto="Pide fácil, pide con Speedy" />
      </ScrollView>

      <DialogoApp
        visible={!!dialogo}
        titulo={dialogo?.titulo ?? ""}
        mensaje={dialogo?.mensaje ?? ""}
        icono="help-circle"
        textoAceptar="Entendido"
        onAceptar={() => setDialogo(null)}
      />
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: colores.blanco },
  contenido: { paddingHorizontal: 20, marginTop: -12 },
  tituloFila: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
  barra: { width: 5, height: 40, borderRadius: 3, backgroundColor: colores.carmesi, marginRight: 12 },
  titulo: { fontSize: 22, fontWeight: "800", color: colores.tinta },
  subtitulo: { fontSize: 14, color: colores.gris, marginTop: 2 },
  opciones: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 18, marginTop: 2 },
  recordar: { flexDirection: "row", alignItems: "center", gap: 8 },
  casilla: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: colores.grisClaro,
    alignItems: "center",
    justifyContent: "center",
  },
  casillaMarcada: { backgroundColor: colores.carmesi, borderColor: colores.carmesi },
  textoOpcion: { color: colores.gris, fontSize: 14 },
  enlace: { color: colores.carmesiOscuro, fontWeight: "700", fontSize: 14 },
  registro: { flexDirection: "row", justifyContent: "center", marginTop: 18, borderRadius: radios.pildora },
});
