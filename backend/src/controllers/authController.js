const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const { ok, fail } = require('../utils/apiResponse');
const env = require('../config/env');

const tokenFor = (userId) => jwt.sign({ userId, type: 'access' }, env.jwtSecret, { expiresIn: env.jwtExpiresIn || '15m' });
const refreshFor = (userId) => jwt.sign({ userId, type: 'refresh' }, env.jwtSecret, { expiresIn: '7d' });
const hash = (v) => crypto.createHash('sha256').update(v).digest('hex');
const randomToken = () => crypto.randomBytes(24).toString('hex');

exports.signup = async (req, res) => {
  const { name, email, password } = req.body;
  const existing = await User.findOne({ email });
  if (existing) return fail(res, 'Email already in use', 409, 'EMAIL_TAKEN');
  const user = await User.create({ name, email, password, emailVerificationToken: randomToken() });
  const refreshToken = refreshFor(user._id);
  user.refreshToken = hash(refreshToken);
  await user.save();
  return ok(res, { token: tokenFor(user._id), refreshToken, verifyToken: user.emailVerificationToken, user: { id: user._id, name: user.name, email: user.email, isEmailVerified: user.isEmailVerified } }, 'Signup successful', 201);
};

exports.verifyEmail = async (req, res) => {
  const { token } = req.body;
  const user = await User.findOne({ emailVerificationToken: token });
  if (!user) return fail(res, 'Invalid verification token', 400, 'INVALID_VERIFY_TOKEN');
  user.isEmailVerified = true;
  user.emailVerificationToken = null;
  await user.save();
  return ok(res, null, 'Email verified');
};

exports.requestPasswordReset = async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });
  if (!user) return ok(res, null, 'If the account exists, a reset token was generated');
  user.passwordResetToken = randomToken();
  user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
  await user.save();
  return ok(res, { resetToken: user.passwordResetToken }, 'Password reset token generated');
};

exports.resetPassword = async (req, res) => {
  const { token, password } = req.body;
  const user = await User.findOne({ passwordResetToken: token, passwordResetExpires: { $gt: new Date() } });
  if (!user) return fail(res, 'Invalid or expired reset token', 400, 'INVALID_RESET_TOKEN');
  user.password = password;
  user.passwordResetToken = null;
  user.passwordResetExpires = null;
  await user.save();
  return ok(res, null, 'Password reset successful');
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return fail(res, 'Invalid credentials', 401, 'INVALID_CREDENTIALS');
  if (user.lockUntil && user.lockUntil > new Date()) return fail(res, 'Account locked. Try later.', 423, 'ACCOUNT_LOCKED');
  if (!(await user.comparePassword(password))) {
    user.failedLoginAttempts += 1;
    if (user.failedLoginAttempts >= 5) user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();
    return fail(res, 'Invalid credentials', 401, 'INVALID_CREDENTIALS');
  }
  user.failedLoginAttempts = 0;
  user.lockUntil = null;
  const refreshToken = refreshFor(user._id);
  user.refreshToken = hash(refreshToken);
  await user.save();
  return ok(res, { token: tokenFor(user._id), refreshToken, user: { id: user._id, name: user.name, email: user.email, isEmailVerified: user.isEmailVerified } }, 'Login successful');
};

exports.refresh = async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return fail(res, 'Refresh token required', 400, 'REFRESH_REQUIRED');
  const decoded = jwt.verify(refreshToken, env.jwtSecret);
  if (decoded.type !== 'refresh') return fail(res, 'Invalid token type', 401, 'INVALID_TOKEN');
  const user = await User.findById(decoded.userId);
  if (!user || user.refreshToken !== hash(refreshToken)) return fail(res, 'Refresh token invalid', 401, 'INVALID_REFRESH');
  return ok(res, { token: tokenFor(user._id) }, 'Token refreshed');
};

exports.logout = async (req, res) => { req.user.refreshToken = null; await req.user.save(); return ok(res, null, 'Logged out'); };
exports.me = async (req, res) => ok(res, req.user, 'Current user');
