// Validaciones de los formularios de la app (sin React, para usarlas en las pantallas y en las pruebas).
// Cada función devuelve los errores por campo; un objeto vacío significa que está todo bien.

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type ErroresLogin = { usuario?: string; clave?: string };

/** Login: usuario (o correo) y contraseña. */
export function validarLogin(usuario: string, clave: string): ErroresLogin {
  const e: ErroresLogin = {};
  if (!usuario.trim()) e.usuario = "Escribe tu usuario o correo.";
  if (!clave) e.clave = "Escribe tu contraseña.";
  else if (clave.length < 4) e.clave = "La contraseña tiene al menos 4 caracteres.";
  return e;
}

export type ErroresPerfil = { nombre?: string; email?: string; telefono?: string };

/** Perfil: nombre, correo y teléfono (opcional). */
export function validarPerfil(nombre: string, email: string, telefono = ""): ErroresPerfil {
  const e: ErroresPerfil = {};
  if (nombre.trim().length < 2) e.nombre = "Escribe tu nombre (al menos 2 letras).";
  if (!CORREO.test(email.trim())) e.email = "Escribe un correo válido, por ejemplo ana@correo.com.";
  const digitos = telefono.replace(/\D/g, "");
  if (telefono.trim() && (digitos.length < 7 || digitos.length > 15 || !/^\+?[\d\s-]+$/.test(telefono.trim())))
    e.telefono = "Escribe un teléfono válido, por ejemplo 70012345.";
  return e;
}

/** Dirección de entrega: nombre (Casa, Trabajo…) y calle con número. */
export function validarDireccion(titulo: string, direccion: string): { titulo?: string; direccion?: string } {
  const e: { titulo?: string; direccion?: string } = {};
  if (!titulo.trim()) e.titulo = "Ponle un nombre, por ejemplo Casa.";
  if (direccion.trim().length < 6) e.direccion = "Escribe la calle y el número.";
  return e;
}

/** Qué falta para poder confirmar el pedido (null si está todo). */
export function faltaParaPedir(o: { cantidad: number; tipoServicio: string; direccion: unknown; metodoPago: string; tarjeta: unknown }): string | null {
  if (o.cantidad === 0) return "Tu carrito está vacío.";
  if (o.tipoServicio === "delivery" && !o.direccion) return "Elige a qué dirección te llevamos el pedido.";
  if (o.metodoPago === "Tarjeta" && !o.tarjeta) return "Elige una tarjeta o cambia a efectivo.";
  return null;
}

/** Pantalla a la que entra cada rol después del login. */
export function destinoPorRol(rol?: string | null): string {
  if (rol === "repartidor") return "/(driver-tabs)/";
  if (rol === "restaurante") return "/(restaurante-tabs)/cocina";
  if (rol === "soporte" || rol === "admin") return "/(soporte-tabs)/bandeja";
  return "/(client-tabs)/inicio";
}
