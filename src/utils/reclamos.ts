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
