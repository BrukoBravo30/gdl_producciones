 // backend/models/Event.js
const mongoose = require('mongoose');
const crypto = require('crypto');

const eventSchema = new mongoose.Schema({
  client_name: { type: String, required: true },
  client_email: { type: String, required: true },
  event_type: { type: String, enum: ['boda', 'xv', 'corporativo', 'club', 'otro'], required: true },
  city: { type: String, required: true },
  event_date: { type: Date, required: true },
  status: { type: String, enum: ['pendiente', 'completado', 'cancelado'], default: 'pendiente' },
  review_token: { type: String, unique: true, sparse: true },
  review_token_expires: { type: Date },
  review_submitted: { type: Boolean, default: false }
}, { timestamps: true });

// Generar token automáticamente al completar evento
eventSchema.pre('save', async function() {
  if (this.isModified('status') && this.status === 'completado' && !this.review_token) {
    this.review_token = crypto.randomBytes(20).toString('hex');
    this.review_token_expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 días
  }
});

module.exports = mongoose.model('Event', eventSchema);
