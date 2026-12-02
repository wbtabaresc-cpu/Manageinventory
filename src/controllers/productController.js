const Product = require('../models/Product');
const Category = require('../models/Category');
const Location = require('../models/Location');

// Crear un nuevo producto en el catálogo
const createProduct = async (req, res) => {
  try {
    const {
      sku,
      name,
      description,
      categoryID,
      locationId,
      stock,
      minStock,
      unit
    } = req.body;

    if (!sku || !name || !categoryID || !locationId) {
      return res.status(400).json({
        ok: false,
        message: 'SKU, nombre, categoría y ubicación son obligatorios'
      });
    }

    // Verificar que no exista otro producto con el mismo SKU
    const existingSku = await Product.findOne({ sku: sku.toUpperCase().trim() });
    if (existingSku) {
      return res.status(400).json({
        ok: false,
        message: 'Ya existe un producto registrado con ese SKU'
      });
    }

    // Validar que la categoría y la ubicación existan y estén activas
    const category = await Category.findById(categoryID);
    if (!category || !category.status) {
      return res.status(400).json({
        ok: false,
        message: 'La categoría seleccionada no existe o está inactiva'
      });
    }

    const location = await Location.findById(locationId);
    if (!location || !location.status) {
      return res.status(400).json({
        ok: false,
        message: 'La ubicación seleccionada no existe o está inactiva'
      });
    }

    const product = await Product.create({
      sku,
      name,
      description,
      categoryID,
      locationId,
      stock: stock ?? 0,
      minStock: minStock ?? 5,
      unit: unit || 'UNIDAD'
    });

    const populatedProduct = await Product.findById(product._id)
      .populate('categoryID', 'name')
      .populate('locationId', 'zone aisleOrShelf');

    res.status(201).json({
      ok: true,
      message: 'Producto creado correctamente',
      product: populatedProduct
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: 'Error al crear el producto',
      error: error.message
    });
  }
};

// Listar productos (permite filtrar por bajo stock con ?lowStock=true o buscar por nombre/SKU)
const getProducts = async (req, res) => {
  try {
    const { search, lowStock } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } }
      ];
    }

    if (lowStock === 'true') {
      filter.$expr = { $lte: ['$stock', '$minStock'] };
    }

    const products = await Product.find(filter)
      .populate('categoryID', 'name status')
      .populate('locationId', 'zone aisleOrShelf status')
      .sort({ createdAt: -1 });

    res.status(200).json({
      ok: true,
      total: products.length,
      products
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: 'Error al obtener los productos',
      error: error.message
    });
  }
};

// Consultar un producto específico por su ID
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('categoryID', 'name description status')
      .populate('locationId', 'zone aisleOrShelf description status');

    if (!product) {
      return res.status(404).json({
        ok: false,
        message: 'Producto no encontrado'
      });
    }

    res.status(200).json({
      ok: true,
      product
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: 'Error al consultar el producto',
      error: error.message
    });
  }
};

// Actualizar datos de un producto (el stock se ajusta mediante movimientos IN/OUT)
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { sku, name, description, categoryID, locationId, minStock, unit } = req.body;

    if (categoryID) {
      const category = await Category.findById(categoryID);
      if (!category || !category.status) {
        return res.status(400).json({
          ok: false,
          message: 'La categoría seleccionada no existe o está inactiva'
        });
      }
    }

    if (locationId) {
      const location = await Location.findById(locationId);
      if (!location || !location.status) {
        return res.status(400).json({
          ok: false,
          message: 'La ubicación seleccionada no existe o está inactiva'
        });
      }
    }

    const product = await Product.findByIdAndUpdate(
      id,
      { sku, name, description, categoryID, locationId, minStock, unit },
      { returnDocument: 'after', runValidators: true }
    )
      .populate('categoryID', 'name')
      .populate('locationId', 'zone aisleOrShelf');

    if (!product) {
      return res.status(404).json({
        ok: false,
        message: 'Producto no encontrado'
      });
    }

    res.status(200).json({
      ok: true,
      message: 'Producto actualizado correctamente',
      product
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        ok: false,
        message: 'Ya existe otro producto con ese SKU'
      });
    }
    res.status(500).json({
      ok: false,
      message: 'Error al actualizar el producto',
      error: error.message
    });
  }
};

// Eliminar un producto del catálogo (solo ADMIN)
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        ok: false,
        message: 'Producto no encontrado'
      });
    }

    res.status(200).json({
      ok: true,
      message: 'Producto eliminado correctamente'
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: 'Error al eliminar el producto',
      error: error.message
    });
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct
};