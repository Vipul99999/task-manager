const AuditLog = require('../models/AuditLog');

module.exports = (action, targetTypeResolver = () => null) => async (req, res, next) => {
  res.on('finish', async () => {
    if (res.statusCode >= 400) return;
    try {
      await AuditLog.create({
        actor: req.user?._id,
        action,
        targetType: targetTypeResolver(req),
        targetId: req.params.taskId || req.params.projectId || null,
        metadata: { method: req.method, path: req.originalUrl },
      });
    } catch (_) {}
  });
  next();
};
