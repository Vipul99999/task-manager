const { validationResult } = require('express-validator');
const { fail } = require('../utils/apiResponse');

module.exports = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return fail(res, 'Validation failed', 422, 'VALIDATION_ERROR', errors.array().map((e) => ({ field: e.path, message: e.msg })));
  }
  next();
};
