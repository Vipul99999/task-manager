const jwt = require('jsonwebtoken');
const User = require('../models/User');
const env = require('../config/env');

const auth = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Unauthorized', errors: [] });
  }

  try {
    const token = header.split(' ')[1];
    const decoded = jwt.verify(token, env.jwtSecret);
    req.user = await User.findById(decoded.userId).select('-password');
    if (!req.user) return res.status(401).json({ success: false, message: 'User no longer exists', errors: [] });
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid token', errors: [] });
  }
};

module.exports = auth;
