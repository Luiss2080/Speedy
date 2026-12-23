import { useRouter } from "expo-router";

import { Aparece, Hoja, OpcionHoja, Pantalla, TituloSeccion } from "../../src/componentes";
import { useAuthStore } from "../../src/stores/useAuthStore";
import { imagenes } from "../../src/tema/imagenes";
import { CerrarSesion, DatosCuenta, VersionApp } from "../../src/vistas/comun/MenuCuenta";

/** Perfil del encargado del restaurante. */
export default function RestaurantePerfil() {
  const router = useRouter();
  const { user } = useAuthStore();
  return (
    <Pantalla
      etiqueta="Encargado del local"
      titulo={user?.nombre || "Mi perfil"}
      subtitulo={user?.email || ""}
      avatar={{ inicial: user?.nombre, uri: user?.avatar }}
      acciones={[{ icono: "create-outline", etiqueta: "Editar perfil", onPress: () => router.push("/perfil/editar" as any) }]}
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
          <OpcionHoja icono="stats-chart-outline" titulo="Ventas del local" detalle="Últimos 7 días y platos más pedidos" onPress={() => router.push("/panel/ventas" as any)} />
          <OpcionHoja icono="key-outline" titulo="Cambiar contraseña" detalle="Protege tu cuenta" onPress={() => router.push("/perfil/clave" as any)} />
          <OpcionHoja icono="options-outline" titulo="Preferencias" detalle="Tema, tamaño del texto y animaciones" onPress={() => router.push("/perfil/preferencias" as any)} />
          <OpcionHoja icono="help-circle-outline" titulo="Centro de ayuda" detalle="Preguntas frecuentes y contacto" onPress={() => router.push("/perfil/ayuda" as any)} />
          <OpcionHoja icono="information-circle-outline" titulo="Acerca de Speedy" detalle="Versión, términos y privacidad" onPress={() => router.push("/perfil/acerca" as any)} ultima />
        </Hoja>
      </Aparece>

      <Aparece indice={2} className="mt-[16px]">
        <CerrarSesion />
      </Aparece>
      <VersionApp />
    </Pantalla>
  );
}
