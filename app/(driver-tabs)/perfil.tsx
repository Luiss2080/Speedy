import { useRouter } from "expo-router";
import { useState } from "react";
import { Switch } from "react-native";

import { Aparece, Hoja, OpcionHoja, Pantalla, TituloSeccion } from "../../src/componentes";
import { useAuthStore } from "../../src/stores/useAuthStore";
import { imagenes } from "../../src/tema/imagenes";
import { colores } from "../../src/tema/tokens";
import { CerrarSesion, DatosCuenta, VersionApp } from "../../src/vistas/comun/MenuCuenta";

export default function DriverPerfil() {
  const router = useRouter();
  const { user, repartidorInfo } = useAuthStore();
  const [avisos, setAvisos] = useState(true);
  const info: any = repartidorInfo || {};
  const vehiculo = [info.tipo_vehiculo, info.modelo_vehiculo].filter(Boolean).join(" · ");

  return (
    <Pantalla
      etiqueta="Socio repartidor"
      titulo={user?.nombre || "Mi perfil"}
      subtitulo={user?.email || ""}
      avatar={{ inicial: user?.nombre, uri: user?.avatar || info.foto_perfil }}
      acciones={[{ icono: "create-outline", etiqueta: "Editar perfil", onPress: () => router.push("/perfil/editar" as any) }]}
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
          <OpcionHoja
            icono="notifications-outline"
            titulo="Avisos de pedidos nuevos"
            detalle={avisos ? "Activados" : "Desactivados"}
            derecha={
              <Switch
                value={avisos}
                onValueChange={setAvisos}
                trackColor={{ false: colores.linea, true: colores.carmesi }}
                thumbColor={colores.blanco}
                accessibilityLabel="Avisos de pedidos nuevos"
              />
            }
          />
          <OpcionHoja icono="key-outline" titulo="Cambiar contraseña" detalle="Protege tu cuenta" onPress={() => router.push("/perfil/clave" as any)} />
          <OpcionHoja icono="help-circle-outline" titulo="Centro de ayuda" detalle="Preguntas frecuentes y contacto" onPress={() => router.push("/perfil/ayuda" as any)} ultima />
        </Hoja>
      </Aparece>

      <Aparece indice={3} style={{ marginTop: 16 }}>
        <CerrarSesion />
      </Aparece>
      <VersionApp />
    </Pantalla>
  );
}
