import { Stack } from "expo-router";

import CambiarClaveVista from "../../src/vistas/CambiarClaveVista";

export default function CambiarClave() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <CambiarClaveVista />
    </>
  );
}
