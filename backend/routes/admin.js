// backend/routes/admin.js
const express = require('express');
const router = express.Router();
const { verificarToken, esAdmin } = require('../middleware/auth');
const Event = require('../models/Event');
const Review = require('../models/Review');
const ItemCatalogo = require('../models/ItemCatalogo');

// 🔥 CONFIGURACIÓN DE MULTER PARA IMÁGENES
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Nos aseguramos de que la carpeta exista en el servidor
if (!fs.existsSync('./uploads')) {
  fs.mkdirSync('./uploads');
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/'); // Se guardarán en backend/uploads/
  },
  filename: function (req, file, cb) {
    const sufijoUnico = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, sufijoUnico + path.extname(file.originalname)); // Ej: 1716432000-123456.jpg
  }
});

const upload = multer({ storage: storage });

router.use(verificarToken, esAdmin);

// --- GESTIÓN DEL CATÁLOGO CON COMPATIBILIDAD PARA FOTOS ---

router.get('/catalogo', async (req, res) => {
  const items = await ItemCatalogo.find().sort({ tipo: 1, nombre: 1 });
  res.json({ success: true, items });
});

// Crear ítem procesando la foto del celular
router.post('/catalogo', upload.single('imagen'), async (req, res) => {
  try {
    const datos = { ...req.body };
    
    // Si el usuario subió un archivo, construimos su URL local
    if (req.file) {
      datos.imagen_url = `http://localhost:5000/uploads/${req.file.filename}`;
    }

    // Como FormData envía todo como texto, convertimos las características de nuevo a Array
    if (typeof datos.caracteristicas === 'string') {
      datos.caracteristicas = datos.caracteristicas.split(',').map(c => c.trim());
    }
    
    datos.precio = Number(datos.precio);

    const nuevoItem = new ItemCatalogo(datos);
    await nuevoItem.save();
    res.status(201).json({ success: true, item: nuevoItem });
  } catch (error) {
    res.status(400).json({ success: false, msg: error.message });
  }
});

// Editar ítem procesando opcionalmente una nueva foto
router.put('/catalogo/:id', upload.single('imagen'), async (req, res) => {
  try {
    const datos = { ...req.body };

    if (req.file) {
      datos.imagen_url = `http://localhost:5000/uploads/${req.file.filename}`;
    }

    if (typeof datos.caracteristicas === 'string') {
      datos.caracteristicas = datos.caracteristicas.split(',').map(c => c.trim());
    }
    
    datos.precio = Number(datos.precio);

    const itemActualizado = await ItemCatalogo.findByIdAndUpdate(req.params.id, datos, { new: true });
    res.json({ success: true, item: itemActualizado });
  } catch (error) {
    res.status(400).json({ success: false, msg: error.message });
  }
});

router.delete('/catalogo/:id', async (req, res) => {
  await ItemCatalogo.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

module.exports = router;
