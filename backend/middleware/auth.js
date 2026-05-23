// backend/middleware/auth.js
const jwt = require('jsonwebtoken');

// Middleware para verificar si hay sesión activa
const verificarToken = (req, res, next) => {
  // Leemos la cookie
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ msg: 'No hay token, autorización denegada' });

  try {
    // Desencriptar el token para ver quién es
    const cifrado = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = cifrado.usuario; // Guardamos los datos del usuario en la petición
    next();
  } catch (error) {
    res.status(401).json({ msg: 'Token no válido' });
  }
};

// Middleware para verificar si es administrador
const esAdmin = (req, res, next) => {
  if (req.usuario.rol !== 'admin') {
    return res.status(403).json({ msg: 'Acceso denegado. Se requieren privilegios de Administrador.' });
  }
  next();
};

module.exports = { verificarToken, esAdmin };
