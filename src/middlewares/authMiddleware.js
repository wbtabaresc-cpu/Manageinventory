const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  // Revisar si el token viene en el encabezado Authorization como "Bearer <token>"
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];

      // Verificar firma y expiración del token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Buscar el usuario en la BD y validar que su cuenta siga activa (status: true)
      const user = await User.findById(decoded.id);
      if (!user || !user.status) {
        return res.status(401).json({
          ok: false,
          message: 'No autorizado: usuario no encontrado o inactivo'
        });
      }

      req.user = user;
      return next();
    } catch (error) {
      return res.status(401).json({
        ok: false,
        message: 'No autorizado: token inválido o expirado'
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      ok: false,
      message: 'No autorizado: falta el token de acceso'
    });
  }
};

module.exports = { protect };