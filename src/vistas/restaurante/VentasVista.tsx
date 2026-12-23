import { Stack, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Aparece, Aviso, ContadorAnimado, Esqueleto, GraficoBarras, GraficoDona, Hoja, Pantalla, TituloSeccion } from "../../componentes";
import { API_URL } from "../../servicios/BaseDeDatos";
import { authHeaders } from "../../stores/useAuthStore";
import { imagenes } from "../../tema/imagenes";
import { colores, formatoMonto } from "../../tema/tokens";
import { ultimos7Dias } from "../../utils/listas";

type Datos = { dias: { dia: string; pedidos: number; monto: number }[]; platos: { nombre: string; cantidad: number; monto: number }[] };

/** Ventas del local: total de la semana, barras por día y dona de los platos más pedidos. */
export default function VentasVista() {
  const router = useRouter();
  const [datos, setDatos] = useState<Datos | null>(null);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");
  const [recargando, setRecargando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/restaurante/estadisticas`, { headers: authHeaders() });
      if (!res.ok) throw new Error(String(res.status));
      const d = await res.json();
      setDatos({ dias: Array.isArray(d.dias) ? d.dias : [], platos: Array.isArray(d.platos) ? d.platos : [] });
      setEstado("listo");
    } catch {
      setEstado("error");
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const barras = useMemo(() => ultimos7Dias(datos?.dias ?? []), [datos]);
  const total = barras.reduce((s, b) => s + b.valor, 0);
  const pedidos = (datos?.dias ?? []).reduce((s, d) => s + d.pedidos, 0);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Pantalla
        etiqueta="Tu local"
        titulo="Ventas"
        subtitulo="Últimos 7 días"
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
        {estado === "cargando" ? (
          <View style={{ gap: 12 }} accessibilityRole="progressbar" accessibilityLabel="Cargando las ventas…">
            <Esqueleto alto={110} radio={24} />
            <Esqueleto alto={200} radio={24} />
          </View>
        ) : estado === "error" ? (
          <Aviso tipo="error" texto="No pudimos cargar las ventas." accion="Reintentar" onAccion={() => { setEstado("cargando"); cargar(); }} />
        ) : (
          <>
            <Aparece>
              <Hoja esquina>
                <Text style={estilos.etiqueta}>Vendido en 7 días</Text>
                <ContadorAnimado valor={total} formato={(n) => formatoMonto(n)} style={estilos.monto} />
                <Text style={estilos.detalle}>
                  {pedidos} {pedidos === 1 ? "pedido" : "pedidos"} · promedio {formatoMonto(pedidos ? total / pedidos : 0)}
                </Text>
              </Hoja>
            </Aparece>
            <TituloSeccion titulo="Por día" />
            <Aparece indice={1}>
              <Hoja>
                <GraficoBarras datos={barras} formato={(n) => n.toFixed(0)} />
                {!total ? <Text style={[estilos.detalle, { marginTop: 12 }]}>Sin ventas en estos días. Los pedidos nuevos aparecen aquí al instante.</Text> : null}
              </Hoja>
            </Aparece>
            <TituloSeccion titulo="Platos más pedidos" />
            <Aparece indice={2}>
              <Hoja>
                {datos?.platos.length ? (
                  <GraficoDona
                    datos={datos.platos.map((p) => ({ etiqueta: p.nombre, valor: p.cantidad }))}
                    centro={String(datos.platos.reduce((s, p) => s + p.cantidad, 0))}
                    subCentro="unidades"
                    formato={(n) => `${n} u.`}
                  />
                ) : (
                  <Text style={estilos.detalle}>Aún no hay platos vendidos.</Text>
                )}
              </Hoja>
            </Aparece>
          </>
        )}
      </Pantalla>
    </>
  );
}

const estilos = StyleSheet.create({
  etiqueta: { fontSize: 14, color: colores.gris },
  monto: { fontSize: 32, fontWeight: "800", color: colores.tinta, marginTop: 2 },
  detalle: { fontSize: 13.5, color: colores.gris, marginTop: 4 },
});
