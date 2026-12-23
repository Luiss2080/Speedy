// Tema y tamaño de texto de la app (Preferencias). Lógica pura para poder probarla sin React Native.

export type ModoTema = "claro" | "oscuro" | "sistema";
export type TamanoTexto = "pequeno" | "normal" | "grande" | "muy_grande";

export const MODOS_TEMA: { id: ModoTema; texto: string }[] = [
  { id: "claro", texto: "Claro" },
  { id: "oscuro", texto: "Oscuro" },
  { id: "sistema", texto: "Sistema" },
];

export const TAMANOS_TEXTO: { id: TamanoTexto; texto: string; escala: number }[] = [
  { id: "pequeno", texto: "Pequeño", escala: 0.9 },
  { id: "normal", texto: "Normal", escala: 1 },
  { id: "grande", texto: "Grande", escala: 1.15 },
  { id: "muy_grande", texto: "Muy grande", escala: 1.3 },
];

/** Tamaño base del rem: «text-15» mide 15 px con el texto normal (15/16 rem). */
export const REM_BASE = 16;

/** Multiplicador del texto; un valor desconocido cuenta como normal. */
export const escalaTexto = (t?: string | null) => TAMANOS_TEXTO.find((x) => x.id === t)?.escala ?? 1;

/** Valor del rem para el tamaño elegido. */
export const remPara = (t?: string | null) => REM_BASE * escalaTexto(t);

/** Tema que se ve: el elegido, o el del sistema si se eligió «Sistema» (o un valor desconocido). */
export function temaEfectivo(modo: string | null | undefined, sistema: "light" | "dark" | null | undefined): "light" | "dark" {
  if (modo === "claro") return "light";
  if (modo === "oscuro") return "dark";
  return sistema === "dark" ? "dark" : "light";
}
