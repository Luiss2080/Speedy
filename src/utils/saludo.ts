/** «Buenos días», «Buenas tardes» o «Buenas noches» según la hora. */
export function saludoPorHora(h = new Date().getHours()): string {
  if (h >= 5 && h < 12) return "Buenos días";
  if (h >= 12 && h < 19) return "Buenas tardes";
  return "Buenas noches";
}
