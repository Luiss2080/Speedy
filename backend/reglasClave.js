// Reglas de la contraseña nueva al cambiarla. La app repite las mismas en
// src/utils/reglasClave.ts para avisar antes de enviar.
const MIN_CLAVE_NUEVA = 8;

/** Devuelve la lista de reglas que no se cumplen (vacía si la clave es válida). */
function problemasClave(nueva, actual) {
  const p = [];
  if (typeof nueva !== "string" || nueva.length < MIN_CLAVE_NUEVA) p.push(`Debe tener al menos ${MIN_CLAVE_NUEVA} caracteres`);
  if (typeof nueva === "string") {
    if (!/[A-Za-zÁÉÍÓÚÑáéíóúñ]/.test(nueva)) p.push("Debe tener al menos una letra");
    if (!/\d/.test(nueva)) p.push("Debe tener al menos un número");
    if (actual && nueva === actual) p.push("Debe ser distinta de la actual");
  }
  return p;
}

module.exports = { MIN_CLAVE_NUEVA, problemasClave };
