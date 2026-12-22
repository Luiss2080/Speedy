const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
require("dotenv").config();
const { createAuthRouter } = require("./routes/auth");
const { createPedidosRepartidorRouter } = require("./routes/pedidosRepartidor");
const { createCuentaRouter } = require("./routes/cuenta");
const { createPedidosRouter } = require("./routes/pedidos");
const { createResenasRouter } = require("./routes/resenas");
const { createPanelRestauranteRouter } = require("./routes/panelRestaurante");
const { getJwtSecret } = require("./auth");

getJwtSecret(); // falla al arrancar en produccion si falta JWT_SECRET

const app = express();
const PORT = process.env.PORT || 3000;

// CORS: lista de origenes web permitidos (CORS_ORIGINS, separados por comas). Las apps nativas
// no envian cabecera Origin y no se ven afectadas.
const allowedOrigins = (
  process.env.CORS_ORIGINS || "http://localhost:8081,http://localhost:19006"
)
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);
app.use(
  cors({
    origin: (origin, cb) =>
      !origin || allowedOrigins.includes(origin)
        ? cb(null, true)
        : cb(new Error("Origen no permitido por CORS")),
  }),
);
app.use(express.json());

// Database Connection Pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "Speedy",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Test Connection
pool
  .getConnection()
  .then((conn) => {
    console.log("✅ Conectado a la base de datos MySQL: Speedy");
    conn.release();
  })
  .catch((err) => {
    console.error("❌ Error conectando a MySQL:", err);
  });

// --- ROUTES ---

// 1. Categorías
app.get("/api/categorias", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM categorias");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Restaurantes
app.get("/api/restaurantes", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM restaurantes");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Productos (Todos o por Restaurante)
app.get("/api/productos", async (req, res) => {
  try {
    const { restaurante_id } = req.query;
    let query = "SELECT * FROM productos";
    let params = [];

    if (restaurante_id) {
      query += " WHERE restaurante_id = ?";
      params.push(restaurante_id);
    }

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3.1 Producto Individual (Con Opciones/Extras Reales)
app.get("/api/productos/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Get Product
    const [rows] = await pool.query("SELECT * FROM productos WHERE id = ?", [
      id,
    ]);
    if (rows.length === 0)
      return res.status(404).json({ error: "Producto no encontrado" });
    const producto = rows[0];

    // 2. Get Options/Extras Groups
    const [grupos] = await pool.query(
      "SELECT * FROM grupos_opciones WHERE producto_id = ?",
      [id],
    );

    // 3. Get Options Values for each group
    // Note: In production doing N+1 queries is bad, but fine for detail view of 1 product.
    const extrasDisponibles = [];

    for (const grupo of grupos) {
      const [opciones] = await pool.query(
        "SELECT * FROM opciones_producto WHERE grupo_id = ?",
        [grupo.id],
      );

      // Add to flat list for compatibility with current Frontend (ProductVista) which expects flat extras
      // OR redesign frontend to handle groups.
      // For NOW: Flatten them so they appear as "Extras".
      for (const op of opciones) {
        extrasDisponibles.push({
          id: op.id.toString(), // Frontend expects string id
          nombre: `${grupo.nombre}: ${op.nombre}`, // Contextualize name "Salsa: BBQ"
          precio: parseFloat(op.precio_extra),
          grupo_id: grupo.id,
          tipo: grupo.tipo_seleccion,
        });
      }
    }

    res.json({ ...producto, extrasDisponibles });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



// --- USUARIOS / LOGIN: ver routes/auth.js ---
app.use("/api", createAuthRouter(pool));
app.use("/api", createPedidosRepartidorRouter(pool));
app.use("/api", createCuentaRouter(pool));
app.use("/api", createPedidosRouter(pool));
app.use("/api", createResenasRouter(pool));
app.use("/api", createPanelRestauranteRouter(pool));


// 5.8. Validar Cupon
app.post("/api/cupones/validar", async (req, res) => {
  try {
    const { codigo } = req.body;
    // DEMO: cupones fijos en codigo (WELCOME20, ENVIOFREE, SPEEDY5); no lee la tabla `cupones`.
    // Ver README ("Lo que todavia no existe").
    const cupones = {
      WELCOME20: {
        descuento: 20,
        tipo: "porcentaje",
        descripcion: "20% Descuento Bienvenida",
      },
      ENVIOFREE: {
        descuento: 100,
        tipo: "envio_gratis",
        descripcion: "Envío Gratis",
      },
      SPEEDY5: { descuento: 5, tipo: "monto_fijo", descripcion: "$5.00 OFF" },
    };

    if (cupones[codigo]) {
      res.json({ success: true, ...cupones[codigo] });
    } else {
      res
        .status(404)
        .json({ success: false, message: "Cupón no válido o expirado" });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start Server
if (require.main === module) {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Servidor backend corriendo en http://localhost:${PORT}`);
    console.log(`Available on your network IP as well.`);
  });
}

module.exports = { app, pool };
