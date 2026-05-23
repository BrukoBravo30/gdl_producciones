// backend/routes/catalogo.js
const express = require('express');
const router = express.Router();
const ItemCatalogo = require('../models/ItemCatalogo');

// GET /api/catalogo -> Endpoint público para la Landing Page
router.get('/', async (req, res) => {
  try {
    // Buscamos únicamente los elementos activos y los ordenamos por tipo
    const items = await ItemCatalogo.find({ activo: true }).sort({ tipo: 1, nombre: 1 });
    res.json({ success: true, items });
  } catch (error) {
    res.status(500).json({ success: false, msg: 'Error al obtener el catálogo' });
  }
});

module.exports = router;
