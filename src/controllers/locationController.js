const Location = require('../models/Location');

// Crear una nueva ubicación (zona y pasillo/estantería)
const createLocation = async (req, res) => {
  try {
    const { zone, aisleOrShelf, description } = req.body;

    if (!zone || !aisleOrShelf) {
      return res.status(400).json({
        ok: false,
        message: 'La zona y el pasillo o estantería son obligatorios'
      });
    }

    const location = await Location.create({
      zone,
      aisleOrShelf,
      description,
      status: true
    });

    res.status(201).json({
      ok: true,
      message: 'Ubicación creada correctamente',
      location
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        ok: false,
        message: 'Esa combinación de zona y estantería ya existe'
      });
    }
    res.status(500).json({
      ok: false,
      message: 'Error al crear la ubicación',
      error: error.message
    });
  }
};

// Listar todas las ubicaciones
const getLocations = async (req, res) => {
  try {
    const locations = await Location.find().sort({ zone: 1, aisleOrShelf: 1 });
    res.status(200).json({
      ok: true,
      total: locations.length,
      locations
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: 'Error al obtener las ubicaciones',
      error: error.message
    });
  }
};

// Actualizar una ubicación
const updateLocation = async (req, res) => {
  try {
    const { id } = req.params;
    const { zone, aisleOrShelf, description, status } = req.body;

    const location = await Location.findByIdAndUpdate(
      id,
      { zone, aisleOrShelf, description, status },
      { returnDocument: 'after', runValidators: true }
    );

    if (!location) {
      return res.status(404).json({
        ok: false,
        message: 'Ubicación no encontrada'
      });
    }

    res.status(200).json({
      ok: true,
      message: 'Ubicación actualizada correctamente',
      location
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        ok: false,
        message: 'Esa combinación de zona y estantería ya existe'
      });
    }
    res.status(500).json({
      ok: false,
      message: 'Error al actualizar la ubicación',
      error: error.message
    });
  }
};

// Desactivar ubicación (borrado lógico)
const deleteLocation = async (req, res) => {
  try {
    const { id } = req.params;

    const location = await Location.findByIdAndUpdate(
      id,
      { status: false },
      { returnDocument: 'after' }
    );

    if (!location) {
      return res.status(404).json({
        ok: false,
        message: 'Ubicación no encontrada'
      });
    }

    res.status(200).json({
      ok: true,
      message: 'Ubicación desactivada correctamente',
      location
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: 'Error al desactivar la ubicación',
      error: error.message
    });
  }
};

module.exports = {
  createLocation,
  getLocations,
  updateLocation,
  deleteLocation
};