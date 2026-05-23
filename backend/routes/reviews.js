// backend/routes/reviews.js
const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Event = require('../models/Event');
const Review = require('../models/Review');

// 1. PUBLICO: Obtener reseñas aprobadas y destacadas
router.get('/public', async (req, res) => {
  try {
    const { featured } = req.query;
    const filter = { approved: true };
    if (featured === 'true') filter.featured = true;

    const reviews = await Review.find(filter)
      .populate('event_id', 'event_type city')
      .sort({ createdAt: -1 });
    
    // Estadísticas
    const stats = await Review.aggregate([
      { $match: { approved: true } },
      { $group: { _id: null, avgRating: { $avg: '$rating' }, total: { $sum: 1 } } }
    ]);

    res.json({ success: true, reviews, stats: stats[0] || { avgRating: 5, total: 0 } });
  } catch (error) {
    res.status(500).json({ success: false });
  }
});

// 2. VERIFICACIÓN DEL TOKEN PRIVADO
router.get('/verify/:token', async (req, res) => {
  const event = await Event.findOne({ review_token: req.params.token });
  
  if (!event) return res.status(404).json({ valid: false, msg: 'Enlace inválido o inexistente.' });
  if (event.review_submitted) return res.status(400).json({ valid: false, msg: 'Esta reseña ya fue enviada.' });
  if (new Date() > event.review_token_expires) return res.status(400).json({ valid: false, msg: 'El enlace ha expirado.' });

  res.json({ valid: true, event });
});

// 3. ENVIAR RESEÑA (Solo con token válido)
router.post('/submit/:token', [
  body('rating').isInt({ min: 1, max: 5 }),
  body('comment').isLength({ max: 300 }).escape(),
  body('client_display_name').trim().escape()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const event = await Event.findOne({ review_token: req.params.token });
    if (!event || event.review_submitted) throw new Error('Token inválido');

    const review = new Review({
      event_id: event._id,
      rating: req.body.rating,
      comment: req.body.comment,
      client_display_name: req.body.client_display_name,
      approved: false // Moderación estricta
    });

    await review.save();
    
    // Invalidar token
    event.review_submitted = true;
    await event.save();

    res.status(201).json({ success: true, msg: 'Reseña enviada a moderación.' });
  } catch (error) {
    res.status(400).json({ success: false, msg: error.message });
  }
});

module.exports = router;
