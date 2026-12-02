const Category = require('../models/Category');

// Crear una nueva categoría
const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({
        ok: false,
        message: 'El nombre de la categoría es obligatorio'
      });
    }

    const exists = await Category.findOne({ name: name.trim() });
    if (exists) {
      return res.status(400).json({
        ok: false,
        message: 'Ya existe una categoría con ese nombre'
      });
    }

    const category = await Category.create({
      name,
      description,
      status: true
    });

    res.status(201).json({
      ok: true,
      message: 'Categoría creada correctamente',
      category
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: 'Error al crear la categoría',
      error: error.message
    });
  }
};

// Obtener todas las categorías
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.status(200).json({
      ok: true,
      total: categories.length,
      categories
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: 'Error al obtener las categorías',
      error: error.message
    });
  }
};

// Actualizar una categoría
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, status } = req.body;

    const category = await Category.findByIdAndUpdate(
      id,
      { name, description, status },
      { returnDocument: 'after', runValidators: true }
    );

    if (!category) {
      return res.status(404).json({
        ok: false,
        message: 'Categoría no encontrada'
      });
    }

    res.status(200).json({
      ok: true,
      message: 'Categoría actualizada correctamente',
      category
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: 'Error al actualizar la categoría',
      error: error.message
    });
  }
};

// Desactivar categoría (borrado lógico)
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findByIdAndUpdate(
      id,
      { status: false },
      { returnDocument: 'after' }
    );

    if (!category) {
      return res.status(404).json({
        ok: false,
        message: 'Categoría no encontrada'
      });
    }

    res.status(200).json({
      ok: true,
      message: 'Categoría desactivada correctamente',
      category
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: 'Error al desactivar la categoría',
      error: error.message
    });
  }
};

module.exports = {
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory
};