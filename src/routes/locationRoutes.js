const express = require('express');
const router = express.Router();
const {
  createLocation,
  getLocations,
  updateLocation,
  deleteLocation
} = require('../controllers/locationController');
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

// ADMIN y OP pueden consultar ubicaciones; solo ADMIN crea, edita o desactiva
router.get('/', protect, authorizeRoles('ADMIN', 'OP'), getLocations);
router.post('/', protect, authorizeRoles('ADMIN'), createLocation);
router.put('/:id', protect, authorizeRoles('ADMIN'), updateLocation);
router.delete('/:id', protect, authorizeRoles('ADMIN'), deleteLocation);

module.exports = router;