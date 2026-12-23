// Tarjetas guardadas: solo el tipo (crédito o débito) y los 4 últimos números.
// No se muestran nombres ni logos de redes de pago.

export type ClaseTarjeta = "credito" | "debito";
export type Tarjeta = { id: number; clase: ClaseTarjeta; ultimos_digitos: string };

export const CLASES_TARJETA: readonly { id: ClaseTarjeta; texto: string }[] = [
  { id: "credito", texto: "Crédito" },
  { id: "debito", texto: "Débito" },
];

/** «Crédito» o «Débito» (crédito si el dato no es reconocible). */
export function nombreClase(clase?: string | null): string {
  return clase === "debito" ? "Débito" : "Crédito";
}

/** Texto corto para listas: «Crédito •••• 4242». */
export function textoTarjeta(t: { clase?: string | null; ultimos_digitos: string }): string {
  return `${nombreClase(t.clase)} •••• ${t.ultimos_digitos}`;
}

/** Lo que se guarda en el pedido como método de pago: «Tarjeta de crédito 4242». */
export function metodoPagoTarjeta(t: { clase?: string | null; ultimos_digitos: string }): string {
  return `Tarjeta de ${nombreClase(t.clase).toLowerCase()} ${t.ultimos_digitos}`;
}

/** Solo se aceptan los 4 últimos números, nunca el número completo. */
export const digitosValidos = (d: string) => /^\d{4}$/.test(d);
