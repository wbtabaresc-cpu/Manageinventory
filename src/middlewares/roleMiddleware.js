// Control de acceso basado en roles (ADMIN u OP)
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        ok: false,
        message: `Acceso denegado: el rol ${req.user ? req.user.role : 'sin asignar'} no tiene permiso para esta ruta`
      });
    }
    next();
  };
};

module.exports = { authorizeRoles };