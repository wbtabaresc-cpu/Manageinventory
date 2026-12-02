const express = require('express');
const router = express.Router();
const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

// ADMIN y OP pueden consultar productos; solo ADMIN crea, edita o elimina
router.get('/', protect, authorizeRoles('ADMIN', 'OP'), getProducts);
router.get('/:id', protect, authorizeRoles('ADMIN', 'OP'), getProductById);
router.post('/', protect, authorizeRoles('ADMIN'), createProduct);
router.put('/:id', protect, authorizeRoles('ADMIN'), updateProduct);
router.delete('/:id', protect, authorizeRoles('ADMIN'), deleteProduct);

module.exports = router;