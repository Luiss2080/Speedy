import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useRef, useState } from "react";
import { Text, TextInput, View } from "react-native";

import { Aparece, Aviso, BotonDegradado, Cargando, Chips, EstadoVacio, Grilla, Hoja, HojaApp, Pantalla, TituloSeccion, useToast } from "../../componentes";
import { soporteReclamos, soporteResponder, type ReclamoSoporte } from "../../servicios/BaseDeDatos";
import { authHeaders, useAuthStore } from "../../stores/useAuthStore";
import { imagenes } from "../../tema/imagenes";
import { useColores } from "../../tema/useColores";
import { formatoMonto } from "../../tema/tokens";
import {
  accionesSoporte,
  conteoReclamos,
  LARGO_MAXIMO,
  PLANTILLAS_RESPUESTA,
  PASOS_RECLAMO,
  textoMotivo,
  validarRespuesta,
  type FiltroSoporte,
  type Motivo,
} from "../../utils/reclamos";

const fecha = (f?: string) => {
  const d = f ? new Date(f) : null;
  return d && Number.isFinite(d.getTime()) ? d.toLocaleString("es-BO", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
};

const textoEstado = (e: string) => PASOS_RECLAMO.find((p) => p.id === e)?.texto ?? e;

/** Bandeja de la cuenta de soporte: todos los reclamos, primero los nuevos, para revisarlos y responderlos. */
export default function BandejaSoporteVista() {
  const { user } = useAuthStore();
  const toast = useToast((t) => t.mostrar);
  const c = useColores();
  const [lista, setLista] = useState<ReclamoSoporte[]>([]);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");
  const [recargando, setRecargando] = useState(false);
  const [filtro, setFiltro] = useState<FiltroSoporte>("recibido");
  // true cuando la persona eligió un filtro a mano (ya no se cambia solo al recargar).
  const elegido = useRef(false);
  const [abierto, setAbierto] = useState<ReclamoSoporte | null>(null);
  const [respuesta, setRespuesta] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState<"en_revision" | "resuelto" | null>(null);

  const cargar = useCallback(async () => {
    const r = await soporteReclamos(authHeaders());
    if (r.ok) {
      const datos = Array.isArray(r.datos) ? r.datos : [];
      setLista(datos);
      // La primera vez se abre en el primer grupo que tenga algo por hacer.
      if (!elegido.current) {
        const c = conteoReclamos(datos);
        setFiltro(c.recibido ? "recibido" : c.en_revision ? "en_revision" : "todos");
      }
      setEstado("listo");
    } else setEstado((e) => (e === "listo" ? e : "error"));
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  const conteo = useMemo(() => conteoReclamos(lista), [lista]);
  const visibles = filtro === "todos" ? lista : lista.filter((r) => r.estado === filtro);
  const filtros: { id: FiltroSoporte; texto: string }[] = [
    { id: "recibido", texto: `Nuevos (${conteo.recibido})` },
    { id: "en_revision", texto: `En revisión (${conteo.en_revision})` },
    { id: "resuelto", texto: `Resueltos (${conteo.resuelto})` },
    { id: "todos", texto: `Todos (${conteo.todos})` },
  ];

  const abrir = (r: ReclamoSoporte) => {
    setAbierto(r);
    setRespuesta(r.respuesta ?? "");
    setError(null);
  };

  const enviar = async (paso: "en_revision" | "resuelto") => {
    if (!abierto) return;
    if (paso === "resuelto") {
      const e = validarRespuesta(respuesta);
      setError(e);
      if (e) return;
    }
    setEnviando(paso);
    const r = await soporteResponder(abierto.id, paso, paso === "resuelto" ? respuesta : "", authHeaders());
    setEnviando(null);
    if (!r.ok) {
      setError(r.message);
      return;
    }
    toast({ tipo: "exito", texto: paso === "resuelto" ? `Reclamo #${abierto.id} resuelto. Avisamos al cliente.` : `Reclamo #${abierto.id} en revisión.` });
    setAbierto(null);
    await cargar();
  };

  const acciones = accionesSoporte(abierto?.estado);

  return (
    <>
      <Pantalla
        etiqueta="Soporte"
        titulo="Reclamos"
        subtitulo={`${conteo.recibido ? `${conteo.recibido} sin revisar` : conteo.en_revision ? `${conteo.en_revision} en revisión` : "Todo al día"} · ${user?.nombre ?? ""}`}
        imagen={imagenes.cabeceraInicio}
        alto={130}
        recargando={recargando}
        onRecargar={async () => {
          setRecargando(true);
          await cargar();
          setRecargando(false);
        }}
      >
        {estado === "cargando" ? (
          <Cargando texto="Cargando los reclamos…" />
        ) : estado === "error" ? (
          <Aviso tipo="error" texto="No pudimos cargar los reclamos." accion="Reintentar" onAccion={() => { setEstado("cargando"); cargar(); }} />
        ) : (
          <>
            <View className="flex-row flex-wrap gap-[8px]">
              <Chips
                opciones={filtros}
                valor={filtro}
                onCambio={(f) => {
                  elegido.current = true;
                  setFiltro(f);
                }}
              />
            </View>
            <TituloSeccion titulo={filtro === "todos" ? "Todos los reclamos" : filtros.find((f) => f.id === filtro)!.texto.replace(/ \(\d+\)$/, "")} />
            {visibles.length === 0 ? (
              <EstadoVacio
                icono="checkmark-done-outline"
                imagen={imagenes.vacioReclamos}
                titulo={filtro === "recibido" ? "Sin reclamos nuevos" : "Nada por aquí"}
                mensaje={filtro === "recibido" ? "Cuando un cliente haga un reclamo aparecerá aquí." : "No hay reclamos en este estado."}
              />
            ) : (
              <Grilla>
                {visibles.map((r, i) => (
                  <Aparece key={r.id} indice={i} className="mb-[12px]">
                    <Hoja relleno={16} onPress={() => abrir(r)} etiqueta={`Reclamo ${r.id} de ${r.cliente_nombre}: ${textoMotivo(r.motivo)}, ${textoEstado(r.estado)}`}>
                      <View className="flex-row items-center gap-[10px]">
                        <View className="w-[42px] h-[42px] rounded-[14px] bg-carmesi-suave items-center justify-center">
                          <Ionicons name={r.estado === "resuelto" ? "checkmark-done" : "chatbubbles-outline"} size={20} color={r.estado === "resuelto" ? c.exito : c.carmesi} />
                        </View>
                        <View className="flex-1">
                          <Text className="text-16 font-extrabold text-tinta" numberOfLines={1}>
                            {textoMotivo(r.motivo)} · #{r.id}
                          </Text>
                          <Text className="text-13 text-gris" numberOfLines={1}>
                            {r.cliente_nombre} · {fecha(r.fecha_creado)}
                          </Text>
                        </View>
                        <EstadoReclamo estado={r.estado} />
                      </View>
                      <Text className="text-14 text-tinta mt-[10px]" numberOfLines={3}>
                        {r.detalle}
                      </Text>
                      {r.codigo_seguimiento ? (
                        <Text className="text-13 text-gris mt-[6px]" numberOfLines={1}>
                          Pedido #{r.codigo_seguimiento} · {r.restaurante_nombre || "Local"}
                          {r.total_final != null ? ` · ${formatoMonto(Number(r.total_final))}` : ""}
                        </Text>
                      ) : null}
                    </Hoja>
                  </Aparece>
                ))}
              </Grilla>
            )}
          </>
        )}
      </Pantalla>

      <HojaApp
        visible={!!abierto}
        titulo={abierto ? `Reclamo #${abierto.id}` : "Reclamo"}
        subtitulo={abierto ? `${textoMotivo(abierto.motivo)} · ${abierto.cliente_nombre}` : undefined}
        onCerrar={() => setAbierto(null)}
        pie={
          acciones.length ? (
            <View className="gap-[10px]">
              <BotonDegradado texto="Enviar respuesta y resolver" icono="send-outline" cargando={enviando === "resuelto"} onPress={() => enviar("resuelto")} />
              {acciones.includes("en_revision") ? (
                <BotonDegradado texto="Pasar a revisión" icono="search-outline" secundario cargando={enviando === "en_revision"} onPress={() => enviar("en_revision")} />
              ) : null}
            </View>
          ) : undefined
        }
      >
        {abierto ? (
          <>
            <Text className="text-13 text-gris">
              {abierto.cliente_email ? `${abierto.cliente_email} · ` : ""}
              {fecha(abierto.fecha_creado)}
            </Text>
            {abierto.codigo_seguimiento ? (
              <Text className="text-13 text-gris mt-[2px]">
                Pedido #{abierto.codigo_seguimiento} · {abierto.restaurante_nombre || "Local"}
                {abierto.total_final != null ? ` · ${formatoMonto(Number(abierto.total_final))}` : ""}
              </Text>
            ) : null}
            <View className="mt-[12px] p-[12px] rounded-campo bg-campo">
              <Text className="text-14 text-tinta">{abierto.detalle}</Text>
            </View>

            {acciones.length ? (
              <>
                <Text className="text-14 font-extrabold text-tinta mt-[16px] mb-[8px]">Respuesta para el cliente</Text>
                <Chips
                  opciones={[{ id: "plantilla", texto: "Usar respuesta sugerida" }]}
                  valor={"" as "plantilla"}
                  onCambio={() => {
                    setRespuesta(PLANTILLAS_RESPUESTA[abierto.motivo as Motivo] ?? PLANTILLAS_RESPUESTA.otro);
                    setError(null);
                  }}
                />
                <TextInput
                  value={respuesta}
                  onChangeText={(t) => {
                    setRespuesta(t);
                    if (error) setError(null);
                  }}
                  placeholder="Qué hiciste para resolverlo"
                  placeholderTextColor={c.grisClaro}
                  accessibilityLabel="Respuesta para el cliente"
                  multiline
                  maxLength={LARGO_MAXIMO}
                  className="mt-[10px] min-h-[110px] rounded-campo bg-campo p-[14px] text-15 text-tinta align-top"
                />
                <Text className="self-end text-12 text-gris-claro mt-[4px]">
                  {respuesta.trim().length}/{LARGO_MAXIMO}
                </Text>
              </>
            ) : abierto.respuesta ? (
              <View className="flex-row gap-[10px] mt-[16px] p-[12px] rounded-campo bg-carmesi-suave">
                <Ionicons name="chatbox-ellipses-outline" size={18} color={c.carmesiOscuro} />
                <View className="flex-1">
                  <Text className="text-13 font-extrabold text-carmesi-oscuro">Respuesta enviada</Text>
                  <Text className="text-14 text-tinta mt-[2px]">{abierto.respuesta}</Text>
                </View>
              </View>
            ) : null}
            {error ? (
              <View className="mt-[8px]">
                <Aviso tipo="error" texto={error} />
              </View>
            ) : null}
          </>
        ) : null}
      </HojaApp>
    </>
  );
}

function EstadoReclamo({ estado }: { estado: string }) {
  const clase = estado === "resuelto" ? "bg-exito/15" : estado === "en_revision" ? "bg-aviso/15" : "bg-carmesi-suave";
  const texto = estado === "resuelto" ? "text-exito" : estado === "en_revision" ? "text-aviso" : "text-carmesi-oscuro";
  return (
    <View className={`px-[10px] py-[4px] rounded-pildora ${clase}`}>
      <Text className={`text-12 font-extrabold ${texto}`}>{textoEstado(estado)}</Text>
    </View>
  );
}
