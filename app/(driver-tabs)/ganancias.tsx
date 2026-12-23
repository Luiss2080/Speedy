import { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Aparece, Aviso, Cargando, ContadorAnimado, EstadoVacio, GraficoBarras, Hoja, IconoMarca, Pantalla, TituloSeccion } from "../../src/componentes";
import { API_URL } from "../../src/servicios/BaseDeDatos";
import { authHeaders, useAuthStore } from "../../src/stores/useAuthStore";
import { imagenes } from "../../src/tema/imagenes";
import { colores, formatoMonto, radios } from "../../src/tema/tokens";
import { gananciasPorDia, resumenGanancias, type PedidoRepartidor, type Periodo } from "../../src/utils/ganancias";

const PERIODOS: { id: Periodo; texto: string }[] = [
  { id: "semana", texto: "Esta semana" },
  { id: "mes", texto: "Este mes" },
  { id: "todo", texto: "Todo" },
];

export default function DriverGanancias() {
  const { repartidorInfo } = useAuthStore();
  const [pedidos, setPedidos] = useState<PedidoRepartidor[]>([]);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");
  const [periodo, setPeriodo] = useState<Periodo>("semana");
  const [recargando, setRecargando] = useState(false);

  const cargar = useCallback(async () => {
    if (!repartidorInfo?.id) {
      setPedidos([]);
      setEstado("listo");
      return;
    }
    try {
      const res = await fetch(`${API_URL}/pedidos?estado=entregado`, { headers: authHeaders() });
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      setPedidos(Array.isArray(data) ? data : []);
      setEstado("listo");
    } catch {
      setEstado("error");
    }
  }, [repartidorInfo?.id]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const r = useMemo(() => resumenGanancias(pedidos, periodo), [pedidos, periodo]);
  const semana = useMemo(() => gananciasPorDia(pedidos), [pedidos]);
  const etiqueta = PERIODOS.find((p) => p.id === periodo)?.texto ?? "";

  return (
    <Pantalla
      etiqueta={etiqueta}
      titulo={formatoMonto(r.total)}
      subtitulo="Ganado en envíos entregados"
      imagen={imagenes.cabeceraRepartidor}
      alto={150}
      solape={36}
      recargando={recargando}
      onRecargar={async () => {
        setRecargando(true);
        await cargar();
        setRecargando(false);
      }}
    >
      <Aparece style={estilos.chips}>
        {PERIODOS.map((p) => {
          const activo = p.id === periodo;
          return (
            <Pressable
              key={p.id}
              onPress={() => setPeriodo(p.id)}
              style={[estilos.chip, activo && estilos.chipActivo]}
              accessibilityRole="button"
              accessibilityState={{ selected: activo }}
            >
              <Text style={[estilos.chipTexto, activo && { color: colores.blanco }]}>{p.texto}</Text>
            </Pressable>
          );
        })}
      </Aparece>

      <Aparece indice={1} style={estilos.datos}>
        <Hoja relleno={14} style={{ flex: 1 }}>
          <IconoMarca icono="checkmark-done" tam={40} />
          <ContadorAnimado valor={r.entregas.length} style={estilos.valor} />
          <Text style={estilos.texto}>Entregas</Text>
        </Hoja>
        <Hoja relleno={14} style={{ flex: 1 }}>
          <IconoMarca icono="trending-up" tam={40} oscuro />
          <ContadorAnimado valor={r.promedio} formato={(n) => formatoMonto(n)} style={estilos.valor} />
          <Text style={estilos.texto}>Promedio por entrega</Text>
        </Hoja>
      </Aparece>

      <TituloSeccion titulo="Últimos 7 días" />
      <Aparece indice={2}>
        <Hoja>
          <GraficoBarras datos={semana} alto={130} formato={(n) => n.toFixed(0)} />
        </Hoja>
      </Aparece>

      <TituloSeccion titulo="Historial" />
      {estado === "cargando" ? (
        <Cargando />
      ) : estado === "error" ? (
        <Aviso tipo="error" texto="No pudimos cargar tus entregas." accion="Reintentar" onAccion={() => { setEstado("cargando"); cargar(); }} />
      ) : r.entregas.length === 0 ? (
        <EstadoVacio
          icono="wallet-outline"
          imagen={imagenes.vacioGanancias}
          titulo="Todavía no hay entregas"
          mensaje={periodo === "todo" ? "Cuando entregues tu primer pedido, lo verás aquí." : "No entregaste pedidos en este período."}
        />
      ) : (
        r.entregas.map((p, i) => {
          const f = new Date(p.fecha_entrega_real || p.fecha_creacion || "");
          return (
            <Aparece key={p.id} indice={i} style={{ marginBottom: 10 }}>
              <Hoja relleno={14}>
                <View style={estilos.fila}>
                  <View style={{ flex: 1 }}>
                    <Text style={estilos.pedido}>Pedido #{p.id}</Text>
                    <Text style={estilos.detalle} numberOfLines={1}>
                      {[p.restaurante_nombre, Number.isFinite(f.getTime()) ? f.toLocaleDateString("es-BO", { day: "numeric", month: "short" }) : null]
                        .filter(Boolean)
                        .join(" · ")}
                    </Text>
                  </View>
                  <Text style={estilos.monto}>+{formatoMonto(Number(p.costo_envio) || 0)}</Text>
                </View>
              </Hoja>
            </Aparece>
          );
        })
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  chips: { flexDirection: "row", gap: 8 },
  chip: { paddingHorizontal: 16, height: 38, borderRadius: radios.pildora, backgroundColor: colores.blanco, justifyContent: "center", borderWidth: 1, borderColor: colores.linea },
  chipActivo: { backgroundColor: colores.carmesi, borderColor: colores.carmesi },
  chipTexto: { fontSize: 14, fontWeight: "700", color: colores.tinta },
  datos: { flexDirection: "row", gap: 12, marginTop: 16 },
  valor: { marginTop: 10, fontSize: 20, fontWeight: "800", color: colores.tinta },
  texto: { fontSize: 13, color: colores.gris },
  fila: { flexDirection: "row", alignItems: "center", gap: 10 },
  pedido: { fontSize: 15.5, fontWeight: "800", color: colores.tinta },
  detalle: { fontSize: 13, color: colores.gris, marginTop: 2 },
  monto: { fontSize: 16, fontWeight: "800", color: colores.exito },
});
