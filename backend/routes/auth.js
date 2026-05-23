// backend/routes/auth.js
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const Usuario = require('../models/Usuario');

// --- 1. REGISTRO DE USUARIOS ---
router.post('/registro', [
  body('nombre').notEmpty().escape(),
  body('correo').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }).withMessage('La contraseña debe tener al menos 8 caracteres')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const { nombre, correo, password, rol } = req.body;

    // Verificar si el correo ya existe
    let usuario = await Usuario.findOne({ correo });
    if (usuario) return res.status(400).json({ msg: 'El usuario ya existe' });

    // Crear el usuario (Mongoose y bcrypt encriptarán la contraseña automáticamente)
    usuario = new Usuario({ nombre, correo, password, rol });
    await usuario.save();

    res.status(201).json({ msg: 'Usuario registrado con éxito. Ya puedes iniciar sesión.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
});

// --- 2. INICIO DE SESIÓN ---
router.post('/login', [
  body('correo').isEmail().normalizeEmail(),
  body('password').exists()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const { correo, password } = req.body;

    // 1. Buscar al usuario
    const usuario = await Usuario.findOne({ correo });
    if (!usuario) return res.status(400).json({ msg: 'Credenciales inválidas' }); // Mensaje genérico por seguridad

    // 2. Verificar la contraseña usando el método que creamos en el modelo
    const passwordValida = await usuario.compararPassword(password);
    if (!passwordValida) return res.status(400).json({ msg: 'Credenciales inválidas' });

    // 3. Generar el JWT (JSON Web Token)
    const payload = {
      usuario: { id: usuario.id, rol: usuario.rol }
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '8h' });

    // 4. Enviar el token en una Cookie Segura HttpOnly
    res.cookie('token', token, {
      httpOnly: true, // Inaccesible por JavaScript en el frontend (Protección XSS)
      secure: process.env.NODE_ENV === 'production', // Solo viaja por HTTPS en producción
      sameSite: 'lax', // Protección CSRF
      maxAge: 8 * 60 * 60 * 1000 // 8 horas
    });

    res.json({ 
      msg: 'Login exitoso', 
      usuario: { nombre: usuario.nombre, rol: usuario.rol } 
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
});

module.exports = router;
