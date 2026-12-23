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
                    <View style={{ flex: 1 }}>
                      <Text style={estilos.nombre} numberOfLines={2}>
                        {i.nombre}
                      </Text>
                      {i.extrasSeleccionados?.length ? (
                        <Text style={estilos.extras} numberOfLines={2}>
                          {i.extrasSeleccionados.map((e) => e.nombre).join(", ")}
                        </Text>
                      ) : null}
                      {i.instrucciones ? (
                        <Text style={estilos.extras} numberOfLines={1}>
                          «{i.instrucciones}»
                        </Text>
                      ) : null}
                      <View style={estilos.filaPrecio}>
                        <Text style={estilos.precio}>{formatoMonto(i.precio * i.cantidad)}</Text>
                        <View style={estilos.contador}>
                          <BotonMini
                            icono={i.cantidad === 1 ? "trash-outline" : "remove"}
                            etiqueta={i.cantidad === 1 ? `Quitar ${i.nombre}` : "Uno menos"}
                            onPress={() => (i.cantidad === 1 ? c.eliminarItem(i.id) : c.decrementar(i.id, i.cantidad))}
                          />
                          <Text style={estilos.cantidad} accessibilityLabel={`Cantidad ${i.cantidad}`}>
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
            <Aparece indice={1} style={estilos.opciones}>
              {(["delivery", "retiro"] as const).map((t) => {
                const activo = c.tipoServicio === t;
                return (
                  <Pressable
                    key={t}
                    onPress={() => c.setTipoServicio(t)}
                    style={[estilos.opcion, activo && estilos.opcionActiva]}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: activo }}
                  >
                    <Ionicons name={t === "delivery" ? "bicycle" : "storefront"} size={22} color={activo ? colores.carmesi : colores.gris} />
                    <Text style={[estilos.opcionTexto, activo && { color: colores.carmesiOscuro }]}>{t === "delivery" ? "Delivery" : "Retiro en local"}</Text>
                  </Pressable>
                );
              })}
            </Aparece>

            <Aparece indice={2} style={{ marginTop: 12 }}>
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
                  <View style={estilos.cupon}>
                    <Ionicons name="pricetag" size={18} color={colores.exito} />
                    <Text style={estilos.cuponTexto}>Cupón {c.cupon.codigo || ""} aplicado</Text>
                    <Pressable onPress={c.removerCupon} accessibilityRole="button" accessibilityLabel="Quitar cupón" hitSlop={8}>
                      <Text style={estilos.quitar}>Quitar</Text>
                    </Pressable>
                  </View>
                ) : (
                  <View style={estilos.cupon}>
                    <TextInput
                      style={estilos.cuponCampo}
                      placeholder="Código de cupón"
                      placeholderTextColor={colores.grisClaro}
                      autoCapitalize="characters"
                      value={codigo}
                      onChangeText={setCodigo}
                      onSubmitEditing={aplicar}
                      accessibilityLabel="Código de cupón"
                    />
                    <Pressable onPress={aplicar} style={estilos.aplicar} accessibilityRole="button">
                      <Text style={estilos.aplicarTexto}>Aplicar</Text>
                    </Pressable>
                  </View>
                )}
                {errorCupon ? <Text style={estilos.errorCupon}>{errorCupon}</Text> : null}
                <TextInput
                  style={estilos.notas}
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
                <View style={estilos.separador} />
                <Fila texto="Total" valor={formatoMonto(c.totalPagar)} fuerte />
              </Hoja>
            </Aparece>

            {c.falta || c.error ? (
              <View style={{ marginTop: 14 }}>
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
    <View style={estilos.fila}>
      <Text style={[estilos.filaTexto, fuerte && estilos.fuerte]}>{texto}</Text>
      <Text style={[estilos.filaValor, fuerte && estilos.fuerte, color ? { color } : null]}>{valor}</Text>
    </View>
  );
}

function BotonMini({ icono, etiqueta, onPress }: { icono: keyof typeof Ionicons.glyphMap; etiqueta: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={estilos.mini} hitSlop={6} accessibilityRole="button" accessibilityLabel={etiqueta}>
      <Ionicons name={icono} size={16} color={colores.carmesiOscuro} />
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  item: { flexDirection: "row", gap: 12, padding: 8, paddingVertical: 12 },
  linea: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colores.linea },
  foto: { width: 72, height: 72, borderRadius: 16 },
  nombre: { fontSize: 15.5, fontWeight: "800", color: colores.tinta },
  extras: { fontSize: 12.5, color: colores.gris, marginTop: 2 },
  filaPrecio: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 8 },
  precio: { fontSize: 15.5, fontWeight: "800", color: colores.carmesiOscuro },
  contador: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: colores.carmesiSuave, borderRadius: radios.pildora, padding: 3 },
  mini: { width: 32, height: 32, borderRadius: 16, backgroundColor: colores.blanco, alignItems: "center", justifyContent: "center" },
  cantidad: { minWidth: 20, textAlign: "center", fontWeight: "800", color: colores.tinta },
  opciones: { flexDirection: "row", gap: 12 },
  opcion: { flex: 1, alignItems: "center", gap: 6, paddingVertical: 14, borderRadius: radios.tarjeta - 6, backgroundColor: colores.blanco, borderWidth: 2, borderColor: colores.linea },
  opcionActiva: { borderColor: colores.carmesi, backgroundColor: colores.carmesiSuave },
  opcionTexto: { fontSize: 14, fontWeight: "700", color: colores.gris },
  cupon: { flexDirection: "row", alignItems: "center", gap: 10 },
  cuponTexto: { flex: 1, fontSize: 15, fontWeight: "700", color: colores.exito },
  quitar: { fontSize: 14, fontWeight: "700", color: colores.peligro },
  cuponCampo: { flex: 1, height: 48, borderRadius: radios.campo, backgroundColor: colores.campo, paddingHorizontal: 14, fontSize: 15, color: colores.tinta },
  aplicar: { height: 48, paddingHorizontal: 18, borderRadius: radios.campo, backgroundColor: colores.tinta, justifyContent: "center" },
  aplicarTexto: { color: colores.blanco, fontWeight: "800" },
  errorCupon: { color: colores.peligro, fontSize: 13, marginTop: 6 },
  notas: { marginTop: 12, minHeight: 64, fontSize: 15, color: colores.tinta, textAlignVertical: "top", backgroundColor: colores.campo, borderRadius: radios.campo, padding: 12 },
  fila: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 5 },
  filaTexto: { fontSize: 15, color: colores.gris },
  filaValor: { fontSize: 15, color: colores.tinta, fontWeight: "600" },
  fuerte: { fontSize: 18, fontWeight: "800", color: colores.tinta },
  separador: { height: StyleSheet.hairlineWidth, backgroundColor: colores.linea, marginVertical: 8 },
});
