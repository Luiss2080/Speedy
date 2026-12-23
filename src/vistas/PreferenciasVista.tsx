import { Stack, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";

import { Aparece, Aviso, Hoja, Interruptor, OpcionHoja, Pantalla, TituloSeccion, useToast } from "../componentes";
import { usePreferencias, type ClavePreferencia } from "../stores/usePreferencias";
import { colores } from "../tema/tokens";

type Fila = { clave: ClavePreferencia; icono: React.ComponentProps<typeof OpcionHoja>["icono"]; titulo: string; detalle: string };

const AVISOS: Fila[] = [
  { clave: "notif_pedidos", icono: "bicycle-outline", titulo: "Estado de mis pedidos", detalle: "Confirmado, en la cocina, en camino y entregado" },
  { clave: "notif_promos", icono: "pricetag-outline", titulo: "Promociones", detalle: "Cupones y ofertas de los locales" },
];

const EXPERIENCIA: Fila[] = [
  { clave: "vibracion", icono: "phone-portrait-outline", titulo: "Vibración", detalle: "Una vibración suave al tocar las pestañas" },
  { clave: "reducir_animaciones", icono: "flash-off-outline", titulo: "Reducir animaciones", detalle: "Sin entradas, resortes ni brillos de carga" },
];

/** Preferencias de la cuenta: se guardan en el servidor (tabla preferencias_usuario). */
export default function PreferenciasVista() {
  const router = useRouter();
  const toast = useToast((s) => s.mostrar);
  const prefs = usePreferencias();
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");

  useEffect(() => {
    prefs.cargar().then((ok) => setEstado(ok ? "listo" : "error"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cambiar = async (f: Fila, valor: boolean) => {
    const ok = await prefs.cambiar(f.clave, valor);
    toast(ok ? { tipo: "exito", texto: `${f.titulo}: ${valor ? "activado" : "desactivado"}.` } : { tipo: "error", texto: "No pudimos guardar el cambio. Revisa tu conexión." });
  };

  const fila = (f: Fila, ultima: boolean) => (
    <OpcionHoja
      key={f.clave}
      icono={f.icono}
      titulo={f.titulo}
      detalle={f.clave === "vibracion" && Platform.OS === "web" ? "Solo se nota en el teléfono" : f.detalle}
      ultima={ultima}
      derecha={<Interruptor value={prefs[f.clave]} onValueChange={(v) => cambiar(f, v)} accessibilityLabel={f.titulo} />}
    />
  );

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Pantalla etiqueta="Tu cuenta" titulo="Preferencias" subtitulo="Avisos y experiencia" onAtras={() => router.back()} alto={120}>
        {estado === "error" ? (
          <Aparece style={{ marginBottom: 8 }}>
            <Aviso tipo="aviso" texto="No pudimos traer tus preferencias guardadas; ves las de este dispositivo." accion="Reintentar" onAccion={() => prefs.cargar().then((ok) => setEstado(ok ? "listo" : "error"))} />
          </Aparece>
        ) : null}

        <TituloSeccion titulo="Notificaciones" />
        <Aparece>
          <Hoja relleno={12}>{AVISOS.map((f, i) => fila(f, i === AVISOS.length - 1))}</Hoja>
        </Aparece>

        <TituloSeccion titulo="Experiencia" />
        <Aparece indice={1}>
          <Hoja relleno={12}>{EXPERIENCIA.map((f, i) => fila(f, i === EXPERIENCIA.length - 1))}</Hoja>
        </Aparece>

        <TituloSeccion titulo="Bienvenida" />
        <Aparece indice={2}>
          <Hoja relleno={12}>
            <OpcionHoja
              icono="sparkles-outline"
              titulo="Ver el recorrido de bienvenida"
              detalle="Las tres pantallas del primer ingreso"
              ultima
              onPress={() => router.push("/onboarding?repaso=1" as any)}
            />
          </Hoja>
        </Aparece>
        <View style={{ marginTop: 16 }}>
          <Text style={estilos.nota}>Los cambios se guardan en tu cuenta y se aplican en todos tus dispositivos.</Text>
        </View>
      </Pantalla>
    </>
  );
}

const estilos = StyleSheet.create({ nota: { fontSize: 12.5, color: colores.grisClaro, textAlign: "center" } });
