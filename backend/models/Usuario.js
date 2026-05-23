// backend/models/Usuario.js
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const usuarioSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true },
  correo: { type: String, required: true, unique: true, trim: true, lowercase: true },
  password: { type: String, required: true },
  rol: { type: String, enum: ['user', 'admin'], default: 'user' }
}, { timestamps: true });

// HOOK DE SEGURIDAD MODERNO (Sin usar callbacks 'next')
usuarioSchema.pre('save', async function() {
  // Si la contraseña no ha sido modificada, simplemente salimos de la función
  if (!this.isModified('password')) return;

  // 1. SALTEADO (Salting): Generamos 12 rondas de ruido aleatorio
  const salt = await bcrypt.genSalt(12);
  
  // 2. HASHING (Cifrado): Mezclamos la contraseña plana con el salt
  this.password = await bcrypt.hash(this.password, salt);
});

// Método utilitario para comparar la contraseña ingresada en el login con el hash de la BD
usuarioSchema.methods.compararPassword = async function(passwordIngresada) {
  return await bcrypt.compare(passwordIngresada, this.password);
};

module.exports = mongoose.model('Usuario', usuarioSchema);
