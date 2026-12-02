const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      required: [true, 'El SKU es obligatorio'],
      unique: true,
      uppercase: true,
      trim: true
    },
    name: {
      type: String,
      required: [true, 'El nombre del producto es obligatorio'],
      trim: true
    },
    description: {
      type: String,
      trim: true,
      default: ''
    },
    // Referencias a las colecciones de categorías y ubicaciones
    categoryID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'La categoría es obligatoria']
    },
    locationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Location',
      required: [true, 'La ubicación es obligatoria']
    },
    stock: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'El stock no puede ser negativo']
    },
    minStock: {
      type: Number,
      required: true,
      default: 5,
      min: [0, 'El stock mínimo no puede ser negativo']
    },
    unit: {
      type: String,
      uppercase: true,
      trim: true,
      default: 'UNIDAD'
    }
  },
  {
    timestamps: true // Mantiene updatedAt y createdAt
  }
);

module.exports = mongoose.model('Product', productSchema);