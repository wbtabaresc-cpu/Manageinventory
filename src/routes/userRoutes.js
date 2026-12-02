const express = require('express');
const router = express.Router();
const {
  createUser,
  getUsers,
  updateUser,
  toggleUserStatus
} = require('../controllers/userController');
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

// Todas las rutas de gestión de usuarios requieren token y rol ADMIN
router.use(protect, authorizeRoles('ADMIN'));

router.post('/', createUser);
router.get('/', getUsers);
router.put('/:id', updateUser);
router.patch('/:id/status', toggleUserStatus);

module.exports = router;