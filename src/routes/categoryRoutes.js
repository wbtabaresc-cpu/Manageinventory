const express = require('express');
const router = express.Router();
const {
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory
} = require('../controllers/categoryController');
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

// ADMIN y OP pueden consultar categorías; solo ADMIN crea, edita o desactiva
router.get('/', protect, authorizeRoles('ADMIN', 'OP'), getCategories);
router.post('/', protect, authorizeRoles('ADMIN'), createCategory);
router.put('/:id', protect, authorizeRoles('ADMIN'), updateCategory);
router.delete('/:id', protect, authorizeRoles('ADMIN'), deleteCategory);

module.exports = router;