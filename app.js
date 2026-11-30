require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Pool de conexiones a MySQL (se crea bajo demanda y se reutiliza)
let pool = null;

function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      allowPublicKeyRetrieval: true,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });
  }
  return pool;
}

// Comprobación de salud y de la base de datos
app.get('/api/salud', async (req, res) => {
  try {
    const [rows] = await getPool().query('SELECT 1 AS ok');
    res.json({ estado: 'ok', baseDatos: rows[0].ok === 1 });
  } catch (error) {
    res.status(500).json({ estado: 'error', detalle: error.message });
  }
});

// GET /api/productos  -> listar todos
app.get('/api/productos', async (req, res) => {
  try {
    const [rows] = await getPool().query(
      'SELECT id, nombre, precio, stock FROM productos ORDER BY id'
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al listar productos', detalle: error.message });
  }
});

// GET /api/productos/:id -> obtener uno
app.get('/api/productos/:id', async (req, res) => {
  try {
    const [rows] = await getPool().query(
      'SELECT id, nombre, precio, stock FROM productos WHERE id = ?',
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener producto', detalle: error.message });
  }
});

// POST /api/productos -> crear
app.post('/api/productos', async (req, res) => {
  try {
    const { nombre, precio, stock } = req.body;
    if (!nombre || precio === undefined || stock === undefined) {
      return res.status(400).json({ mensaje: 'nombre, precio y stock son obligatorios' });
    }
    const [result] = await getPool().query(
      'INSERT INTO productos (nombre, precio, stock) VALUES (?, ?, ?)',
      [nombre, Number(precio), Number(stock)]
    );
    const [nuevo] = await getPool().query(
      'SELECT id, nombre, precio, stock FROM productos WHERE id = ?',
      [result.insertId]
    );
    res.status(201).json(nuevo[0]);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al crear producto', detalle: error.message });
  }
});

// PUT /api/productos/:id -> actualizar
app.put('/api/productos/:id', async (req, res) => {
  try {
    const { nombre, precio, stock } = req.body;
    const [result] = await getPool().query(
      'UPDATE productos SET nombre = ?, precio = ?, stock = ? WHERE id = ?',
      [nombre, Number(precio), Number(stock), req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }
    const [actualizado] = await getPool().query(
      'SELECT id, nombre, precio, stock FROM productos WHERE id = ?',
      [req.params.id]
    );
    res.json(actualizado[0]);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar producto', detalle: error.message });
  }
});

// DELETE /api/productos/:id -> eliminar
app.delete('/api/productos/:id', async (req, res) => {
  try {
    const [result] = await getPool().query('DELETE FROM productos WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar producto', detalle: error.message });
  }
});

// Ruta raíz con info de la API
app.get('/', (req, res) => {
  res.json({
    mensaje: 'API Inventario desplegada en Ubuntu',
    endpoints: ['GET /api/productos', 'POST /api/productos', 'PUT /api/productos/:id', 'DELETE /api/productos/:id']
  });
});

// Escucha en 0.0.0.0 para aceptar conexiones desde Windows y Android
app.listen(process.env.PORT || 3000, '0.0.0.0', () => {
  console.log('API ejecutándose correctamente en el puerto ' + (process.env.PORT || 3000));
  console.log('Escuchando en 0.0.0.0 (todas las interfaces)');
  console.log('Base de datos: ' + process.env.DB_NAME + ' @ ' + process.env.DB_HOST);
});
