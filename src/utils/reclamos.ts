// Reclamos de pedido: motivos, pasos del seguimiento y validación (las mismas reglas que backend/routes/soporte.js).

export type Motivo = "faltante" | "equivocado" | "demora" | "calidad" | "cobro" | "otro";
export type EstadoReclamo = "recibido" | "en_revision" | "resuelto";

export const MOTIVOS: { id: Motivo; texto: string }[] = [
  { id: "faltante", texto: "Faltó algo" },
  { id: "equivocado", texto: "Llegó otro plato" },
  { id: "demora", texto: "Llegó tarde" },
  { id: "calidad", texto: "Calidad o temperatura" },
  { id: "cobro", texto: "Problema con el cobro" },
  { id: "otro", texto: "Otro" },
];

export const PASOS_RECLAMO: { id: EstadoReclamo; texto: string }[] = [
  { id: "recibido", texto: "Recibido" },
  { id: "en_revision", texto: "En revisión" },
  { id: "resuelto", texto: "Resuelto" },
];

export const textoMotivo = (m?: string | null) => MOTIVOS.find((x) => x.id === m)?.texto ?? "Reclamo";

/** 0 recibido, 1 en revisión, 2 resuelto (desconocido cuenta como recibido). */
export function pasoReclamo(estado?: string | null): number {
  const i = PASOS_RECLAMO.findIndex((p) => p.id === estado);
  return i < 0 ? 0 : i;
}

export const LARGO_MINIMO = 10;
export const LARGO_MAXIMO = 1000;

/** Mensaje de error del formulario, o null si se puede enviar. */
export function validarReclamo(motivo: string | null, detalle: string): string | null {
  if (!motivo || !MOTIVOS.some((m) => m.id === motivo)) return "Elige qué pasó.";
  const t = detalle.trim();
  if (t.length < LARGO_MINIMO) return `Cuéntanos un poco más (al menos ${LARGO_MINIMO} letras).`;
  if (t.length > LARGO_MAXIMO) return `Máximo ${LARGO_MAXIMO} letras.`;
  return null;
}

// --- Bandeja de soporte (las mismas reglas que PUT /api/soporte/reclamos/:id) ---

export type FiltroSoporte = "recibido" | "en_revision" | "resuelto" | "todos";

/** Pasos que soporte puede dar desde cada estado. */
export function accionesSoporte(estado?: string | null): EstadoReclamo[] {
  if (estado === "recibido") return ["en_revision", "resuelto"];
  if (estado === "en_revision") return ["resuelto"];
  return [];
}

/** Error de la respuesta al resolver, o null si se puede enviar. */
export function validarRespuesta(texto: string): string | null {
  const t = texto.trim();
  if (t.length < LARGO_MINIMO) return `Escribe la respuesta para el cliente (al menos ${LARGO_MINIMO} letras).`;
  if (t.length > LARGO_MAXIMO) return `Máximo ${LARGO_MAXIMO} letras.`;
  return null;
}

/** Cuántos reclamos hay en cada estado (y en total). */
export function conteoReclamos(lista: readonly { estado: string }[]): Record<FiltroSoporte, number> {
  const c: Record<FiltroSoporte, number> = { recibido: 0, en_revision: 0, resuelto: 0, todos: lista.length };
  for (const r of lista) if (r.estado === "recibido" || r.estado === "en_revision" || r.estado === "resuelto") c[r.estado] += 1;
  return c;
}

/** Respuestas frecuentes que soporte puede usar como punto de partida. */
export const PLANTILLAS_RESPUESTA: Record<Motivo, string> = {
  faltante: "Lo sentimos. Te devolvimos el valor de lo que faltó al mismo medio de pago.",
  equivocado: "Lo sentimos. Avisamos al local y te devolvimos el valor del plato equivocado.",
  demora: "Lo sentimos por la espera. Te dejamos un cupón de envío gratis para tu próximo pedido.",
  calidad: "Gracias por avisarnos. Hablamos con el local y te devolvimos el valor del plato.",
  cobro: "Revisamos el cobro y corregimos la diferencia. La verás en tu medio de pago en 48 h.",
  otro: "Gracias por escribirnos. Revisamos tu caso y ya quedó resuelto.",
};
