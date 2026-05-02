const Project = require('../models/Project');
const Task = require('../models/Task');
const User = require('../models/User');
const cache = require('../services/cacheService');

const toDelimited = (rows, sep = ',') => {
  if (!rows.length) return '';
  const headers = Object.keys(rows[0]);
  const lines = [headers.join(sep)];
  rows.forEach((r) => lines.push(headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(sep)));
  return lines.join('\n');
};

exports.exportTasks = async (req, res) => {
  const query = {};
  if (req.query.status) query.status = req.query.status;
  if (req.query.priority) query.priority = req.query.priority;
  if (req.query.projectId) query.project = req.query.projectId;
  if (req.query.from || req.query.to) query.createdAt = {};
  if (req.query.from) query.createdAt.$gte = new Date(req.query.from);
  if (req.query.to) query.createdAt.$lte = new Date(req.query.to);
  const tasks = await Task.find(query).populate('assignedTo', 'name email').populate('project', 'name');
  const rows = tasks.map((t) => ({ title: t.title, status: t.status, priority: t.priority, dueDate: t.dueDate?.toISOString() || '', assignee: t.assignedTo?.email || '', project: t.project?.name || '' }));
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="tasks_export.csv"');
  const sep = req.query.format === 'tsv' ? '\t' : ',';
  const out = toDelimited(rows, sep);
  return res.send(out);
};

exports.exportUsers = async (req, res) => {
  const users = await User.find().select('name email isEmailVerified createdAt');
  const rows = users.map((u) => ({ name: u.name, email: u.email, verified: u.isEmailVerified, createdAt: u.createdAt.toISOString() }));
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="users_export.csv"');
  const sep = req.query.format === 'tsv' ? '\t' : ',';
  const out = toDelimited(rows, sep);
  return res.send(out);
};

exports.exportAnalytics = async (req, res) => {
  const cacheKey = `analytics:${req.user?._id || 'anon'}:${req.query.format || 'csv'}`;
  const cached = cache.get(cacheKey);
  if (cached) return res.send(cached);
  const totalUsers = await User.countDocuments();
  const totalProjects = await Project.countDocuments();
  const totalTasks = await Task.countDocuments();
  const doneTasks = await Task.countDocuments({ status: 'Done' });
  const overdueTasks = await Task.countDocuments({ dueDate: { $lt: new Date() }, status: { $ne: 'Done' } });
  const rows = [{ totalUsers, totalProjects, totalTasks, doneTasks, overdueTasks }];
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="analytics_export.csv"');
  const sep = req.query.format === 'tsv' ? '\t' : ',';
  const out = toDelimited(rows, sep);
  return res.send(out);
};
