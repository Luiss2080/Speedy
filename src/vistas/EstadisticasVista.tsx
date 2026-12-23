import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Aparece, Aviso, Chips, ContadorAnimado, EstadoVacio, Esqueleto, GraficoBarras, GraficoDona, Hoja, Pantalla, TituloSeccion } from "../componentes";
import { API_URL } from "../servicios/BaseDeDatos";
import { authHeaders, useAuthStore } from "../stores/useAuthStore";
import { imagenes } from "../tema/imagenes";
import { colores, formatoMonto } from "../tema/tokens";
import { gastoPorMes, gastoPorRestaurante, resumenPedidos, type PedidoResumen } from "../utils/listas";

type Periodo = "3" | "6" | "12";
const PERIODOS: { id: Periodo; texto: string }[] = [
  { id: "3", texto: "3 meses" },
  { id: "6", texto: "6 meses" },
  { id: "12", texto: "1 año" },
];

/** Estadísticas del cliente: cuánto gastó, en qué meses y en qué locales. */
export default function EstadisticasVista() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [pedidos, setPedidos] = useState<PedidoResumen[]>([]);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");
  const [periodo, setPeriodo] = useState<Periodo>("6");
  const [recargando, setRecargando] = useState(false);

  const cargar = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_URL}/pedidos`, { headers: authHeaders() });
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      setPedidos(Array.isArray(data) ? data : []);
      setEstado("listo");
    } catch {
      setEstado("error");
    }
  }, [user]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const meses = Number(periodo);
  const enPeriodo = useMemo(() => {
    const desde = new Date();
    desde.setDate(1);
    desde.setHours(0, 0, 0, 0);
    desde.setMonth(desde.getMonth() - (meses - 1));
    return pedidos.filter((p) => new Date(p.fecha_creacion).getTime() >= desde.getTime());
  }, [pedidos, meses]);
  const resumen = useMemo(() => resumenPedidos(enPeriodo), [enPeriodo]);
  const barras = useMemo(() => {
    const m = gastoPorMes(pedidos, meses);
    // En un año las etiquetas se acortan a la inicial para que entren.
    return meses > 6 ? m.map((x) => ({ ...x, etiqueta: x.etiqueta.slice(0, 1) })) : m;
  }, [pedidos, meses]);
  const porLocal = useMemo(() => gastoPorRestaurante(enPeriodo), [enPeriodo]);
  const mejorMes = barras.reduce((m, b) => (b.valor > m.valor ? b : m), { etiqueta: "", valor: 0 });

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Pantalla
        etiqueta="Tus números"
        titulo="Estadísticas"
        subtitulo="Lo que pediste con Speedy"
        onAtras={() => router.back()}
        imagen={imagenes.cabeceraInicio}
        alto={120}
        recargando={recargando}
        onRecargar={async () => {
          setRecargando(true);
          await cargar();
          setRecargando(false);
        }}
      >
        <Aparece>
          <Chips opciones={PERIODOS} valor={periodo} onCambio={setPeriodo} desplazable />
        </Aparece>

        {estado === "cargando" ? (
          <View className="gap-[12px] mt-[16px]" accessibilityRole="progressbar" accessibilityLabel="Cargando tus estadísticas…">
            <Esqueleto alto={120} radio={24} />
            <Esqueleto alto={220} radio={24} />
            <Esqueleto alto={180} radio={24} />
          </View>
        ) : estado === "error" ? (
          <View className="mt-[16px]">
            <Aviso tipo="error" texto="No pudimos cargar tus pedidos." accion="Reintentar" onAccion={() => { setEstado("cargando"); cargar(); }} />
          </View>
        ) : !pedidos.length ? (
          <EstadoVacio
            icono="stats-chart-outline"
            imagen={imagenes.vacioPedidos}
            titulo="Aún no hay números"
            mensaje="Cuando hagas tus primeros pedidos, aquí verás cuánto gastas y dónde."
            accion="Buscar comida"
            onAccion={() => router.push("/(client-tabs)/inicio" as any)}
          />
        ) : (
          <>
            <Aparece indice={1} className="mt-[16px]">
              <Hoja esquina>
                <Text className="text-[14px] text-gris">Gastaste en {PERIODOS.find((p) => p.id === periodo)?.texto.replace("1 año", "el último año")}</Text>
                <ContadorAnimado valor={resumen.gastado} formato={(n) => formatoMonto(n)} style={estilos.monto} />
                <View className="flex-row gap-[10px] mt-[14px]">
                  <Dato icono="receipt-outline" valor={resumen.pedidos} texto={resumen.pedidos === 1 ? "pedido" : "pedidos"} />
                  <Dato icono="checkmark-done-outline" valor={resumen.entregados} texto="entregados" />
                  <Dato icono="pricetag-outline" valor={resumen.promedio} texto="promedio" monto />
                </View>
              </Hoja>
            </Aparece>

            <TituloSeccion titulo="Gasto por mes" />
            <Aparece indice={2}>
              <Hoja>
                <GraficoBarras datos={barras} formato={(n) => (n >= 100 ? String(Math.round(n)) : n.toFixed(0))} />
                {mejorMes.valor ? (
                  <Text className="mt-[14px] text-[13.5px] text-gris leading-[19px]">
                    El mes en que más gastaste fue <Text className="font-extrabold text-tinta">{mejorMes.etiqueta}</Text>, con {formatoMonto(mejorMes.valor)}.
                  </Text>
                ) : null}
              </Hoja>
            </Aparece>

            <TituloSeccion titulo="Dónde pides más" />
            <Aparece indice={3}>
              <Hoja>
                {porLocal.length ? (
                  <GraficoDona
                    datos={porLocal}
                    centro={String(porLocal.length)}
                    subCentro={porLocal.length === 1 ? "local" : "locales"}
                    formato={(n) => formatoMonto(n)}
                  />
                ) : (
                  <Text className="mt-[14px] text-[13.5px] text-gris leading-[19px]">No hay pedidos en este periodo.</Text>
                )}
              </Hoja>
            </Aparece>
          </>
        )}
      </Pantalla>
    </>
  );
}

function Dato({ icono, valor, texto, monto }: { icono: keyof typeof Ionicons.glyphMap; valor: number; texto: string; monto?: boolean }) {
  return (
    <View className="flex-1 bg-fondo rounded-campo p-[10px] gap-[2px]">
      <Ionicons name={icono} size={18} color={colores.carmesi} />
      <ContadorAnimado valor={valor} formato={(n) => (monto ? formatoMonto(n) : String(Math.round(n)))} style={estilos.datoValor} />
      <Text className="text-[12px] text-gris">{texto}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  monto: { fontSize: 32, fontWeight: "800", color: colores.tinta, marginTop: 2 },
  datoValor: { fontSize: 16, fontWeight: "800", color: colores.tinta },
});
