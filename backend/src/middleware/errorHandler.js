const { fail } = require('../utils/apiResponse');

const notFound = (req, res) => fail(res, `Route not found: ${req.originalUrl}`, 404);

const errorHandler = (err, req, res, next) => {
  console.error(err);
  return fail(res, err.message || 'Internal server error', err.status || 500);
};

module.exports = { notFound, errorHandler };
