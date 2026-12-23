import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import type { CuponAplicado, Direccion, ItemCarrito, Restaurante } from "../modelos/tipos";
import { API_URL } from "../servicios/BaseDeDatos";
import { authHeaders } from "../stores/useAuthStore";
import { descuentoCupon, limitarCantidad, redondear, subtotalCarrito } from "../utils/carrito";
import { registrarError } from "../utils/registro";

type ContextoCarritoType = {
  items: ItemCarrito[];
  agregarItem: (item: ItemCarrito) => void;
  removerItem: (id: string) => void;
  actualizarCantidad: (id: string, cantidad: number) => void;
  total: number;
  limpiarCarrito: () => void;
  cantidadItems: number;
  metodoPago: string;
  setMetodoPago: (m: string) => void;
  notas: string;
  setNotas: (n: string) => void;
  direccionEntrega: Direccion | null;
  setDireccionEntrega: (d: Direccion | null) => void;
  tipoServicio: "delivery" | "retiro";
  setTipoServicio: (t: "delivery" | "retiro") => void;
  costoEnvio: number;
  /** Tarifa de envío del restaurante, aunque un cupón la deje en 0. */
  envioBase: number;
  cotizarEnvio: (
    restauranteId: number,
    direccionId: number,
    tipoServicio: string,
  ) => void;
  cupon: CuponAplicado | null;
  subTotal: number;
  descuento: number;
  aplicarCupon: (codigo: string) => Promise<boolean>;
  removerCupon: () => void;
};

const CLAVE_CARRITO = "speedy-carrito";

export const ContextoCarrito = createContext<ContextoCarritoType | undefined>(
  undefined,
);

export const CarritoProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [items, setItems] = useState<ItemCarrito[]>([]);

  // El carrito se guarda en el dispositivo: al recargar la página (web) o reabrir la app no se pierde.
  const cargado = useRef(false);
  useEffect(() => {
    AsyncStorage.getItem(CLAVE_CARRITO)
      .then((t) => {
        const guardados = t ? JSON.parse(t) : null;
        if (Array.isArray(guardados) && guardados.length) setItems((actuales) => (actuales.length ? actuales : guardados));
      })
      .catch(() => {})
      .finally(() => {
        cargado.current = true;
      });
  }, []);
  useEffect(() => {
    if (cargado.current) AsyncStorage.setItem(CLAVE_CARRITO, JSON.stringify(items)).catch(() => {});
  }, [items]);

  const [metodoPago, setMetodoPago] = useState("Efectivo");
  const [notas, setNotas] = useState("");
  const [direccionEntrega, setDireccionEntrega] = useState<Direccion | null>(null);
  const [tipoServicio, setTipoServicio] = useState<"delivery" | "retiro">(
    "delivery",
  );
  const [costoEnvio, setCostoEnvio] = useState(0);
  const [envioBase, setEnvioBase] = useState(0);
  /* Coupon State */
  const [cupon, setCupon] = useState<CuponAplicado | null>(null);

  // ... (existing helper)

  const cotizarEnvio = async (
    restauranteId: number,
    direccionId: number,
    tipoServicio: string,
  ) => {
    // ... (keep logic)
    if (tipoServicio === "retiro") {
      setCostoEnvio(0);
      return;
    }
    // El envío es la tarifa base del restaurante (la misma que cobra el servidor).
    try {
      const res = await fetch(`${API_URL}/restaurantes`);
      const lista = res.ok ? await res.json() : [];
      const r = (Array.isArray(lista) ? lista : []).find((x: Restaurante) => x.id === restauranteId);
      const base = Number(r?.costo_envio_base) || 0;
      setEnvioBase(base);
      setCostoEnvio(cupon && cupon.tipo === "envio_gratis" ? 0 : base);
    } catch {
      // Sin conexión se mantiene el último valor; el servidor calcula el envío real.
    }
  };

  const aplicarCupon = async (codigo: string) => {
    try {
      const res = await fetch(`${API_URL}/cupones/validar`, {
        method: "POST",
        // Con la sesión el servidor también avisa si ya usaste el cupón.
        headers: { "Content-Type": "application/json", ...authHeaders() },
        // El servidor revisa el pedido mínimo del cupón con el subtotal actual.
        body: JSON.stringify({ codigo, subtotal: subTotal }),
      });
      const data = await res.json();
      if (data.success) {
        setCupon(data);
        // If free shipping, update cost immediately
        if (data.tipo === "envio_gratis") setCostoEnvio(0);
        return true;
      } else {
        setCupon(null);
        return false;
      }
    } catch (e) {
      registrarError("Carrito", e);
      return false;
    }
  };

  const removerCupon = () => {
    setCupon(null);
    // Re-trigger quote or reset default if needed, for now just simplistic
    if (tipoServicio === "delivery") setCostoEnvio(envioBase);
  };

  const agregarItem = (nuevoItem: ItemCarrito) => {
    setItems((prev) => {
      // El id del ítem ya incluye los extras elegidos: el mismo plato con los mismos extras suma unidades.
      const index = prev.findIndex((i) => i.id === nuevoItem.id);
      if (index >= 0) {
        return prev.map((i, k) => (k === index ? { ...i, cantidad: limitarCantidad(i.cantidad + nuevoItem.cantidad) } : i));
      }
      return [...prev, { ...nuevoItem, cantidad: limitarCantidad(nuevoItem.cantidad) }];
    });
  };

  const removerItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const actualizarCantidad = (id: string, cantidad: number) => {
    if (cantidad < 1) {
      removerItem(id);
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, cantidad: limitarCantidad(cantidad) } : item)),
    );
  };

  const limpiarCarrito = () => {
    setItems([]);
    setCupon(null);
    setCostoEnvio(0);
    setEnvioBase(0);
  };

  // Subtotal y descuento del cupón (nunca mayor que el subtotal): src/utils/carrito.ts.
  const subTotal = subtotalCarrito(items);
  const descuento = descuentoCupon(cupon, subTotal);
  const total = redondear(subTotal - descuento);

  return (
    <ContextoCarrito.Provider
      value={{
        items,
        // ...
        subTotal, // Expose subtotal
        descuento, // Expose discount
        cupon, // Expose coupon object
        envioBase,
        aplicarCupon,
        removerCupon,

        agregarItem,
        removerItem,
        actualizarCantidad,
        total, // Net Total
        limpiarCarrito,
        cantidadItems: items.length,
        metodoPago,
        setMetodoPago,
        notas,
        setNotas,
        direccionEntrega,
        setDireccionEntrega,
        tipoServicio,
        setTipoServicio,
        costoEnvio,
        cotizarEnvio,
      }}
    >
      {children}
    </ContextoCarrito.Provider>
  );
};

export const useCarrito = () => {
  const context = useContext(ContextoCarrito);
  if (!context)
    throw new Error("useCarrito debe usarse dentro de CarritoProvider");
  return context;
};
