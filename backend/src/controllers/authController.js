const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const Session = require('../models/Session');
const { ok, fail } = require('../utils/apiResponse');
const env = require('../config/env');
const { sendEmail } = require('../services/emailService');
const { isBreachedPassword, generateOtp } = require('../services/securityService');

const tokenFor = (userId) => jwt.sign({ userId, type: 'access' }, env.jwtSecret, { expiresIn: env.jwtExpiresIn || '15m' });
const refreshFor = (userId) => jwt.sign({ userId, type: 'refresh' }, env.jwtSecret, { expiresIn: '7d' });
const hash = (v) => crypto.createHash('sha256').update(v).digest('hex');
const randomToken = () => crypto.randomBytes(24).toString('hex');

exports.signup = async (req, res) => {
  const { name, email, password } = req.body;
  if (isBreachedPassword(password)) return fail(res, 'Password appears breached. Choose another.', 400, 'BREACHED_PASSWORD');
  const existing = await User.findOne({ email });
  if (existing) return fail(res, 'Email already in use', 409, 'EMAIL_TAKEN');
  const user = await User.create({ name, email, password, emailVerificationToken: randomToken() });
  await sendEmail({ to: email, subject: 'Verify your email', html: `Verification token: ${user.emailVerificationToken}` });
  return ok(res, { user: { id: user._id, email: user.email }, message: 'Verify email sent' }, 'Signup successful', 201);
};

exports.verifyEmail = async (req, res) => { const user = await User.findOne({ emailVerificationToken: req.body.token }); if (!user) return fail(res, 'Invalid verification token', 400, 'INVALID_VERIFY_TOKEN'); user.isEmailVerified = true; user.emailVerificationToken = null; await user.save(); return ok(res, null, 'Email verified'); };
exports.requestPasswordReset = async (req, res) => { const user = await User.findOne({ email: req.body.email }); if (!user) return ok(res, null, 'If account exists, reset email sent'); user.passwordResetToken = randomToken(); user.passwordResetExpires = new Date(Date.now()+3600000); await user.save(); await sendEmail({ to: user.email, subject:'Password reset', html:`Reset token: ${user.passwordResetToken}` }); return ok(res, null, 'Reset email sent'); };
exports.resetPassword = async (req, res) => { const user = await User.findOne({ passwordResetToken:req.body.token, passwordResetExpires:{ $gt:new Date() }}); if(!user) return fail(res,'Invalid or expired reset token',400,'INVALID_RESET_TOKEN'); if (isBreachedPassword(req.body.password)) return fail(res,'Password appears breached. Choose another.',400,'BREACHED_PASSWORD'); user.password=req.body.password; user.passwordResetToken=null; user.passwordResetExpires=null; await user.save(); return ok(res,null,'Password reset successful'); };

exports.login = async (req, res) => {
  const { email, password, otp } = req.body;
  const user = await User.findOne({ email });
  if (!user) return fail(res, 'Invalid credentials', 401, 'INVALID_CREDENTIALS');
  if (user.lockUntil && user.lockUntil > new Date()) return fail(res, 'Account locked. Try later.', 423, 'ACCOUNT_LOCKED');
  if (!(await user.comparePassword(password))) { user.failedLoginAttempts += 1; if (user.failedLoginAttempts >= 5) user.lockUntil = new Date(Date.now() + 15 * 60 * 1000); await user.save(); return fail(res, 'Invalid credentials', 401, 'INVALID_CREDENTIALS'); }

  if (req.body.require2FA) {
    const serverOtp = generateOtp();
    user.twoFAOtp = hash(serverOtp);
    user.twoFAOtpExpires = new Date(Date.now() + 5 * 60 * 1000);
    await user.save();
    await sendEmail({ to: user.email, subject: 'Your OTP', html: `OTP: ${serverOtp}` });
    if (!otp) return fail(res, 'OTP required', 401, 'OTP_REQUIRED');
    if (user.twoFAOtp !== hash(otp) || user.twoFAOtpExpires < new Date()) return fail(res, 'Invalid OTP', 401, 'INVALID_OTP');
  }

  const refreshToken = refreshFor(user._id);
  await Session.create({ user: user._id, deviceName: req.body.deviceName || 'Unknown', refreshTokenHash: hash(refreshToken), ip: req.ip, userAgent: req.headers['user-agent'], expiresAt: new Date(Date.now() + 7*24*3600*1000) });
  user.failedLoginAttempts = 0; user.lockUntil = null; await user.save();
  return ok(res, { token: tokenFor(user._id), refreshToken, user: { id: user._id, name: user.name, email: user.email, isEmailVerified: user.isEmailVerified } }, 'Login successful');
};

exports.refresh = async (req, res) => {
  const decoded = jwt.verify(req.body.refreshToken, env.jwtSecret);
  const session = await Session.findOne({ user: decoded.userId, refreshTokenHash: hash(req.body.refreshToken), revokedAt: null, expiresAt: { $gt: new Date() } });
  if (!session) return fail(res, 'Invalid refresh session', 401, 'INVALID_REFRESH');
  return ok(res, { token: tokenFor(decoded.userId) }, 'Token refreshed');
};

exports.listSessions = async (req, res) => {
  const page = Math.max(1, Number(req.query.page || 1));
  const limit = Math.min(50, Math.max(1, Number(req.query.limit || 20)));
  const query = { user: req.user._id, revokedAt: null };
  const [items, total] = await Promise.all([
    Session.find(query).select('-refreshTokenHash').sort({ createdAt: -1 }).skip((page-1)*limit).limit(limit),
    Session.countDocuments(query),
  ]);
  return ok(res, { items, pagination: { page, limit, total } }, 'Active sessions');
};
exports.revokeSession = async (req, res) => { const session = await Session.findOne({ _id: req.params.sessionId, user: req.user._id }); if (!session) return fail(res,'Session not found',404,'SESSION_NOT_FOUND'); session.revokedAt = new Date(); await session.save(); return ok(res,null,'Session revoked'); };
exports.logout = async (req, res) => { await Session.updateMany({ user: req.user._id, revokedAt: null }, { $set: { revokedAt: new Date() } }); return ok(res, null, 'Logged out'); };
exports.me = async (req, res) => ok(res, req.user, 'Current user');
