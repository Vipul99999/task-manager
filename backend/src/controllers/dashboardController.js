const Project = require('../models/Project');
const Task = require('../models/Task');

exports.getDashboard = async (req, res) => {
  const projects = await Project.find({ 'members.user': req.user._id });
  const projectIds = projects.map((p) => p._id);

  const tasks = await Task.find({ project: { $in: projectIds } }).populate('assignedTo', 'name');
  const visibleTasks = tasks.filter((t) => {
    const p = projects.find((proj) => proj._id.toString() === t.project.toString());
    const membership = p.members.find((m) => m.user.toString() === req.user._id.toString());
    return membership.role === 'Admin' || t.assignedTo._id.toString() === req.user._id.toString();
  });

  const byStatus = visibleTasks.reduce((acc, task) => {
    acc[task.status] = (acc[task.status] || 0) + 1;
    return acc;
  }, {});

  const tasksPerUser = visibleTasks.reduce((acc, task) => {
    const key = task.assignedTo.name;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const overdue = visibleTasks.filter((t) => t.dueDate && t.status !== 'Done' && new Date(t.dueDate) < new Date()).length;

  return res.json({ totalTasks: visibleTasks.length, tasksByStatus: byStatus, tasksPerUser, overdueTasks: overdue });
};
