const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'El correo electrónico es obligatorio'],
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: [true, 'La contraseña es obligatoria'],
      minlength: [6, 'La contraseña debe tener al menos 6 caracteres'],
      select: false // Para no devolver la clave en las consultas normales
    },
    role: {
      type: String,
      enum: ['ADMIN', 'OP'],
      default: 'OP'
    },
    status: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true // Genera createdAt y updatedAt automáticamente
  }
);

// Encriptar la contraseña antes de guardarla en la BD
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Comparar la clave ingresada en el login contra el hash guardado
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);