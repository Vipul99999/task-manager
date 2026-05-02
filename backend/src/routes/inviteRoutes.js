const express = require('express');
const auth = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');
const validate = require('../middleware/validate');
const { body, param } = require('express-validator');
const { createInvite, acceptInvite } = require('../controllers/inviteController');

const router = express.Router();
router.post('/projects/:projectId/invites', auth, [param('projectId').isMongoId(), body('email').isEmail()], validate, asyncHandler(createInvite));
router.post('/invites/accept', [body('token').notEmpty()], validate, asyncHandler(acceptInvite));
module.exports = router;
