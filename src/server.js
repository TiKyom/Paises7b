require('dotenv').config();

const express = require('express');
const db = require('./db');
const paisesRouter = require('./routes/paises');

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(express.json({ limit: '100kb' }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/paises', paisesRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada.' });
});

app.use((error, _req, res, _next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El JSON enviado no es válido.' });
  }
  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'Ya existe un país con ese nombre.' });
  }
  console.error(error);
  res.status(500).json({ error: 'Error interno del servidor.' });
});

async function iniciarServidor() {
  try {
    await db.query('SELECT 1');
    app.listen(port, () => {
      console.log(`API lista en http://localhost:${port}`);
    });
  } catch (error) {
    console.error('No se pudo conectar a MySQL. Revise las variables DB_* del archivo .env.', error.message);
    process.exitCode = 1;
    await db.end();
  }
}

iniciarServidor();
