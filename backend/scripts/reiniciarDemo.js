// Deja la base local con solo los datos de demostración (ver docs/05_Credenciales.md).
// Uso: cd backend && npm run demo:reiniciar
//
// - Aplica primero las migraciones pendientes (node migrate.js).
// - Borra las cuentas que no son de la demo (las que se crean al probar el registro) con sus datos.
// - Borra todos los pedidos, reseñas, tarjetas, direcciones, favoritos y notificaciones, y vuelve
//   a crear los de la demo: Ana con su dirección «Casa», una tarjeta de crédito 4242, 2 favoritos,
//   2 notificaciones, 2 pedidos entregados (uno ya calificado) y un reclamo en revisión; Carla sin nada.
// - Borra los reclamos y las preferencias guardadas (todas vuelven a sus valores por defecto).
// - Devuelve las contraseñas de las cuentas demo a «Speedy2026», abre los locales y repone los platos.
//
// Es idempotente: correrlo dos veces deja la base igual. Solo para desarrollo: no lo corras en producción.
const path = require("path");
const { execFileSync } = require("child_process");
const mysql = require("mysql2/promise");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

// Hash bcrypt de «Speedy2026» (el mismo de las migraciones 014, 016 y 022).
const CLAVE_DEMO = "$2b$10$/Amz7tf81WEqf45f6NWYG.ywmYgclaeBMIGV.Sc25QjNQNUyGJFBK";

// Cuentas de la demo: correo, nombre, rol y teléfono. El orden fija sus ids si la base es nueva.
const CUENTAS = [
  { email: "cliente@gmail.com", nombre: "Ana Cliente", rol: "cliente", telefono: "70012345" },
  { email: "moto@gmail.com", nombre: "Juan Moto", rol: "repartidor", telefono: "70054321" },
  { email: "carla@gmail.com", nombre: "Carla Nueva", rol: "cliente", telefono: "70000003" },
  { email: "soporte@gmail.com", nombre: "Sara Soporte", rol: "soporte", telefono: "70000030" },
  { email: "horno@gmail.com", nombre: "Marco Horno", rol: "restaurante", telefono: "70000004", local: "Horno Napolitano" },
  { email: "parrilla@gmail.com", nombre: "Rosa Parrilla", rol: "restaurante", telefono: "70000011", local: "Parrilla Brava" },
  { email: "crocante@gmail.com", nombre: "Diego Crocante", rol: "restaurante", telefono: "70000012", local: "Pollo Crocante" },
  { email: "brasas@gmail.com", nombre: "Elena Brasas", rol: "restaurante", telefono: "70000013", local: "Brasas del Valle" },
  { email: "sopas@gmail.com", nombre: "Teresa Sopas", rol: "restaurante", telefono: "70000014", local: "Sopas de la Casa" },
  { email: "cactus@gmail.com", nombre: "Pablo Cactus", rol: "restaurante", telefono: "70000015", local: "Cactus Tex Mex" },
  { email: "verde@gmail.com", nombre: "Lucía Verde", rol: "restaurante", telefono: "70000016", local: "Verde Fresco" },
  { email: "cafe@gmail.com", nombre: "Andrés Grano", rol: "restaurante", telefono: "70000017", local: "Café Grano de Oro" },
  { email: "barrio@gmail.com", nombre: "Mateo Barrio", rol: "restaurante", telefono: "70000018", local: "Barrio Burger" },
  { email: "sakura@gmail.com", nombre: "Sofía Sakura", rol: "restaurante", telefono: "70000019", local: "Sakura Roll" },
  { email: "fuego@gmail.com", nombre: "Bruno Fuego", rol: "restaurante", telefono: "70000020", local: "Fuego y Pasta" },
  { email: "churros@gmail.com", nombre: "Inés Churros", rol: "restaurante", telefono: "70000021", local: "Churros La Abuela" },
];

const DIRECCION_ANA = { titulo: "Casa", calle: "Av. América 1234, esquina Pando", referencia: "Portón negro, timbre 2", ciudad: "Cochabamba" };
const FAVORITOS_ANA = ["Hamburguesa Doble Brava", "Mega Banquete"];
const NOTIFICACIONES_ANA = [
  ["Bienvenido a Speedy", "Gracias por registrarte. ¡Empieza a pedir ahora!"],
  ["Oferta Especial", "Tienes un 20% de descuento en tu primera compra con el cupón WELCOME20."],
];

const RECLAMO_ANA = {
  pedido: "SPD-DEMO0001",
  detalle: "Faltó la salsa de la casa que pedí con las Papas Supremas.",
  respuesta: "Ya hablamos con Parrilla Brava. Te devolvemos Bs 5 en tu próximo pedido.",
};

// Pedidos entregados de Ana, repartidos por Juan. «hace» son los días desde que se pidió.
const PEDIDOS = [
  {
    codigo: "SPD-DEMO0001", local: "Parrilla Brava", hace: 3, metodo: "Efectivo", notas: "Tocar timbre",
    platos: [["Hamburguesa Doble Brava", 1], ["Papas Supremas", 1]],
    resena: { local: 5, comentario: "Llegó caliente y a tiempo.", repartidor: 5 },
  },
  {
    codigo: "SPD-DEMO0002", local: "Café Grano de Oro", hace: 1, metodo: "Tarjeta de crédito 4242", notas: null,
    platos: [["Cappuccino", 2], ["Croissant de Jamón y Queso", 1]],
    resena: null, // Ana todavía puede calificarlo.
  },
];

// Tablas que se vacían y vuelven a numerar desde 1, en orden (primero las que dependen de otras).
const TABLAS_VACIAR = [
  "resenas", "reclamos", "preferencias_usuario", "tickets_soporte", "mensajes_chat", "detalle_pedido", "pedidos",
  "cupones_usuario", "historial_puntos", "favoritos", "notificaciones", "metodos_pago", "tarjetas", "direcciones",
];

const redondear = (n) => Math.round(n * 100) / 100;

async function existeTabla(cx, tabla) {
  const [r] = await cx.query("SELECT COUNT(*) AS n FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?", [tabla]);
  return r[0].n > 0;
}

async function reiniciar() {
  if (process.env.NODE_ENV === "production") throw new Error("demo:reiniciar no se corre en producción.");

  // 1. Migraciones pendientes (crean las cuentas y columnas que se usan abajo).
  execFileSync(process.execPath, [path.join(__dirname, "..", "migrate.js")], { cwd: path.join(__dirname, ".."), stdio: ["ignore", "ignore", "inherit"] });

  const cx = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "speedy",
    charset: "utf8mb4",
  });
  try {
    const correos = CUENTAS.map((c) => c.email);

    // 2. Vaciar los datos que se crean al usar la app.
    for (const t of TABLAS_VACIAR) {
      if (!(await existeTabla(cx, t))) continue;
      await cx.query(`DELETE FROM ${t}`);
      await cx.query(`ALTER TABLE ${t} AUTO_INCREMENT = 1`);
    }

    // 3. Cuentas que no son de la demo: se sueltan de repartidores y locales y se borran.
    const [sobrantes] = await cx.query("SELECT id, email FROM usuarios WHERE email NOT IN (?)", [correos]);
    if (sobrantes.length) {
      const ids = sobrantes.map((u) => u.id);
      await cx.query("UPDATE restaurantes SET propietario_id = NULL WHERE propietario_id IN (?)", [ids]);
      await cx.query("DELETE FROM repartidores WHERE usuario_id IN (?)", [ids]);
      await cx.query("DELETE FROM usuarios WHERE id IN (?)", [ids]);
    }
    await cx.query("ALTER TABLE usuarios AUTO_INCREMENT = 1");

    // 4. Cuentas demo con sus datos de siempre y la contraseña de la demo.
    for (const c of CUENTAS) {
      await cx.query(
        `INSERT INTO usuarios (email, nombre, rol, telefono, password) VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE nombre = VALUES(nombre), rol = VALUES(rol), telefono = VALUES(telefono), password = VALUES(password),
                                 apellido = NULL, avatar = NULL, bio = NULL, estado = 'activo', puntos_actuales = 0`,
        [c.email, c.nombre, c.rol, c.telefono, CLAVE_DEMO],
      );
      if (c.local) {
        await cx.query("UPDATE restaurantes SET propietario_id = (SELECT id FROM usuarios WHERE email = ?) WHERE nombre = ?", [c.email, c.local]);
      }
    }
    const [[ana]] = await cx.query("SELECT id FROM usuarios WHERE email = 'cliente@gmail.com'");
    const [[juanUsuario]] = await cx.query("SELECT id FROM usuarios WHERE email = 'moto@gmail.com'");

    // 5. Juan: moto de la demo y disponible.
    await cx.query(
      `UPDATE repartidores SET nombre = 'Juan Moto', telefono = '70054321', tipo_vehiculo = 'moto', modelo_vehiculo = 'Moto urbana 150 cc',
              placa_vehiculo = '3344-XYZ', estado = 'disponible' WHERE usuario_id = ?`,
      [juanUsuario.id],
    );
    const [[juan]] = await cx.query("SELECT id FROM repartidores WHERE usuario_id = ?", [juanUsuario.id]);

    // 6. Locales abiertos y todos los platos disponibles.
    await cx.query("UPDATE restaurantes SET estado = 'abierto'");
    await cx.query("UPDATE productos SET disponible = 1");

    // 7. Datos de Ana.
    const [dir] = await cx.query(
      "INSERT INTO direcciones (usuario_id, titulo, calle_numero, referencia, ciudad) VALUES (?, ?, ?, ?, ?)",
      [ana.id, DIRECCION_ANA.titulo, DIRECCION_ANA.calle, DIRECCION_ANA.referencia, DIRECCION_ANA.ciudad],
    );
    await cx.query("INSERT INTO metodos_pago (usuario_id, clase, ultimos_digitos) VALUES (?, 'credito', '4242')", [ana.id]);
    for (const nombre of FAVORITOS_ANA) {
      await cx.query("INSERT INTO favoritos (usuario_id, producto_id) SELECT ?, id FROM productos WHERE nombre = ? LIMIT 1", [ana.id, nombre]);
    }
    for (const [titulo, mensaje] of NOTIFICACIONES_ANA) {
      await cx.query("INSERT INTO notificaciones (usuario_id, titulo, mensaje) VALUES (?, ?, ?)", [ana.id, titulo, mensaje]);
    }

    // 8. Pedidos entregados de la demo, con los precios y el envío actuales de cada local.
    for (const p of PEDIDOS) {
      const [[local]] = await cx.query("SELECT id, nombre, costo_envio_base FROM restaurantes WHERE nombre = ?", [p.local]);
      const platos = [];
      for (const [nombre, cantidad] of p.platos) {
        const [[prod]] = await cx.query("SELECT id, nombre, precio FROM productos WHERE restaurante_id = ? AND nombre = ?", [local.id, nombre]);
        platos.push({ ...prod, cantidad });
      }
      const subtotal = redondear(platos.reduce((s, x) => s + Number(x.precio) * x.cantidad, 0));
      const envio = redondear(Number(local.costo_envio_base) || 0);
      const [r] = await cx.query(
        `INSERT INTO pedidos (codigo_seguimiento, usuario_id, restaurante_id, repartidor_id, conductor_id, direccion_entrega_id, estado,
                              fecha_creacion, fecha_entrega_real, subtotal, costo_envio, descuento_aplicado, total_final,
                              metodo_pago, estado_pago, notas, direccion_origen, tipo_servicio)
         VALUES (?, ?, ?, ?, ?, ?, 'entregado', NOW() - INTERVAL ? DAY, NOW() - INTERVAL ? DAY + INTERVAL 35 MINUTE,
                 ?, ?, 0, ?, ?, 'pagado', ?, ?, 'delivery')`,
        [p.codigo, ana.id, local.id, juan.id, juan.id, dir.insertId, p.hace, p.hace, subtotal, envio, redondear(subtotal + envio), p.metodo, p.notas, local.nombre],
      );
      for (const x of platos) {
        await cx.query(
          "INSERT INTO detalle_pedido (pedido_id, producto_id, cantidad, precio_unitario, nombre_producto_snapshot) VALUES (?, ?, ?, ?, ?)",
          [r.insertId, x.id, x.cantidad, x.precio, x.nombre],
        );
      }
      if (p.resena) {
        await cx.query(
          `INSERT INTO resenas (pedido_id, usuario_id, restaurante_id, repartidor_id, calificacion_restaurante, comentario_restaurante, calificacion_repartidor)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [r.insertId, ana.id, local.id, juan.id, p.resena.local, p.resena.comentario, p.resena.repartidor],
        );
      }
    }

    // 8.1 Un reclamo de Ana en revisión, sobre el primer pedido, para ver el seguimiento en Ayuda.
    await cx.query(
      `INSERT INTO reclamos (usuario_id, pedido_id, motivo, detalle, estado, respuesta)
       SELECT ?, id, 'faltante', ?, 'en_revision', ? FROM pedidos WHERE codigo_seguimiento = ? LIMIT 1`,
      [ana.id, RECLAMO_ANA.detalle, RECLAMO_ANA.respuesta, RECLAMO_ANA.pedido],
    );

    // 9. Calificaciones: el promedio de las reseñas, o 5,0 si no tiene ninguna (el valor inicial).
    await cx.query(
      "UPDATE restaurantes r SET calificacion = COALESCE((SELECT ROUND(AVG(calificacion_restaurante), 1) FROM resenas WHERE restaurante_id = r.id), 5.0)",
    );
    await cx.query(
      `UPDATE repartidores rp SET calificacion_promedio = COALESCE((SELECT ROUND(AVG(calificacion_repartidor), 1) FROM resenas
         WHERE repartidor_id = rp.id AND calificacion_repartidor IS NOT NULL), 5.0)`,
    );

    // Resumen.
    const contar = async (sql) => (await cx.query(sql))[0][0].n;
    console.log("Base de demostración lista:");
    console.log(`  cuentas: ${await contar("SELECT COUNT(*) AS n FROM usuarios")} (cuentas borradas que no eran de la demo: ${sobrantes.length})`);
    console.log(`  pedidos: ${await contar("SELECT COUNT(*) AS n FROM pedidos")} · direcciones: ${await contar("SELECT COUNT(*) AS n FROM direcciones")} · tarjetas: ${await contar("SELECT COUNT(*) AS n FROM metodos_pago")}`);
    console.log(`  favoritos: ${await contar("SELECT COUNT(*) AS n FROM favoritos")} · notificaciones: ${await contar("SELECT COUNT(*) AS n FROM notificaciones")} · reseñas: ${await contar("SELECT COUNT(*) AS n FROM resenas")} · reclamos: ${await contar("SELECT COUNT(*) AS n FROM reclamos")}`);
    console.log("  contraseña de todas las cuentas: Speedy2026 (docs/05_Credenciales.md)");
  } finally {
    await cx.end();
  }
}

if (require.main === module) {
  reiniciar().catch((e) => {
    console.error("No se pudo reiniciar la base de demostración:", e.message);
    process.exit(1);
  });
}

module.exports = { CUENTAS, PEDIDOS, FAVORITOS_ANA, TABLAS_VACIAR, CLAVE_DEMO };
