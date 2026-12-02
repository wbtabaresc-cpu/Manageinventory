const User = require('../models/User');

// Crear un nuevo usuario (solo ADMIN)
const createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        ok: false,
        message: 'Nombre, correo y contraseña son obligatorios'
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({
        ok: false,
        message: 'Ya existe un usuario registrado con ese correo'
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'OP',
      status: true
    });

    res.status(201).json({
      ok: true,
      message: 'Usuario creado correctamente',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: 'Error al crear el usuario',
      error: error.message
    });
  }
};

// Listar todos los usuarios
const getUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.status(200).json({
      ok: true,
      total: users.length,
      users
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: 'Error al obtener los usuarios',
      error: error.message
    });
  }
};

// Actualizar datos o rol de un usuario
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, password, role, status } = req.body;

    const user = await User.findById(id).select('+password');
    if (!user) {
      return res.status(404).json({
        ok: false,
        message: 'Usuario no encontrado'
      });
    }

    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email;
    if (role !== undefined) user.role = role;
    if (status !== undefined) user.status = status;
    // Si mandan nueva clave la asignamos para que el hook pre-save la encripte
    if (password) user.password = password;

    await user.save();

    res.status(200).json({
      ok: true,
      message: 'Usuario actualizado correctamente',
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
      message: 'Error al actualizar el usuario',
      error: error.message
    });
  }
};

// Activar o desactivar un usuario sin borrarlo de la BD
const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (id === req.user._id.toString()) {
      return res.status(400).json({
        ok: false,
        message: 'No puedes desactivar tu propio usuario mientras estás conectado'
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        ok: false,
        message: 'Usuario no encontrado'
      });
    }

    user.status = !user.status;
    await user.save();

    res.status(200).json({
      ok: true,
      message: `Usuario ${user.status ? 'activado' : 'desactivado'} correctamente`,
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
      message: 'Error al cambiar el estado del usuario',
      error: error.message
    });
  }
};

module.exports = {
  createUser,
  getUsers,
  updateUser,
  toggleUserStatus
};