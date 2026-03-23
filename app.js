require('dotenv').config();
const express = require('express');
const sql = require('mssql');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

const app = express();
app.use(express.json());

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Hoteles',
      version: '1.0.0',
      description: 'CRUD de Clientes con Stored Procedures',
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 3000}`,
      },
    ],
  },
  apis: ['./app.js'],
};

const swaggerDocs = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

const dbConfig = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  port: parseInt(process.env.DB_PORT),
  database: process.env.DB_DATABASE,
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
};

/**
 * @openapi
 * /api/clientes:
 *   get:
 *     summary: Obtener todos los clientes
 *     responses:
 *       200:
 *         description: Arreglo de clientes
 */
app.get('/api/clientes', async (req, res) => {
  try {
    let pool = await sql.connect(dbConfig);
    let result = await pool.request().execute('sp_GetClientes');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @openapi
 * /api/clientes:
 *   post:
 *     summary: Crear un cliente
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *               apellido:
 *                 type: string
 *               telefono:
 *                 type: string
 *               correo:
 *                 type: string
 *     responses:
 *       201:
 *         description: Cliente creado
 */
app.post('/api/clientes', async (req, res) => {
  const { nombre, apellido, telefono, correo } = req.body;
  try {
    let pool = await sql.connect(dbConfig);
    await pool.request()
      .input('Nombre', sql.VarChar, nombre)
      .input('Apellido', sql.VarChar, apellido)
      .input('Telefono', sql.VarChar, telefono)
      .input('Correo', sql.VarChar, correo)
      .execute('sp_InsertarCliente');

    res.status(201).json({ mensaje: 'Cliente creado con éxito' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @openapi
 * /api/clientes/{id}:
 *   put:
 *     summary: Actualizar un cliente
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *               apellido:
 *                 type: string
 *               telefono:
 *                 type: string
 *               correo:
 *                 type: string
 *     responses:
 *       200:
 *         description: Cliente actualizado
 */
app.put('/api/clientes/:id', async (req, res) => {
  const { nombre, apellido, telefono, correo } = req.body;
  try {
    let pool = await sql.connect(dbConfig);
    await pool.request()
      .input('IdCliente', sql.Int, req.params.id)
      .input('Nombre', sql.VarChar, nombre)
      .input('Apellido', sql.VarChar, apellido)
      .input('Telefono', sql.VarChar, telefono)
      .input('Correo', sql.VarChar, correo)
      .execute('sp_ActualizarCliente');

    res.json({ mensaje: 'Cliente actualizado correctamente' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @openapi
 * /api/clientes/{id}:
 *   delete:
 *     summary: Eliminar un cliente
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Cliente eliminado
 */
app.delete('/api/clientes/:id', async (req, res) => {
  try {
    let pool = await sql.connect(dbConfig);
    await pool.request()
      .input('IdCliente', sql.Int, req.params.id)
      .execute('sp_EliminarCliente');

    res.json({ mensaje: 'Cliente eliminado con éxito' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor en puerto ${PORT}`);
  console.log(`Swagger en http://localhost:${PORT}/api-docs`);
});