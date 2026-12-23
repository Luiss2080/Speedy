import { Ionicons } from "@expo/vector-icons";
import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { Aparece, Aviso, BotonDegradado, DialogoApp, EstadoVacio, Hoja, HojaApp, MarcadorImagen, OpcionHoja, Pantalla, TituloSeccion } from "../componentes";
import { useCarritoControlador } from "../controladores/useCarritoControlador";
import { API_URL } from "../servicios/BaseDeDatos";
import { authHeaders, useAuthStore } from "../stores/useAuthStore";
import { imagenes } from "../tema/imagenes";
import { colores, formatoMonto, radios } from "../tema/tokens";
import { textoTarjeta } from "../utils/tarjetas";

export default function CarritoVista() {
  const c = useCarritoControlador();
  const { router } = c;
  const { user } = useAuthStore();
  const [tarjetas, setTarjetas] = useState<any[]>([]);
  const [verTarjetas, setVerTarjetas] = useState(false);
  const [preguntarVaciar, setPreguntarVaciar] = useState(false);
  const [preguntarPedir, setPreguntarPedir] = useState(false);
  const [codigo, setCodigo] = useState("");
  const [errorCupon, setErrorCupon] = useState<string | null>(null);

  // Las tarjetas se cargan siempre (y otra vez al abrir la hoja), no solo si ya se eligió «Tarjeta»:
  // antes, con Efectivo elegido, la hoja de pago no mostraba ninguna tarjeta para cambiar.
  useEffect(() => {
    if (!user) return;
    fetch(`${API_URL}/pagos/${user.id}`, { headers: authHeaders() })
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => {
        const lista = Array.isArray(d) ? d : [];
        setTarjetas(lista);
        if (lista.length && !c.tarjeta && c.metodoPago === "Tarjeta") c.setTarjeta(lista.find((t: any) => t.es_principal) || lista[0]);
      })
      .catch(() => setTarjetas([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, c.metodoPago, verTarjetas]);

  const aplicar = async () => {
    setErrorCupon(null);
    if (!codigo.trim()) return;
    const ok = await c.aplicarCupon(codigo.trim().toUpperCase());
    if (!ok) setErrorCupon("Ese cupón no existe o ya venció.");
    else setCodigo("");
  };

  const pedir = async () => {
    setPreguntarPedir(false);
    const id = await c.confirmar();
    if (id) router.replace(`/seguimiento/${id}` as any);
  };

  const vacio = c.items.length === 0;

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Pantalla
        etiqueta={vacio ? "Tu pedido" : c.items[0]?.restaurante}
        titulo="Mi carrito"
        subtitulo={vacio ? "Todavía no agregaste platos" : `${c.cantidadItems} ${c.cantidadItems === 1 ? "plato" : "platos"} · ${formatoMonto(c.totalPagar)}`}
        onAtras={() => router.back()}
        acciones={vacio ? [] : [{ icono: "trash-outline", etiqueta: "Vaciar carrito", onPress: () => setPreguntarVaciar(true) }]}
        alto={130}
        pie={
          vacio ? undefined : (
            <BotonDegradado
              texto={`Hacer pedido · ${formatoMonto(c.totalPagar)}`}
              icono="checkmark-circle-outline"
              onPress={() => setPreguntarPedir(true)}
              deshabilitado={!!c.falta}
              cargando={c.enviando}
            />
          )
        }
      >
        {vacio ? (
          <EstadoVacio
            icono="bag-handle-outline"
            imagen={imagenes.vacioCarrito}
            titulo="Tu carrito está vacío"
            mensaje="Elige un restaurante y agrega tus platos favoritos."
            accion="Buscar comida"
            onAccion={() => router.replace("/(client-tabs)/inicio" as any)}
          />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={8}>
                {c.items.map((i, n) => (
                  <View key={i.id} style={[estilos.item, n < c.items.length - 1 && estilos.linea]}>
                    <MarcadorImagen valor={i.imagen} tipo="producto" nombre={i.nombre} style={estilos.foto} />
                    <View className="flex-1">
                      <Text className="text-[15.5px] font-extrabold text-tinta" numberOfLines={2}>
                        {i.nombre}
                      </Text>
                      {i.extrasSeleccionados?.length ? (
                        <Text className="text-[12.5px] text-gris mt-[2px]" numberOfLines={2}>
                          {i.extrasSeleccionados.map((e) => e.nombre).join(", ")}
                        </Text>
                      ) : null}
                      {i.instrucciones ? (
                        <Text className="text-[12.5px] text-gris mt-[2px]" numberOfLines={1}>
                          «{i.instrucciones}»
                        </Text>
                      ) : null}
                      <View className="flex-row items-center justify-between mt-[8px]">
                        <Text className="text-[15.5px] font-extrabold text-carmesi-oscuro">{formatoMonto(i.precio * i.cantidad)}</Text>
                        <View className="flex-row items-center gap-[6px] bg-carmesi-suave rounded-pildora p-[3px]">
                          <BotonMini
                            icono={i.cantidad === 1 ? "trash-outline" : "remove"}
                            etiqueta={i.cantidad === 1 ? `Quitar ${i.nombre}` : "Uno menos"}
                            onPress={() => (i.cantidad === 1 ? c.eliminarItem(i.id) : c.decrementar(i.id, i.cantidad))}
                          />
                          <Text className="min-w-[20px] text-center font-extrabold text-tinta" accessibilityLabel={`Cantidad ${i.cantidad}`}>
                            {i.cantidad}
                          </Text>
                          <BotonMini icono="add" etiqueta="Uno más" onPress={() => c.incrementar(i.id, i.cantidad)} />
                        </View>
                      </View>
                    </View>
                  </View>
                ))}
              </Hoja>
            </Aparece>

            <TituloSeccion titulo="¿Cómo lo recibes?" />
            <Aparece indice={1} className="flex-row gap-[12px]">
              {(["delivery", "retiro"] as const).map((t) => {
                const activo = c.tipoServicio === t;
                return (
                  <Pressable
                    key={t}
                    onPress={() => c.setTipoServicio(t)}
                    className={`flex-1 items-center gap-[6px] py-[14px] border-[2px] ${activo ? 'border-carmesi bg-carmesi-suave' : 'bg-white border-linea'}`} style={estilos.opcion}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: activo }}
                  >
                    <Ionicons name={t === "delivery" ? "bicycle" : "storefront"} size={22} color={activo ? colores.carmesi : colores.gris} />
                    <Text className="text-[14px] font-bold text-gris" style={activo && { color: colores.carmesiOscuro }}>{t === "delivery" ? "Delivery" : "Retiro en local"}</Text>
                  </Pressable>
                );
              })}
            </Aparece>

            <Aparece indice={2} className="mt-[12px]">
              <Hoja relleno={12}>
                {c.tipoServicio === "delivery" ? (
                  <OpcionHoja
                    icono="location-outline"
                    titulo={c.direccionEntrega?.titulo || "Elegir dirección"}
                    detalle={c.direccionEntrega?.direccion || c.direccionEntrega?.direccion_texto || "¿A dónde te lo llevamos?"}
                    onPress={() => router.push("/perfil/direcciones?modo=seleccion" as any)}
                  />
                ) : (
                  <OpcionHoja icono="walk-outline" titulo="Lo recoges en el local" detalle={c.items[0]?.restaurante} />
                )}
                <OpcionHoja
                  icono={c.metodoPago === "Tarjeta" ? "card-outline" : "cash-outline"}
                  titulo={c.metodoPago === "Tarjeta" ? (c.tarjeta ? textoTarjeta(c.tarjeta) : "Tarjeta") : "Efectivo"}
                  detalle="Método de pago"
                  onPress={() => setVerTarjetas(true)}
                  ultima
                />
              </Hoja>
            </Aparece>

            <TituloSeccion titulo="Cupón y notas" />
            <Aparece indice={3}>
              <Hoja relleno={14}>
                {c.cupon ? (
                  <View className="flex-row items-center gap-[10px]">
                    <Ionicons name="pricetag" size={18} color={colores.exito} />
                    <Text className="flex-1 text-[15px] font-bold text-exito">Cupón {c.cupon.codigo || ""} aplicado</Text>
                    <Pressable onPress={c.removerCupon} accessibilityRole="button" accessibilityLabel="Quitar cupón" hitSlop={8}>
                      <Text className="text-[14px] font-bold text-peligro">Quitar</Text>
                    </Pressable>
                  </View>
                ) : (
                  <View className="flex-row items-center gap-[10px]">
                    <TextInput
                      className="flex-1 h-[48px] rounded-campo bg-campo px-[14px] text-[15px] text-tinta"
                      placeholder="Código de cupón"
                      placeholderTextColor={colores.grisClaro}
                      autoCapitalize="characters"
                      value={codigo}
                      onChangeText={setCodigo}
                      onSubmitEditing={aplicar}
                      accessibilityLabel="Código de cupón"
                    />
                    <Pressable onPress={aplicar} className="h-[48px] px-[18px] rounded-campo bg-tinta justify-center" accessibilityRole="button">
                      <Text className="text-white font-extrabold">Aplicar</Text>
                    </Pressable>
                  </View>
                )}
                {errorCupon ? <Text className="text-peligro text-[13px] mt-[6px]">{errorCupon}</Text> : null}
                <TextInput
                  className="mt-[12px] min-h-[64px] text-[15px] text-tinta bg-campo rounded-campo p-[12px]" style={estilos.notas}
                  placeholder="Notas para el repartidor (timbre, referencia…)"
                  placeholderTextColor={colores.grisClaro}
                  multiline
                  maxLength={200}
                  value={c.notas}
                  onChangeText={c.setNotas}
                  accessibilityLabel="Notas del pedido"
                />
              </Hoja>
            </Aparece>

            <TituloSeccion titulo="Resumen" />
            <Aparece indice={4}>
              <Hoja relleno={16}>
                <Fila texto="Subtotal" valor={formatoMonto(c.subTotal)} />
                {c.descuento > 0 ? <Fila texto="Descuento" valor={formatoMonto(-c.descuento)} color={colores.exito} /> : null}
                <Fila texto="Envío" valor={c.envio ? formatoMonto(c.envio) : "Gratis"} />
                <View className="bg-linea my-[8px]" style={estilos.separador} />
                <Fila texto="Total" valor={formatoMonto(c.totalPagar)} fuerte />
              </Hoja>
            </Aparece>

            {c.falta || c.error ? (
              <View className="mt-[14px]">
                <Aviso tipo={c.error ? "error" : "info"} texto={c.error || c.falta || ""} />
              </View>
            ) : null}
          </>
        )}
      </Pantalla>

      <HojaApp visible={verTarjetas} titulo="Método de pago" subtitulo="¿Cómo quieres pagar?" onCerrar={() => setVerTarjetas(false)}>
        <OpcionHoja
          icono="cash-outline"
          titulo="Efectivo"
          detalle="Pagas al recibir"
          derecha={c.metodoPago === "Efectivo" ? <Ionicons name="checkmark-circle" size={22} color={colores.carmesi} /> : undefined}
          onPress={() => {
            c.setMetodoPago("Efectivo");
            setVerTarjetas(false);
          }}
        />
        {tarjetas.map((t) => (
          <OpcionHoja
            key={t.id}
            icono="card-outline"
            titulo={textoTarjeta(t)}
            detalle={t.titular || "Tarjeta guardada"}
            derecha={c.metodoPago === "Tarjeta" && c.tarjeta?.id === t.id ? <Ionicons name="checkmark-circle" size={22} color={colores.carmesi} /> : undefined}
            onPress={() => {
              c.setMetodoPago("Tarjeta");
              c.setTarjeta(t);
              setVerTarjetas(false);
            }}
          />
        ))}
        <OpcionHoja
          icono="add-circle-outline"
          titulo="Agregar tarjeta"
          ultima
          onPress={() => {
            setVerTarjetas(false);
            c.setMetodoPago("Tarjeta");
            router.push("/perfil/pagos" as any);
          }}
        />
      </HojaApp>

      <DialogoApp
        visible={preguntarVaciar}
        icono="trash-outline"
        titulo="¿Vaciar el carrito?"
        mensaje="Se quitarán todos los platos."
        textoAceptar="Vaciar"
        textoCancelar="Cancelar"
        onCancelar={() => setPreguntarVaciar(false)}
        onAceptar={() => {
          setPreguntarVaciar(false);
          c.limpiarCarrito();
        }}
      />
      <DialogoApp
        visible={preguntarPedir}
        icono="bag-check-outline"
        titulo="¿Confirmas tu pedido?"
        mensaje={`Total a pagar: ${formatoMonto(c.totalPagar)}${c.tipoServicio === "delivery" ? `, entrega en ${c.direccionEntrega?.titulo ?? "tu dirección"}` : ", retiro en el local"}.`}
        textoAceptar="Hacer pedido"
        textoCancelar="Revisar"
        onCancelar={() => setPreguntarPedir(false)}
        onAceptar={pedir}
      />
    </>
  );
}

function Fila({ texto, valor, fuerte, color }: { texto: string; valor: string; fuerte?: boolean; color?: string }) {
  return (
    <View className="flex-row justify-between py-[5px]">
      <Text className={`${fuerte ? 'text-[18px] font-extrabold text-tinta' : 'text-[15px] text-gris'}`}>{texto}</Text>
      <Text className={`${fuerte ? 'text-[18px] font-extrabold text-tinta' : 'text-[15px] text-tinta font-semibold'}`} style={color ? { color } : null}>{valor}</Text>
    </View>
  );
}

function BotonMini({ icono, etiqueta, onPress }: { icono: keyof typeof Ionicons.glyphMap; etiqueta: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} className="w-[32px] h-[32px] rounded-campo bg-white items-center justify-center" hitSlop={6} accessibilityRole="button" accessibilityLabel={etiqueta}>
      <Ionicons name={icono} size={16} color={colores.carmesiOscuro} />
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  item: { flexDirection: "row", gap: 12, padding: 8, paddingVertical: 12 },
  linea: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colores.linea },
  foto: { width: 72, height: 72, borderRadius: 16 },
  opcion: { borderRadius: radios.tarjeta - 6 },
  notas: { textAlignVertical: "top" },
  separador: { height: StyleSheet.hairlineWidth },
});
