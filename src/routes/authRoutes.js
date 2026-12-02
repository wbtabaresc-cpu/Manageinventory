const express = require('express');
const router = express.Router();
const { setupAdmin, login, getProfile } = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');

// Rutas públicas de autenticación
router.post('/setup-admin', setupAdmin);
router.post('/login', login);

// Ruta protegida para verificar que el token JWT funciona
router.get('/profile', protect, getProfile);

module.exports = router;