import { useRouter } from "expo-router";

import { Aparece, Hoja, OpcionHoja, Pantalla, TituloSeccion } from "../../src/componentes";
import { useAuthStore } from "../../src/stores/useAuthStore";
import { imagenes } from "../../src/tema/imagenes";
import { CerrarSesion, DatosCuenta, VersionApp } from "../../src/vistas/comun/MenuCuenta";

/** Perfil de la cuenta de soporte. */
export default function SoportePerfil() {
  const router = useRouter();
  const { user } = useAuthStore();
  return (
    <Pantalla
      etiqueta="Equipo de soporte"
      titulo={user?.nombre || "Mi perfil"}
      subtitulo={user?.email || ""}
      avatar={{ inicial: user?.nombre, uri: user?.avatar }}
      acciones={[{ icono: "create-outline", etiqueta: "Editar perfil", onPress: () => router.push("/perfil/editar" as never) }]}
      imagen={imagenes.cabeceraInicio}
      alto={150}
      solape={36}
    >
      <Aparece>
        <DatosCuenta />
      </Aparece>

      <TituloSeccion titulo="Cuenta" />
      <Aparece indice={1}>
        <Hoja relleno={12}>
          <OpcionHoja icono="key-outline" titulo="Cambiar contraseña" detalle="Protege tu cuenta" onPress={() => router.push("/perfil/clave" as never)} />
          <OpcionHoja icono="options-outline" titulo="Preferencias" detalle="Tema, tamaño del texto y animaciones" onPress={() => router.push("/perfil/preferencias" as never)} />
          <OpcionHoja icono="help-circle-outline" titulo="Centro de ayuda" detalle="Las preguntas que ven los clientes" onPress={() => router.push("/perfil/ayuda" as never)} />
          <OpcionHoja icono="information-circle-outline" titulo="Acerca de Speedy" detalle="Versión, términos y privacidad" onPress={() => router.push("/perfil/acerca" as never)} ultima />
        </Hoja>
      </Aparece>

      <Aparece indice={2} className="mt-[16px]">
        <CerrarSesion />
      </Aparece>
      <VersionApp />
    </Pantalla>
  );
}
