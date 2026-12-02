const express = require('express');
const router = express.Router();
const {
  createMovement,
  getMovements
} = require('../controllers/movementController');
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

// Tanto ADMIN como OP pueden registrar entradas/salidas y consultar el Kardex
router.post('/', protect, authorizeRoles('ADMIN', 'OP'), createMovement);
router.get('/', protect, authorizeRoles('ADMIN', 'OP'), getMovements);

module.exports = router;