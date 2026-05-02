const Project = require('../models/Project');
const Task = require('../models/Task');
const User = require('../models/User');

const toCsv = (rows) => {
  if (!rows.length) return '';
  const headers = Object.keys(rows[0]);
  const lines = [headers.join(',')];
  rows.forEach((r) => lines.push(headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')));
  return lines.join('\n');
};

exports.exportTasks = async (req, res) => {
  const tasks = await Task.find().populate('assignedTo', 'name email').populate('project', 'name');
  const rows = tasks.map((t) => ({ title: t.title, status: t.status, priority: t.priority, dueDate: t.dueDate?.toISOString() || '', assignee: t.assignedTo?.email || '', project: t.project?.name || '' }));
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="tasks_export.csv"');
  return res.send(toCsv(rows));
};

exports.exportUsers = async (req, res) => {
  const users = await User.find().select('name email isEmailVerified createdAt');
  const rows = users.map((u) => ({ name: u.name, email: u.email, verified: u.isEmailVerified, createdAt: u.createdAt.toISOString() }));
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="users_export.csv"');
  return res.send(toCsv(rows));
};

exports.exportAnalytics = async (req, res) => {
  const totalUsers = await User.countDocuments();
  const totalProjects = await Project.countDocuments();
  const totalTasks = await Task.countDocuments();
  const doneTasks = await Task.countDocuments({ status: 'Done' });
  const overdueTasks = await Task.countDocuments({ dueDate: { $lt: new Date() }, status: { $ne: 'Done' } });
  const rows = [{ totalUsers, totalProjects, totalTasks, doneTasks, overdueTasks }];
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="analytics_export.csv"');
  return res.send(toCsv(rows));
};
