const express = require('express');
const auth = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');
const { listNotifications, markRead } = require('../controllers/notificationController');
const { param } = require('express-validator');
const validate = require('../middleware/validate');

const router = express.Router();
router.use(auth);
router.get('/', asyncHandler(listNotifications));
router.patch('/:id/read', [param('id').isMongoId()], validate, asyncHandler(markRead));
module.exports = router;
