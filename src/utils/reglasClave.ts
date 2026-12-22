// Mismas reglas que backend/reglasClave.js, para avisar antes de enviar.
export const MIN_CLAVE_NUEVA = 8;

export type Regla = { texto: string; cumple: boolean };

/** Estado de cada regla para mostrarlas como lista con check. */
export function reglasClave(nueva: string, actual: string): Regla[] {
  return [
    { texto: `Al menos ${MIN_CLAVE_NUEVA} caracteres`, cumple: nueva.length >= MIN_CLAVE_NUEVA },
    { texto: "Al menos una letra", cumple: /[A-Za-zÁÉÍÓÚÑáéíóúñ]/.test(nueva) },
    { texto: "Al menos un número", cumple: /\d/.test(nueva) },
    { texto: "Distinta de la actual", cumple: nueva.length > 0 && nueva !== actual },
  ];
}

export type ErroresClave = { actual?: string; nueva?: string; confirmar?: string };

/** Errores por campo del formulario de cambio de contraseña (vacío si está todo bien). */
export function validarCambioClave(actual: string, nueva: string, confirmar: string): ErroresClave {
  const e: ErroresClave = {};
  if (!actual) e.actual = "Escribe tu contraseña actual.";
  const falla = reglasClave(nueva, actual).find((r) => !r.cumple);
  if (!nueva) e.nueva = "Escribe la contraseña nueva.";
  else if (falla) e.nueva = `Falta: ${falla.texto.toLowerCase()}.`;
  if (!confirmar) e.confirmar = "Repite la contraseña nueva.";
  else if (confirmar !== nueva) e.confirmar = "Las contraseñas no coinciden.";
  return e;
}

export type ErroresRegistro = { nombre?: string; email?: string; clave?: string; confirmar?: string };

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Errores por campo del registro: las mismas reglas que POST /api/registro. */
export function validarRegistro(nombre: string, email: string, clave: string, confirmar: string): ErroresRegistro {
  const e: ErroresRegistro = {};
  if (nombre.trim().length < 2) e.nombre = "Escribe tu nombre.";
  if (!CORREO.test(email.trim())) e.email = "Escribe un correo válido, por ejemplo ana@correo.com.";
  const falla = reglasClave(clave, "").slice(0, 3).find((r) => !r.cumple);
  if (!clave) e.clave = "Escribe una contraseña.";
  else if (falla) e.clave = `Falta: ${falla.texto.toLowerCase()}.`;
  if (confirmar !== clave) e.confirmar = "Las contraseñas no coinciden.";
  return e;
}
