import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { DialogoApp, Hoja, OpcionHoja } from "../../componentes";
import { useAuthStore } from "../../stores/useAuthStore";
import { colores } from "../../tema/tokens";

/** Tarjeta con los datos de la cuenta (nombre, correo y teléfono). */
export function DatosCuenta() {
  const { user } = useAuthStore();
  return (
    <Hoja relleno={12}>
      <OpcionHoja icono="person-outline" titulo={user?.nombre || "Sin nombre"} detalle="Nombre" />
      <OpcionHoja icono="mail-outline" titulo={user?.email || "Sin correo"} detalle="Correo" />
      <OpcionHoja icono="call-outline" titulo={user?.telefono || "Sin teléfono"} detalle="Teléfono" ultima />
    </Hoja>
  );
}

/** Botón de cerrar sesión con confirmación (DialogoApp en lugar de Alert). */
export function CerrarSesion() {
  const router = useRouter();
  const { logout } = useAuthStore();
  const [preguntar, setPreguntar] = useState(false);
  return (
    <>
      <Hoja relleno={12}>
        <OpcionHoja icono="log-out-outline" titulo="Cerrar sesión" peligro onPress={() => setPreguntar(true)} ultima />
      </Hoja>
      <DialogoApp
        visible={preguntar}
        icono="log-out-outline"
        titulo="¿Cerrar sesión?"
        mensaje="Tendrás que volver a entrar con tu usuario y contraseña."
        textoAceptar="Cerrar sesión"
        textoCancelar="Cancelar"
        onCancelar={() => setPreguntar(false)}
        onAceptar={() => {
          setPreguntar(false);
          logout();
          router.replace("/");
        }}
      />
    </>
  );
}

/** Pie con la versión de la app. */
export function VersionApp() {
  return (
    <View style={{ alignItems: "center", marginTop: 20 }}>
      <Text style={estilos.version}>Speedy · versión 1.0.0</Text>
    </View>
  );
}

const estilos = StyleSheet.create({ version: { fontSize: 12.5, color: colores.grisClaro } });
