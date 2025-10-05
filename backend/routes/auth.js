const express = require('express');
const rateLimit = require('express-rate-limit');
const { login, getCurrentUser, logout } = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Rate limiting pour les tentatives de connexion
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 tentatives max
  message: {
    error: 'Trop de tentatives de connexion, réessayez dans 15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Routes publiques
router.post('/login', loginLimiter, login);

// Routes protégées
router.get('/me', authenticateToken, getCurrentUser);
router.post('/logout', authenticateToken, logout);

// Route de test
router.get('/test', (req, res) => {
  res.json({
    message: 'API d\'authentification fonctionnelle',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;