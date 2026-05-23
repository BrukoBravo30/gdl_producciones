// backend/models/ItemCatalogo.js
const mongoose = require('mongoose');

const itemCatalogoSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true },
  tipo: { type: String, enum: ['producto', 'servicio'], required: true },
  precio: { type: Number, required: true, min: 0 },
  // Las características serán un arreglo de textos (ej. ["Controladora Pioneer", "Audio 2000W"])
  caracteristicas: [{ type: String, trim: true }], 
  imagen_url: { type: String, default: '/default-gear.jpg' },
  activo: { type: Boolean, default: true } // Para ocultar cosas sin borrarlas
}, { timestamps: true });

module.exports = mongoose.model('ItemCatalogo', itemCatalogoSchema);
