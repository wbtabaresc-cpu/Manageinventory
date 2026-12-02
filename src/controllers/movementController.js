const Movement = require('../models/Movement');
const Product = require('../models/Product');

// Registrar entrada (IN) o salida (OUT) y actualizar el stock automáticamente
const createMovement = async (req, res) => {
  try {
    const { productId, type, quantity, reason } = req.body;

    if (!productId || !type || !quantity) {
      return res.status(400).json({
        ok: false,
        message: 'El producto, el tipo (IN/OUT) y la cantidad son obligatorios'
      });
    }

    if (!['IN', 'OUT'].includes(type)) {
      return res.status(400).json({
        ok: false,
        message: 'El tipo de movimiento debe ser IN o OUT'
      });
    }

    const qty = Number(quantity);
    if (isNaN(qty) || qty <= 0) {
      return res.status(400).json({
        ok: false,
        message: 'La cantidad debe ser un número mayor a 0'
      });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        ok: false,
        message: 'Producto no encontrado'
      });
    }

    const previousStock = product.stock;
    let newStock = previousStock;

    if (type === 'IN') {
      newStock = previousStock + qty;
    } else {
      // Validar que haya existencias suficientes antes de descontar
      if (previousStock < qty) {
        return res.status(400).json({
          ok: false,
          message: `Stock insuficiente. Disponible: ${previousStock} ${product.unit}`
        });
      }
      newStock = previousStock - qty;
    }

    // Actualizar stock del producto y guardar el registro en el Kardex
    product.stock = newStock;
    await product.save();

    const movement = await Movement.create({
      productId,
      userId: req.user._id,
      type,
      quantity: qty,
      previousStock,
      newStock,
      reason: reason || ''
    });

    const populatedMovement = await Movement.findById(movement._id)
      .populate('productId', 'sku name unit stock')
      .populate('userId', 'name email role');

    res.status(201).json({
      ok: true,
      message: `Movimiento ${type} registrado correctamente`,
      movement: populatedMovement
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: 'Error al registrar el movimiento',
      error: error.message
    });
  }
};

// Consultar historial del Kardex (permite filtrar por ?productId=... o ?type=IN|OUT)
const getMovements = async (req, res) => {
  try {
    const { productId, type } = req.query;
    const filter = {};

    if (productId) filter.productId = productId;
    if (type && ['IN', 'OUT'].includes(type)) filter.type = type;

    const movements = await Movement.find(filter)
      .populate('productId', 'sku name unit')
      .populate('userId', 'name email role')
      .sort({ date: -1 });

    res.status(200).json({
      ok: true,
      total: movements.length,
      movements
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: 'Error al obtener el historial de movimientos',
      error: error.message
    });
  }
};

module.exports = {
  createMovement,
  getMovements
};