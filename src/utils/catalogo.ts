// Categorías y filtros de Explorar, sin React (se prueban en tests/catalogo.test.ts).

/**
 * Categorías de los platos en el orden de Explorar. Es la misma lista que
 * CATEGORIAS_PLATO en backend/routes/catalogo.js (una prueba lo comprueba).
 * Cada plato trae la suya desde la base (productos.categoria): ya no se deduce por palabras.
 */
export const CATEGORIAS_PLATO = [
  "Hamburguesas", "Pizza", "Pollo", "Sopas", "Mexicana", "Japonesa", "Carnes", "Pastas",
  "Saludable", "Cafetería", "Bebidas", "Postres", "Acompañamientos", "Otros",
] as const;

/** Categoría que trae el plato; «Otros» si falta. */
export function categoriaDe(p: { categoria?: string | null }): string {
  const c = (p.categoria ?? "").trim();
  return c || "Otros";
}

/** «Todos» y luego las categorías que tienen platos, en el orden de CATEGORIAS_PLATO (las desconocidas al final). */
export function categoriasConPlatos(productos: readonly { categoria: string }[]): string[] {
  const presentes = new Set(productos.map((p) => p.categoria));
  const conocidas: readonly string[] = CATEGORIAS_PLATO;
  const ordenadas = conocidas.filter((c) => presentes.has(c));
  const otras = [...presentes].filter((c) => !conocidas.includes(c)).sort((a, b) => a.localeCompare(b, "es"));
  return ["Todos", ...ordenadas, ...otras];
}

/** Platos que coinciden con la categoría y la búsqueda (sin distinguir mayúsculas ni tildes). */
export function filtrarPlatos<T extends { nombre: string; descripcion: string; categoria: string }>(productos: readonly T[], categoria: string, busqueda: string): T[] {
  const q = sinTildes(busqueda.trim());
  return productos.filter((p) => (categoria === "Todos" || p.categoria === categoria) && (!q || sinTildes(`${p.nombre} ${p.descripcion}`).includes(q)));
}

const sinTildes = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
