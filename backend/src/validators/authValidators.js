const { body } = require('express-validator');

exports.signupRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 chars').matches(/[A-Z]/).withMessage('Password must include an uppercase letter').matches(/[0-9]/).withMessage('Password must include a number'),
];
exports.loginRules = [body('email').isEmail().withMessage('Valid email is required'), body('password').notEmpty().withMessage('Password is required')];
exports.refreshRules = [body('refreshToken').notEmpty().withMessage('refreshToken is required')];
exports.verifyEmailRules = [body('token').notEmpty().withMessage('token is required')];
exports.requestResetRules = [body('email').isEmail().withMessage('Valid email is required')];
exports.resetPasswordRules = [body('token').notEmpty().withMessage('token is required'), body('password').isLength({ min: 8 }).withMessage('Password min 8 chars')];
