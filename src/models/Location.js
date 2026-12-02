const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema(
  {
    zone: {
      type: String,
      required: [true, 'La zona es obligatoria'],
      trim: true
    },
    aisleOrShelf: {
      type: String,
      required: [true, 'El pasillo o estantería es obligatorio'],
      trim: true
    },
    description: {
      type: String,
      trim: true,
      default: ''
    },
    status: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Evitar que se repita exactamente la misma estantería dentro de la misma zona
locationSchema.index({ zone: 1, aisleOrShelf: 1 }, { unique: true });

module.exports = mongoose.model('Location', locationSchema);