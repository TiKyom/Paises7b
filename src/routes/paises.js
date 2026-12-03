const express = require('express');
const db = require('../db');

const router = express.Router();
const columnas = ['nombre', 'capital', 'continente', 'poblacion'];

function validarId(id) {
  return /^\d+$/.test(id) && Number(id) > 0;
}

function validarPais(body, parcial = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'El cuerpo de la solicitud debe ser un objeto JSON.';
  }

  const campos = Object.keys(body);
  const desconocidos = campos.filter((campo) => !columnas.includes(campo));
  if (desconocidos.length) {
    return `Campos no permitidos: ${desconocidos.join(', ')}.`;
  }
  if (parcial && campos.length === 0) {
    return 'Debe enviar al menos un campo para actualizar.';
  }
  if (!parcial && (typeof body.nombre !== 'string' || body.nombre.trim() === '')) {
    return 'El campo nombre es obligatorio y debe ser texto.';
  }
  if (parcial && Object.hasOwn(body, 'nombre') && (typeof body.nombre !== 'string' || body.nombre.trim() === '')) {
    return 'El campo nombre debe ser texto no vacío.';
  }

  for (const campo of ['capital', 'continente']) {
    if (Object.hasOwn(body, campo) && body[campo] !== null && typeof body[campo] !== 'string') {
      return `El campo ${campo} debe ser texto o null.`;
    }
  }
  if (Object.hasOwn(body, 'poblacion') && body.poblacion !== null &&
      (!Number.isSafeInteger(body.poblacion) || body.poblacion < 0)) {
    return 'El campo poblacion debe ser un entero no negativo o null.';
  }

  return null;
}

function valoresNormalizados(body) {
  return Object.fromEntries(
    Object.entries(body).map(([campo, valor]) => [
      campo,
      campo === 'nombre' && typeof valor === 'string' ? valor.trim() : valor,
    ]),
  );
}

// GET /api/paises - listar todos los países
router.get('/', async (_req, res, next) => {
  try {
    const [paises] = await db.execute(
      'SELECT id, nombre, capital, continente, poblacion, created_at, updated_at FROM paises ORDER BY nombre',
    );
    res.json(paises);
  } catch (error) {
    next(error);
  }
});

// GET /api/paises/:id - consultar un país
router.get('/:id', async (req, res, next) => {
  if (!validarId(req.params.id)) {
    return res.status(400).json({ error: 'El id debe ser un entero positivo.' });
  }
  try {
    const [rows] = await db.execute(
      'SELECT id, nombre, capital, continente, poblacion, created_at, updated_at FROM paises WHERE id = ?',
      [Number(req.params.id)],
    );
    if (rows.length === 0) return res.status(404).json({ error: 'País no encontrado.' });
    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
});

// POST /api/paises - crear un país
router.post('/', async (req, res, next) => {
  const errorValidacion = validarPais(req.body);
  if (errorValidacion) return res.status(400).json({ error: errorValidacion });

  const pais = valoresNormalizados(req.body);
  try {
    const [resultado] = await db.execute(
      'INSERT INTO paises (nombre, capital, continente, poblacion) VALUES (?, ?, ?, ?)',
      [pais.nombre, pais.capital ?? null, pais.continente ?? null, pais.poblacion ?? null],
    );
    const [rows] = await db.execute(
      'SELECT id, nombre, capital, continente, poblacion, created_at, updated_at FROM paises WHERE id = ?',
      [resultado.insertId],
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    next(error);
  }
});

// PUT /api/paises/:id - actualizar un país (acepta actualización parcial)
router.put('/:id', async (req, res, next) => {
  if (!validarId(req.params.id)) {
    return res.status(400).json({ error: 'El id debe ser un entero positivo.' });
  }
  const errorValidacion = validarPais(req.body, true);
  if (errorValidacion) return res.status(400).json({ error: errorValidacion });

  const pais = valoresNormalizados(req.body);
  const campos = Object.keys(pais);
  try {
    const [resultado] = await db.execute(
      `UPDATE paises SET ${campos.map((campo) => `\`${campo}\` = ?`).join(', ')} WHERE id = ?`,
      [...campos.map((campo) => pais[campo]), Number(req.params.id)],
    );
    if (resultado.affectedRows === 0) {
      const [rows] = await db.execute('SELECT id FROM paises WHERE id = ?', [Number(req.params.id)]);
      if (rows.length === 0) return res.status(404).json({ error: 'País no encontrado.' });
    }
    const [rows] = await db.execute(
      'SELECT id, nombre, capital, continente, poblacion, created_at, updated_at FROM paises WHERE id = ?',
      [Number(req.params.id)],
    );
    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/paises/:id - eliminar un país
router.delete('/:id', async (req, res, next) => {
  if (!validarId(req.params.id)) {
    return res.status(400).json({ error: 'El id debe ser un entero positivo.' });
  }
  try {
    const [resultado] = await db.execute('DELETE FROM paises WHERE id = ?', [Number(req.params.id)]);
    if (resultado.affectedRows === 0) return res.status(404).json({ error: 'País no encontrado.' });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

module.exports = router;
