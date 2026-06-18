const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware для проверки JWT токена
exports.protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Не авторизован для доступа к этому маршруту'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Не авторизован для доступа к этому маршруту'
    });
  }
};

// Middleware для проверки роли
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Роль ${req.user.role} не имеет доступа к этому маршруту`
      });
    }
    next();
  };
};

