const express = require('express');
const auth = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');
const { exportTasks, exportUsers, exportAnalytics } = require('../controllers/exportController');

const router = express.Router();
router.use(auth);
router.get('/tasks', asyncHandler(exportTasks));
router.get('/users', asyncHandler(exportUsers));
router.get('/analytics', asyncHandler(exportAnalytics));

module.exports = router;
