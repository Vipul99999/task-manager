const Notification = require('../models/Notification');
const { ok, fail } = require('../utils/apiResponse');

exports.listNotifications = async (req, res) => {
  const page = Math.max(1, Number(req.query.page || 1));
  const limit = Math.min(100, Math.max(1, Number(req.query.limit || 20)));
  const query = { user: req.user._id };
  const [items, total] = await Promise.all([
    Notification.find(query).sort({ createdAt: -1 }).skip((page-1)*limit).limit(limit),
    Notification.countDocuments(query),
  ]);
  return ok(res, { items, pagination: { page, limit, total } }, 'Notifications');
};
exports.markRead = async (req, res) => { const n = await Notification.findOne({ _id: req.params.id, user: req.user._id }); if(!n) return fail(res,'Notification not found',404); n.readAt = new Date(); await n.save(); return ok(res,n,'Marked read'); };
