// backend/routes/leads.js
const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Lead = require('../models/Lead');

// Endpoint seguro para recibir los datos de la landing page
router.post('/cotizar', [
  // 1. CAPA DE SEGURIDAD: Validación y Sanitización estricta de inputs
  body('nombre').notEmpty().withMessage('El nombre es obligatorio').trim().escape(),
  body('telefono').isNumeric().withMessage('El teléfono debe contener solo números').trim().escape(),
  body('correo').isEmail().withMessage('El correo electrónico no es válido').normalizeEmail()
], async (req, res) => {
  
  // Verificar si express-validator encontró errores de hackeo o datos falsos
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    console.log('🔒 Datos sanitizados recibidos en el Backend:', req.body);

    // 2. Crear el documento con el molde de Mongoose
    const nuevoLead = new Lead({
      nombre: req.body.nombre,
      telefono: req.body.telefono,
      correo: req.body.correo,
      fechaEvento: req.body.fechaEvento || null,
      tipoEvento: req.body.tipoEvento || 'interior'
    });

    // 3. Guardar en MongoDB
    await nuevoLead.save();

    // Responder al frontend con éxito
    res.status(201).json({ 
      success: true, 
      message: '¡Conexión exitosa! Datos guardados en MongoDB de forma segura. 🚀🔒' 
    });

  } catch (error) {
    console.error('Error al guardar el lead:', error);
    res.status(500).json({ success: false, message: 'Error interno del servidor.' });
  }
});

module.exports = router;
