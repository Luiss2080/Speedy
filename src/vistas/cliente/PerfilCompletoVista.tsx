import { useRouter, type Href } from "expo-router";

import { Aparece, Hoja, OpcionHoja, Pantalla, TituloSeccion } from "../../componentes";
import { useCarrito } from "../../context/ContextoCarrito";
import { useFavoritos } from "../../context/ContextoFavoritos";
import { useAuthStore } from "../../stores/useAuthStore";
import { imagenes } from "../../tema/imagenes";
import { CerrarSesion, DatosCuenta, VersionApp } from "../comun/MenuCuenta";

export default function PerfilCompletoVista() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { favoritos } = useFavoritos();
  const { cantidadItems } = useCarrito();
  const ir = (ruta: Href) => () => router.push(ruta);

  return (
    <Pantalla
      etiqueta="Mi cuenta"
      titulo={user?.nombre || "Mi perfil"}
      subtitulo={user?.email || "Cliente de Speedy"}
      avatar={{ inicial: user?.nombre, uri: user?.avatar }}
      acciones={[{ icono: "create-outline", etiqueta: "Editar perfil", onPress: ir("/perfil/editar") }]}
      imagen={imagenes.cabeceraInicio}
      alto={150}
      solape={36}
    >
      <Aparece>
        <DatosCuenta />
      </Aparece>

      <TituloSeccion titulo="Mis cosas" />
      <Aparece indice={1}>
        <Hoja relleno={12}>
          <OpcionHoja icono="receipt-outline" titulo="Mis pedidos" detalle="Sigue y repite tus pedidos" onPress={ir("/(client-tabs)/pedidos")} />
          <OpcionHoja icono="heart-outline" titulo="Favoritos" detalle={favoritos.length ? `${favoritos.length} ${favoritos.length === 1 ? "guardado" : "guardados"}` : "Aún no guardaste platos"} onPress={ir("/favoritos")} />
          <OpcionHoja icono="pricetags-outline" titulo="Promociones" detalle="Cupones vigentes para tu carrito" onPress={ir("/promociones")} />
          <OpcionHoja icono="stats-chart-outline" titulo="Mis estadísticas" detalle="Cuánto gastas y dónde pides más" onPress={ir("/perfil/estadisticas")} />
          <OpcionHoja icono="bag-handle-outline" titulo="Carrito" detalle={cantidadItems ? `${cantidadItems} en el carrito` : "Vacío"} onPress={ir("/carrito")} ultima />
        </Hoja>
      </Aparece>

      <TituloSeccion titulo="Cuenta y pagos" />
      <Aparece indice={2}>
        <Hoja relleno={12}>
          <OpcionHoja icono="location-outline" titulo="Mis direcciones" detalle="Casa, trabajo y otras" onPress={ir("/perfil/direcciones")} />
          <OpcionHoja icono="card-outline" titulo="Métodos de pago" detalle="Tarjetas guardadas" onPress={ir("/perfil/pagos")} />
          <OpcionHoja icono="key-outline" titulo="Cambiar contraseña" detalle="Protege tu cuenta" onPress={ir("/perfil/clave")} />
          <OpcionHoja icono="notifications-outline" titulo="Notificaciones" detalle="Pedidos y promos" onPress={ir("/notificaciones")} />
          <OpcionHoja icono="options-outline" titulo="Preferencias" detalle="Tema, tamaño del texto, avisos y animaciones" onPress={ir("/perfil/preferencias")} ultima />
        </Hoja>
      </Aparece>

      <TituloSeccion titulo="Soporte" />
      <Aparece indice={3}>
        <Hoja relleno={12}>
          <OpcionHoja icono="help-circle-outline" titulo="Centro de ayuda" detalle="Preguntas frecuentes y contacto" onPress={ir("/perfil/ayuda")} />
          <OpcionHoja icono="chatbubbles-outline" titulo="Mis reclamos" detalle="Sigue tus reclamos o haz uno nuevo" onPress={ir("/perfil/reclamos")} />
          <OpcionHoja icono="information-circle-outline" titulo="Acerca de Speedy" detalle="Versión, términos y privacidad" onPress={ir("/perfil/acerca")} ultima />
        </Hoja>
      </Aparece>

      <Aparece indice={4} className="mt-[16px]">
        <CerrarSesion />
      </Aparece>
      <VersionApp />
    </Pantalla>
  );
}
