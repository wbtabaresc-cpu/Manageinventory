const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Generar token JWT con el id y el rol del usuario
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: '8h'
  });
};

// Crear el primer usuario ADMIN (solo funciona si aún no hay ninguno en la BD)
const setupAdmin = async (req, res) => {
  try {
    const adminExists = await User.findOne({ role: 'ADMIN' });
    if (adminExists) {
      return res.status(400).json({
        ok: false,
        message: 'Ya existe un administrador registrado en el sistema'
      });
    }

    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        ok: false,
        message: 'Todos los campos son obligatorios'
      });
    }

    const admin = await User.create({
      name,
      email,
      password,
      role: 'ADMIN',
      status: true
    });

    res.status(201).json({
      ok: true,
      message: 'Administrador inicial creado correctamente',
      token: generateToken(admin._id, admin.role),
      user: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        status: admin.status
      }
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: 'Error al crear el administrador inicial',
      error: error.message
    });
  }
};

// Inicio de sesión para ADMIN y OP
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        ok: false,
        message: 'Ingresa correo electrónico y contraseña'
      });
    }

    // Traemos el campo password explícitamente porque en el modelo tiene select: false
    const user = await User.findOne({ email }).select('+password');

    if (!user || !user.status) {
      return res.status(401).json({
        ok: false,
        message: 'Credenciales inválidas o usuario inactivo'
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        ok: false,
        message: 'Credenciales inválidas'
      });
    }

    res.status(200).json({
      ok: true,
      message: 'Inicio de sesión exitoso',
      token: generateToken(user._id, user.role),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status
      }
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: 'Error al iniciar sesión',
      error: error.message
    });
  }
};

// Obtener datos del usuario autenticado mediante su token
const getProfile = async (req, res) => {
  res.status(200).json({
    ok: true,
    user: req.user
  });
};

module.exports = {
  setupAdmin,
  login,
  getProfile
};