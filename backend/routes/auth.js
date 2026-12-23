const express = require("express");
const {
  hashPassword,
  requireAuth,
  requireSelf,
  signToken,
  verifyPassword,
} = require("../auth");
const { problemasClave } = require("../reglasClave");
const { crearLimite } = require("../limiteIntentos");

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Login y perfil de usuario. `pool` es el pool de mysql2/promise (inyectable para tests).
// `limite` cuenta los intentos fallidos de login (se puede pasar uno propio en las pruebas).
function createAuthRouter(pool, { limite = crearLimite() } = {}) {
  const router = express.Router();

  router.post("/login", async (req, res) => {
    try {
      const { usuario, password } = req.body || {};
      if (typeof usuario !== "string" || typeof password !== "string" || !usuario || !password) {
        return res
          .status(400)
          .json({ success: false, message: "Datos incompletos" });
      }
      const ip = req.ip || req.socket?.remoteAddress || "?";
      const espera = limite.espera(ip, usuario);
      if (espera > 0) {
        res.set("Retry-After", String(espera));
        return res.status(429).json({
          success: false,
          message: `Demasiados intentos. Vuelve a probar en ${Math.ceil(espera / 60)} min.`,
          espera,
        });
      }

      // Busca por nombre O email y verifica la clave en el servidor (ya no va en el WHERE).
      const [rows] = await pool.query(
        "SELECT * FROM usuarios WHERE nombre = ? OR email = ?",
        [usuario, usuario],
      );

      let user = null;
      let needsUpgrade = false;
      for (const row of rows) {
        const check = await verifyPassword(password, String(row.password));
        if (check.ok) {
          user = row;
          needsUpgrade = check.needsUpgrade;
          break;
        }
      }
      if (!user) {
        limite.fallo(ip, usuario);
        return res
          .status(401)
          .json({ success: false, message: "Usuario o contraseña incorrectos." });
      }

      limite.exito(ip, usuario);

      // Upgrade-on-login: las cuentas en texto plano se re-guardan con bcrypt.
      if (needsUpgrade) {
        await pool.query("UPDATE usuarios SET password = ? WHERE id = ?", [
          await hashPassword(password),
          user.id,
        ]);
      }

      let repartidorInfo = null;
      if (user.rol === "repartidor") {
        const [repRows] = await pool.query(
          "SELECT * FROM repartidores WHERE usuario_id = ?",
          [user.id],
        );
        if (repRows.length > 0) repartidorInfo = repRows[0];
      }

      res.json({
        success: true,
        token: signToken(user),
        user: {
          id: user.id,
          nombre: user.nombre,
          email: user.email,
          rol: user.rol,
          avatar: user.avatar,
          telefono: user.telefono,
        },
        repartidor: repartidorInfo,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Error en el servidor" });
    }
  });

  // Registro de clientes: contraseña de 8 o más caracteres con letras y números, guardada con bcrypt.
  router.post("/registro", async (req, res) => {
    try {
      const { nombre, email, password, telefono } = req.body || {};
      const errores = {};
      if (typeof nombre !== "string" || nombre.trim().length < 2) errores.nombre = "Escribe tu nombre.";
      if (typeof email !== "string" || !CORREO.test(email.trim())) errores.email = "Escribe un correo válido.";
      const problemas = problemasClave(password);
      if (problemas.length) errores.password = problemas[0];
      if (Object.keys(errores).length) {
        return res.status(400).json({ success: false, message: Object.values(errores)[0], errores, problemas });
      }
      const correo = email.trim().toLowerCase();
      const [existe] = await pool.query("SELECT id FROM usuarios WHERE email = ?", [correo]);
      if (existe.length) {
        return res.status(409).json({ success: false, message: "Ya hay una cuenta con ese correo." });
      }
      const [r] = await pool.query(
        "INSERT INTO usuarios (nombre, email, password, telefono, rol) VALUES (?, ?, ?, ?, 'cliente')",
        [nombre.trim(), correo, await hashPassword(password), telefono ? String(telefono).slice(0, 20) : null],
      );
      const user = { id: r.insertId, nombre: nombre.trim(), email: correo, rol: "cliente", avatar: null };
      res.status(201).json({ success: true, token: signToken(user), user, repartidor: null });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Error en el servidor" });
    }
  });

  // Perfil: nunca devuelve la contrasena y solo el propio usuario puede leerlo/editarlo.
  router.get("/usuarios/:id", requireAuth, requireSelf("id"), async (req, res) => {
    try {
      const [rows] = await pool.query(
        "SELECT id, nombre, email, telefono, avatar, rol FROM usuarios WHERE id = ?",
        [req.params.id],
      );
      if (rows.length === 0)
        return res.status(404).json({ error: "Usuario no encontrado" });
      res.json(rows[0]);
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: "Error al obtener usuario" });
    }
  });

  router.put("/usuarios/:id", requireAuth, requireSelf("id"), async (req, res) => {
    try {
      const { nombre, email, password, telefono } = req.body || {};
      if (!nombre || !email) {
        return res
          .status(400)
          .json({ success: false, message: "Nombre y email son obligatorios" });
      }
      // Teléfono opcional: si llega, de 7 a 15 dígitos (se permiten espacios, guiones y un + inicial).
      let tel;
      if (telefono !== undefined) {
        tel = String(telefono ?? "").trim();
        if (tel && !/^\+?[\d\s-]{7,20}$/.test(tel)) {
          return res.status(400).json({ success: false, message: "Escribe un teléfono válido (solo números, de 7 a 15 dígitos)." });
        }
      }
      const campos = ["nombre = ?", "email = ?"];
      const valores = [nombre, email];
      if (tel !== undefined) {
        campos.push("telefono = ?");
        valores.push(tel || null);
      }
      if (password !== undefined && password !== null && password !== "") {
        const problemas = problemasClave(password);
        if (problemas.length) {
          return res.status(400).json({ success: false, message: problemas[0], problemas });
        }
        campos.push("password = ?");
        valores.push(await hashPassword(password));
      }
      // Sin contraseña nueva se conserva la actual.
      await pool.query(`UPDATE usuarios SET ${campos.join(", ")} WHERE id = ?`, [...valores, req.params.id]);
      res.json({ success: true });
    } catch (e) {
      if (e && e.code === "ER_DUP_ENTRY") {
        return res.status(409).json({ success: false, message: "Ese correo ya lo usa otra cuenta." });
      }
      console.error(e);
      res.status(500).json({ error: "Error al actualizar usuario" });
    }
  });

  // Cambio de contraseña: exige la actual, valida la nueva y guarda solo el hash.
  router.put("/usuarios/:id/password", requireAuth, requireSelf("id"), async (req, res) => {
    try {
      const { actual, nueva } = req.body || {};
      if (typeof actual !== "string" || !actual || typeof nueva !== "string" || !nueva) {
        return res.status(400).json({ success: false, message: "Escribe la contraseña actual y la nueva" });
      }
      const problemas = problemasClave(nueva, actual);
      if (problemas.length) {
        return res.status(400).json({ success: false, message: problemas[0], problemas });
      }
      const [rows] = await pool.query("SELECT id, password FROM usuarios WHERE id = ?", [req.params.id]);
      if (rows.length === 0) {
        return res.status(404).json({ success: false, message: "Usuario no encontrado" });
      }
      const check = await verifyPassword(actual, String(rows[0].password));
      if (!check.ok) {
        return res.status(401).json({ success: false, message: "La contraseña actual no es correcta" });
      }
      await pool.query("UPDATE usuarios SET password = ? WHERE id = ?", [await hashPassword(nueva), req.params.id]);
      res.json({ success: true, message: "Contraseña actualizada" });
    } catch (e) {
      console.error(e);
      res.status(500).json({ success: false, message: "Error al cambiar la contraseña" });
    }
  });

  return router;
}

module.exports = { createAuthRouter };
