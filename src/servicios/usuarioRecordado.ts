import AsyncStorage from "@react-native-async-storage/async-storage";

const CLAVE = "speedy:usuario-recordado";

/** Usuario guardado con «Recordarme» (solo el nombre, nunca la contraseña). */
export async function leerUsuarioRecordado(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(CLAVE);
  } catch {
    return null;
  }
}

export async function guardarUsuarioRecordado(usuario: string | null): Promise<void> {
  try {
    if (usuario) await AsyncStorage.setItem(CLAVE, usuario);
    else await AsyncStorage.removeItem(CLAVE);
  } catch {
    // Si el almacenamiento falla, el login sigue funcionando sin recordar.
  }
}
