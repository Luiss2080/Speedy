// Límite de intentos fallidos de login, en memoria (un solo proceso: suficiente para este backend).
// Cuenta por IP + usuario y por IP sola, así no se puede probar contraseñas sin fin ni con muchos usuarios.

const VENTANA_MS = 15 * 60 * 1000;
const MAX_POR_USUARIO = 8;
const MAX_POR_IP = 30;

function crearLimite({ ventanaMs = VENTANA_MS, maxUsuario = MAX_POR_USUARIO, maxIp = MAX_POR_IP, ahora = () => Date.now() } = {}) {
  const fallos = new Map(); // clave → [marcas de tiempo]

  const vigentes = (clave) => {
    const t = ahora();
    const lista = (fallos.get(clave) || []).filter((m) => t - m < ventanaMs);
    if (lista.length) fallos.set(clave, lista);
    else fallos.delete(clave);
    return lista;
  };
  const claves = (ip, usuario) => [`u:${ip}:${String(usuario || "").trim().toLowerCase()}`, `ip:${ip}`];

  return {
    /** Segundos que faltan para poder intentar de nuevo (0 si puede). */
    espera(ip, usuario) {
      const [ku, ki] = claves(ip, usuario);
      const lu = vigentes(ku);
      const li = vigentes(ki);
      const bloqueo = (lista, max) => (lista.length >= max ? lista[lista.length - max] + ventanaMs - ahora() : 0);
      return Math.ceil(Math.max(bloqueo(lu, maxUsuario), bloqueo(li, maxIp), 0) / 1000);
    },
    fallo(ip, usuario) {
      for (const k of claves(ip, usuario)) fallos.set(k, [...vigentes(k), ahora()]);
    },
    /** Login correcto: se olvidan los fallos de ese usuario en esa IP. */
    exito(ip, usuario) {
      fallos.delete(claves(ip, usuario)[0]);
    },
  };
}

module.exports = { crearLimite, VENTANA_MS, MAX_POR_USUARIO, MAX_POR_IP };
