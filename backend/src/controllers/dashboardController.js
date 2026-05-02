const Project = require('../models/Project');
const Task = require('../models/Task');
const cache = require('../services/cacheService');

exports.getDashboard = async (req, res) => {
  const cacheKey = `dashboard:${req.user._id}`;
  const cached = cache.get(cacheKey);
  if (cached) return res.json(cached);

  const projects = await Project.find({ 'members.user': req.user._id });
  const projectIds = projects.map((p) => p._id);
  const tasks = await Task.find({ project: { $in: projectIds } }).populate('assignedTo', 'name');
  const visibleTasks = tasks.filter((t) => {
    const p = projects.find((proj) => proj._id.toString() === t.project.toString());
    const membership = p.members.find((m) => m.user.toString() === req.user._id.toString());
    return membership.role === 'Admin' || membership.role === 'ProjectManager' || t.assignedTo._id.toString() === req.user._id.toString();
  });

  const byStatus = visibleTasks.reduce((acc, task) => ((acc[task.status] = (acc[task.status] || 0) + 1), acc), {});
  const tasksPerUser = visibleTasks.reduce((acc, task) => ((acc[task.assignedTo.name] = (acc[task.assignedTo.name] || 0) + 1), acc), {});
  const overdue = visibleTasks.filter((t) => t.dueDate && t.status !== 'Done' && new Date(t.dueDate) < new Date()).length;

  const sevenDaysAgo = new Date(Date.now() - 6 * 24 * 3600 * 1000);
  const recentDone = visibleTasks.filter((t) => t.status === 'Done' && t.updatedAt >= sevenDaysAgo);
  const trend = Array.from({ length: 7 }).map((_, i) => {
    const day = new Date(Date.now() - (6 - i) * 24 * 3600 * 1000);
    const key = day.toISOString().slice(0, 10);
    const count = recentDone.filter((t) => t.updatedAt.toISOString().slice(0, 10) === key).length;
    return { day: key, done: count };
  });

  const payload = { totalTasks: visibleTasks.length, tasksByStatus: byStatus, tasksPerUser, overdueTasks: overdue, trend };
  cache.set(cacheKey, payload, 45000);
  return res.json(payload);
};
