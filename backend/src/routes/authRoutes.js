const express = require('express');
const { signup, login, me, refresh, logout, verifyEmail, requestPasswordReset, resetPassword } = require('../controllers/authController');
const validate = require('../middleware/validate');
const asyncHandler = require('../middleware/asyncHandler');
const { signupRules, loginRules, refreshRules, verifyEmailRules, requestResetRules, resetPasswordRules } = require('../validators/authValidators');
const auth = require('../middleware/auth');

const router = express.Router();
router.post('/signup', signupRules, validate, asyncHandler(signup));
router.post('/login', loginRules, validate, asyncHandler(login));
router.post('/refresh', refreshRules, validate, asyncHandler(refresh));
router.post('/verify-email', verifyEmailRules, validate, asyncHandler(verifyEmail));
router.post('/request-password-reset', requestResetRules, validate, asyncHandler(requestPasswordReset));
router.post('/reset-password', resetPasswordRules, validate, asyncHandler(resetPassword));
router.post('/logout', auth, asyncHandler(logout));
router.get('/me', auth, asyncHandler(me));

module.exports = router;
