import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View, type TextInput } from "react-native";

import { Aparece, Aviso, BotonDegradado, Campo, CuentasDemo, DialogoApp, Hoja, type CuentaDemo } from "../componentes";
import { CabeceraLogin } from "../componentes/login/CabeceraLogin";
import { PieLogin } from "../componentes/login/PieLogin";
import { loginUsuario } from "../servicios/BaseDeDatos";
import { guardarUsuarioRecordado, leerUsuarioRecordado } from "../servicios/usuarioRecordado";
import { useAuthStore } from "../stores/useAuthStore";
import { colores } from "../tema/tokens";
import { type ErroresLogin as Errores, validarLogin } from "../utils/formularios";


/** Cuentas de la migración de demostración (ver docs/05_Credenciales.md), para entrar rápido al probar. */
const CUENTAS_DEMO: CuentaDemo[] = [
  { etiqueta: "Ana", detalle: "Cliente", icono: "person", email: "cliente@gmail.com", clave: "Speedy2026" },
  { etiqueta: "Carla", detalle: "Cliente nueva", icono: "person-outline", email: "carla@gmail.com", clave: "Speedy2026" },
  { etiqueta: "Juan", detalle: "Repartidor", icono: "bicycle", email: "moto@gmail.com", clave: "Speedy2026" },
  { etiqueta: "Horno", detalle: "Restaurante", icono: "restaurant", email: "horno@gmail.com", clave: "Speedy2026" },
];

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
    <KeyboardAvoidingView className="flex-1 bg-white" behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="grow" bounces={false}>
        <CabeceraLogin eslogan="Tu delivery, al instante" />

        <Aparece indice={1} className="px-[20px] -mt-[12px]">
          <Hoja relleno={22}>
            <View className="flex-row items-center mb-[20px]">
              <View className="w-[5px] h-[40px] rounded-[3px] bg-carmesi mr-[12px]" />
              <View>
                <Text className="text-[22px] font-extrabold text-tinta" accessibilityRole="header">
                  Iniciar sesión
                </Text>
                <Text className="text-[14px] text-gris mt-[2px]">Entra para pedir, repartir o atender tu local</Text>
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

            <View className="flex-row items-center justify-between mb-[18px] mt-[2px]">
              <Pressable
                className="flex-row items-center gap-[8px]"
                onPress={() => setRecordar((r) => !r)}
                hitSlop={8}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: recordar }}
                accessibilityLabel="Recordarme"
              >
                <View className={`w-[22px] h-[22px] rounded-[7px] border-[1.5px] items-center justify-center ${recordar ? 'bg-carmesi border-carmesi' : 'border-gris-claro'}`}>
                  {recordar ? <Ionicons name="checkmark" size={15} color={colores.blanco} /> : null}
                </View>
                <Text className="text-gris text-[14px]">Recordarme</Text>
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
                <Text className="text-carmesi-oscuro font-bold text-[14px]">¿Olvidaste tu contraseña?</Text>
              </Pressable>
            </View>

            {errorServidor ? (
              <View className="mb-[14px]">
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

            <View className="flex-row justify-center mt-[18px] rounded-pildora">
              <Text className="text-gris text-[14px]">¿No tienes cuenta?</Text>
              <Pressable
                hitSlop={8}
                accessibilityRole="link"
                onPress={() => router.push("/registro" as any)}
              >
                <Text className="text-carmesi-oscuro font-bold text-[14px]"> Regístrate</Text>
              </Pressable>
            </View>
          </Hoja>
        </Aparece>

        <View className="flex-1" />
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
