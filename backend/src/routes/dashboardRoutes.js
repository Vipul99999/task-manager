const express = require('express');
const auth = require('../middleware/auth');
const { getDashboard } = require('../controllers/dashboardController');
const asyncHandler = require('../middleware/asyncHandler');

const router = express.Router();
router.use(auth);
router.get('/', asyncHandler(getDashboard));

module.exports = router;
