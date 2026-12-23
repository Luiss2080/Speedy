import { useRouter } from "expo-router";

import { Aparece, Hoja, OpcionHoja, Pantalla, TituloSeccion } from "../../src/componentes";
import { useAuthStore, type RepartidorInfo } from "../../src/stores/useAuthStore";
import { imagenes } from "../../src/tema/imagenes";
import { CerrarSesion, DatosCuenta, VersionApp } from "../../src/vistas/comun/MenuCuenta";

export default function DriverPerfil() {
  const router = useRouter();
  const { user, repartidorInfo } = useAuthStore();
  const info: Partial<RepartidorInfo> = repartidorInfo ?? {};
  const tipo = info.tipo_vehiculo ? String(info.tipo_vehiculo).charAt(0).toUpperCase() + String(info.tipo_vehiculo).slice(1) : "";
  const vehiculo = [tipo, info.modelo_vehiculo].filter(Boolean).join(" · ");

  return (
    <Pantalla
      etiqueta="Socio repartidor"
      titulo={user?.nombre || "Mi perfil"}
      subtitulo={user?.email || ""}
      avatar={{ inicial: user?.nombre, uri: user?.avatar || info.foto_perfil }}
      acciones={[{ icono: "create-outline", etiqueta: "Editar perfil", onPress: () => router.push("/perfil/editar") }]}
      imagen={imagenes.cabeceraRepartidor}
      alto={150}
      solape={36}
    >
      <Aparece>
        <DatosCuenta />
      </Aparece>

      <TituloSeccion titulo="Mi vehículo" />
      <Aparece indice={1}>
        <Hoja relleno={12}>
          <OpcionHoja icono="bicycle-outline" titulo={vehiculo || "Sin datos del vehículo"} detalle="Tipo y modelo" />
          <OpcionHoja icono="pricetag-outline" titulo={info.placa_vehiculo || "Sin placa"} detalle="Placa" ultima />
        </Hoja>
      </Aparece>

      <TituloSeccion titulo="Preferencias" />
      <Aparece indice={2}>
        <Hoja relleno={12}>
          <OpcionHoja icono="options-outline" titulo="Preferencias" detalle="Tema, tamaño del texto, avisos y animaciones" onPress={() => router.push("/perfil/preferencias")} />
          <OpcionHoja icono="key-outline" titulo="Cambiar contraseña" detalle="Protege tu cuenta" onPress={() => router.push("/perfil/clave")} />
          <OpcionHoja icono="help-circle-outline" titulo="Centro de ayuda" detalle="Preguntas frecuentes y contacto" onPress={() => router.push("/perfil/ayuda")} />
          <OpcionHoja icono="information-circle-outline" titulo="Acerca de Speedy" detalle="Versión, términos y privacidad" onPress={() => router.push("/perfil/acerca")} ultima />
        </Hoja>
      </Aparece>

      <Aparece indice={3} className="mt-[16px]">
        <CerrarSesion />
      </Aparece>
      <VersionApp />
    </Pantalla>
  );
}
