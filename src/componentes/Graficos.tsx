import { useEffect, useRef, useState } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Defs, G, LinearGradient, Rect, Stop } from "react-native-svg";

import { colores } from "../tema/tokens";
import { useReducirMovimiento } from "./useReducirMovimiento";

/** Avance de 0 a 1 al aparecer (los gráficos crecen); con «reducir movimiento» queda en 1. */
function useCrecer(clave: string, duracion = 900) {
  const reducir = useReducirMovimiento();
  const anim = useRef(new Animated.Value(0)).current;
  const [p, setP] = useState(reducir ? 1 : 0);
  useEffect(() => {
    if (reducir) {
      setP(1);
      return;
    }
    anim.setValue(0);
    setP(0);
    const id = anim.addListener(({ value }) => setP(value));
    const a = Animated.timing(anim, { toValue: 1, duration: duracion, delay: 120, easing: Easing.out(Easing.cubic), useNativeDriver: false });
    a.start(() => setP(1));
    return () => {
      a.stop();
      anim.removeListener(id);
    };
  }, [anim, clave, duracion, reducir]);
  return p;
}

export type Barra = { etiqueta: string; valor: number; detalle?: string };

/** Barras verticales con el degradado de marca; la más alta va resaltada. */
export function GraficoBarras({ datos, alto = 150, formato = (n: number) => String(n) }: { datos: Barra[]; alto?: number; formato?: (n: number) => string }) {
  const p = useCrecer(datos.map((d) => d.valor).join(","));
  const [ancho, setAncho] = useState(0);
  const max = Math.max(1, ...datos.map((d) => d.valor));
  const hueco = 10;
  const anchoBarra = datos.length ? Math.max(8, (ancho - hueco * (datos.length - 1)) / datos.length) : 0;
  const mayor = datos.reduce((m, d, i) => (d.valor > datos[m].valor ? i : m), 0);
  const resumen = datos.map((d) => `${d.etiqueta}: ${formato(d.valor)}`).join(", ");

  return (
    <View accessible accessibilityLabel={`Gráfico de barras. ${resumen}`} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
      <View style={{ flexDirection: "row", height: 18 }}>
        {datos.map((d, i) => (
          <Text key={d.etiqueta} style={[estilos.valor, { width: anchoBarra, marginLeft: i ? hueco : 0, opacity: p }]} numberOfLines={1}>
            {d.valor ? formato(d.valor) : ""}
          </Text>
        ))}
      </View>
      {ancho ? (
        <Svg width={ancho} height={alto}>
          <Defs>
            <LinearGradient id="barraMarca" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colores.naranja} />
              <Stop offset="1" stopColor={colores.carmesi} />
            </LinearGradient>
          </Defs>
          {datos.map((d, i) => {
            const h = Math.max(d.valor ? 6 : 3, (d.valor / max) * (alto - 4) * p);
            return (
              <Rect
                key={d.etiqueta}
                x={i * (anchoBarra + hueco)}
                y={alto - h}
                width={anchoBarra}
                height={h}
                rx={Math.min(10, anchoBarra / 2)}
                fill={d.valor ? (i === mayor ? "url(#barraMarca)" : colores.carmesiSuave) : colores.linea}
              />
            );
          })}
        </Svg>
      ) : (
        <View style={{ height: alto }} />
      )}
      <View style={{ flexDirection: "row", marginTop: 8 }}>
        {datos.map((d, i) => (
          <Text key={d.etiqueta} style={[estilos.eje, { width: anchoBarra, marginLeft: i ? hueco : 0 }]} numberOfLines={1}>
            {d.etiqueta}
          </Text>
        ))}
      </View>
    </View>
  );
}

export type Porcion = { etiqueta: string; valor: number };
export const PALETA_DONA = [colores.carmesi, colores.naranja, colores.tinta, "#F59E0B", colores.grisClaro, colores.carmesiOscuro];

/** Dona con leyenda; los arcos se dibujan al aparecer. */
export function GraficoDona({
  datos,
  tam = 150,
  centro,
  subCentro,
  formato = (n: number) => String(n),
}: {
  datos: Porcion[];
  tam?: number;
  centro?: string;
  subCentro?: string;
  formato?: (n: number) => string;
}) {
  const p = useCrecer(datos.map((d) => d.valor).join(","), 1100);
  const grosor = 18;
  const r = (tam - grosor) / 2;
  const circ = 2 * Math.PI * r;
  const total = datos.reduce((s, d) => s + d.valor, 0) || 1;
  let acumulado = 0;

  return (
    <View style={estilos.donaFila}>
      <View accessible accessibilityLabel={`Gráfico de dona. ${datos.map((d) => `${d.etiqueta}: ${formato(d.valor)}`).join(", ")}`}>
        <Svg width={tam} height={tam}>
          <Circle cx={tam / 2} cy={tam / 2} r={r} stroke={colores.linea} strokeWidth={grosor} fill="none" />
          {/* Empieza arriba (las 12 en punto). `transform` en texto evita el aviso de transform-origin en web. */}
          <G transform={`rotate(-90 ${tam / 2} ${tam / 2})`}>
            {datos.map((d, i) => {
              const largo = (d.valor / total) * circ * p;
              const inicio = acumulado * p;
              acumulado += (d.valor / total) * circ;
              return (
                <Circle
                  key={d.etiqueta}
                  cx={tam / 2}
                  cy={tam / 2}
                  r={r}
                  stroke={PALETA_DONA[i % PALETA_DONA.length]}
                  strokeWidth={grosor}
                  fill="none"
                  strokeDasharray={`${Math.max(0, largo - (datos.length > 1 ? 2 : 0))} ${circ}`}
                  strokeDashoffset={-inicio}
                  strokeLinecap="butt"
                />
              );
            })}
          </G>
        </Svg>
        {centro ? (
          <View style={[StyleSheet.absoluteFill, estilos.centro]} pointerEvents="none">
            <Text style={estilos.centroTexto} numberOfLines={1}>
              {centro}
            </Text>
            {subCentro ? <Text style={estilos.centroSub}>{subCentro}</Text> : null}
          </View>
        ) : null}
      </View>
      <View style={{ flex: 1, gap: 10 }}>
        {datos.map((d, i) => (
          <View key={d.etiqueta} style={estilos.leyenda}>
            <View style={[estilos.punto, { backgroundColor: PALETA_DONA[i % PALETA_DONA.length] }]} />
            <Text style={estilos.leyendaTexto} numberOfLines={1}>
              {d.etiqueta}
            </Text>
            <Text style={estilos.leyendaValor}>{Math.round((d.valor / total) * 100)}%</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  valor: { fontSize: 10.5, fontWeight: "700", color: colores.gris, textAlign: "center" },
  eje: { fontSize: 12, color: colores.gris, textAlign: "center", fontWeight: "600" },
  donaFila: { flexDirection: "row", alignItems: "center", gap: 18 },
  centro: { alignItems: "center", justifyContent: "center", paddingHorizontal: 24 },
  centroTexto: { fontSize: 17, fontWeight: "800", color: colores.tinta },
  centroSub: { fontSize: 11.5, color: colores.gris },
  leyenda: { flexDirection: "row", alignItems: "center", gap: 8 },
  punto: { width: 10, height: 10, borderRadius: 5 },
  leyendaTexto: { flex: 1, fontSize: 13.5, color: colores.tinta, fontWeight: "600" },
  leyendaValor: { fontSize: 13.5, color: colores.gris, fontWeight: "700" },
});
