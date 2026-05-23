// backend/models/Lead.js
const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true },
  telefono: { type: String, required: true, trim: true },
  correo: { type: String, required: true, trim: true, lowercase: true },
  fechaEvento: { type: Date },
  tipoEvento: { type: String, enum: ['interior', 'exterior'] },
  estado: { type: String, enum: ['nuevo', 'contactado', 'contratado'], default: 'nuevo' }
}, { timestamps: true });

module.exports = mongoose.model('Lead', leadSchema);
