const mongoose = require('mongoose');

const movementSchema = new mongoose.Schema(
  {
    // Referencias al producto afectado y al usuario que registra el movimiento
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'El producto es obligatorio']
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'El usuario es obligatorio']
    },
    type: {
      type: String,
      enum: ['IN', 'OUT'],
      required: [true, 'El tipo de movimiento (IN o OUT) es obligatorio']
    },
    quantity: {
      type: Number,
      required: [true, 'La cantidad es obligatoria'],
      min: [1, 'La cantidad debe ser mayor a 0']
    },
    // Trazabilidad del Kardex: cómo estaba el stock antes y cómo quedó después
    previousStock: {
      type: Number,
      required: true,
      min: 0
    },
    newStock: {
      type: Number,
      required: true,
      min: 0
    },
    reason: {
      type: String,
      trim: true,
      default: ''
    },
    date: {
      type: Date,
      default: Date.now
    }
  }
);

module.exports = mongoose.model('Movement', movementSchema);