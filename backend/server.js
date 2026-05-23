
// backend/server.js
const cookieParser = require('cookie-parser');
const authRoutes = require('./routes/auth');
const express = require('express');
const dotenv = require('dotenv');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const leadRoutes = require('./routes/leads'); 
// 1. Cargar variables de entorno
dotenv.config();

// 2. Conectar a la base de datos
connectDB();

const app = express();
// cookieParser
app.use(cookieParser());
// --- INICIO DE CAPA DE SEGURIDAD ---

// Helmet: Oculta cabeceras de Express y configura políticas de seguridad HTTP (X-Frame-Options, HSTS, etc.)
app.use(helmet());

// CORS: Define qué dominios pueden consumir esta API. Solo permitimos a tu frontend en Next.js.
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body Parser: Parsea JSON pero con un límite de 10kb para evitar ataques de denegación de servicio (DoS) por payloads gigantes.
app.use(express.json({ limit: '10kb' }));



// Rate Limiting: Limita las peticiones repetitivas (Protección contra fuerza bruta en login o spam en el formulario).
const limiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutos
  max: 100, // Máximo 100 peticiones por IP en esa ventana
  message: 'Demasiadas peticiones desde esta IP, por favor intenta más tarde.'
});
app.use('/api', limiter);

// --- FIN DE CAPA DE SEGURIDAD ---

app.use(express.json({ limit: '10kb' }));

app.use('/api/leads', leadRoutes);
// Ruta base para comprobar que funciona
app.get('/', (req, res) => {
  res.send('API de GDL Producciones funcionando y segura 🔒');
});

app.use('/api/auth',authRoutes);
app.use('/api/admin', require('./routes/admin'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/catalogo', require('./routes/catalogo'));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
// Arranque del servidor
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en modo ${process.env.NODE_ENV || 'desarrollo'} en el puerto ${PORT}`);
});
