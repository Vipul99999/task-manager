const Project = require('../models/Project');
const Task = require('../models/Task');
const { ok, fail } = require('../utils/apiResponse');

const getMembership = (project, userId) => project.members.find((m) => m.user.toString() === userId.toString());

exports.createTask = async (req, res) => {
  const { title, description, dueDate, priority, projectId, assignedTo } = req.body;
  const project = await Project.findById(projectId);
  if (!project) return fail(res, 'Project not found', 404);
  const membership = getMembership(project, req.user._id);
  if (!membership || membership.role !== 'Admin') return fail(res, 'Admin only', 403);
  if (!getMembership(project, assignedTo)) return fail(res, 'Assignee is not in this project', 400);

  const task = await Task.create({ title, description, dueDate, priority, project: projectId, assignedTo, createdBy: req.user._id });
  return ok(res, task, 'Task created', 201);
};

exports.getProjectTasks = async (req, res) => {
  const project = await Project.findById(req.params.projectId);
  if (!project) return fail(res, 'Project not found', 404);
  const membership = getMembership(project, req.user._id);
  if (!membership) return fail(res, 'Not part of this project', 403);

  const { page = 1, limit = 10, search = '', sortBy = 'createdAt', order = 'desc', status } = req.query;
  const query = { project: project._id, title: { $regex: search, $options: 'i' } };
  if (membership.role !== 'Admin') query.assignedTo = req.user._id;
  if (status) query.status = status;

  const tasks = await Task.find(query)
    .populate('assignedTo', 'name email')
    .sort({ [sortBy]: order === 'asc' ? 1 : -1 })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit));
  const total = await Task.countDocuments(query);
  return ok(res, { items: tasks, pagination: { page: Number(page), limit: Number(limit), total } });
};

exports.updateTask = async (req, res) => {
  const task = await Task.findById(req.params.taskId);
  if (!task) return fail(res, 'Task not found', 404);
  const project = await Project.findById(task.project);
  const membership = getMembership(project, req.user._id);
  if (!membership || membership.role !== 'Admin') return fail(res, 'Admin only', 403);

  Object.assign(task, req.body);
  await task.save();
  return ok(res, task, 'Task updated');
};

exports.deleteTask = async (req, res) => {
  const task = await Task.findById(req.params.taskId);
  if (!task) return fail(res, 'Task not found', 404);
  const project = await Project.findById(task.project);
  const membership = getMembership(project, req.user._id);
  if (!membership || membership.role !== 'Admin') return fail(res, 'Admin only', 403);
  await task.deleteOne();
  return ok(res, null, 'Task deleted');
};

exports.updateTaskStatus = async (req, res) => {
  const task = await Task.findById(req.params.taskId);
  if (!task) return fail(res, 'Task not found', 404);
  const project = await Project.findById(task.project);
  const membership = getMembership(project, req.user._id);
  if (!membership) return fail(res, 'Not part of this project', 403);
  if (membership.role !== 'Admin' && task.assignedTo.toString() !== req.user._id.toString()) return fail(res, 'Members can update only assigned tasks', 403);
  task.status = req.body.status;
  await task.save();
  return ok(res, task, 'Task status updated');
};


exports.addComment = async (req, res) => {
  const task = await Task.findById(req.params.taskId);
  if (!task) return fail(res, 'Task not found', 404);
  task.comments.push({ author: req.user._id, text: req.body.text });
  await task.save();
  return ok(res, task, 'Comment added');
};

exports.addAttachment = async (req, res) => {
  const task = await Task.findById(req.params.taskId);
  if (!task) return fail(res, 'Task not found', 404);
  task.attachments.push({ name: req.body.name, url: req.body.url });
  await task.save();
  return ok(res, task, 'Attachment added');
};

exports.updateChecklist = async (req, res) => {
  const task = await Task.findById(req.params.taskId);
  if (!task) return fail(res, 'Task not found', 404);
  task.checklist = req.body.checklist || [];
  await task.save();
  return ok(res, task, 'Checklist updated');
};


const priorityWeight = { Low: 1, Medium: 2, High: 3 };
const scoreTask = (t) => {
  const daysToDue = t.dueDate ? Math.max(0, (new Date(t.dueDate) - Date.now()) / (24*3600*1000)) : 30;
  const staleDays = (Date.now() - new Date(t.updatedAt || t.createdAt)) / (24*3600*1000);
  const blockerCount = (t.blockedBy || []).length + (t.dependencies || []).length;
  const proximity = Math.max(0, 30 - daysToDue);
  return Math.round((priorityWeight[t.priority] || 1) * 10 + proximity + staleDays * 0.5 + blockerCount * 5);
};

exports.prioritizedTasks = async (req, res) => {
  const tasks = await Task.find({ project: req.params.projectId, status: { $ne: 'Done' } });
  const scored = tasks.map((t) => ({ ...t.toObject(), priorityScore: scoreTask(t), riskFlag: scoreTask(t) > 45 }));
  scored.sort((a, b) => b.priorityScore - a.priorityScore);
  return ok(res, scored, 'Prioritized tasks');
};

exports.suggestAssignee = async (req, res) => {
  const project = await Project.findById(req.params.projectId).populate('members.user', 'name email');
  if (!project) return fail(res, 'Project not found', 404);
  const memberIds = project.members.map((m) => m.user._id);
  const openTasks = await Task.aggregate([
    { $match: { assignedTo: { $in: memberIds }, status: { $ne: 'Done' } } },
    { $group: { _id: '$assignedTo', open: { $sum: 1 }, overdue: { $sum: { $cond: [{ $and: [{ $lt: ['$dueDate', new Date()] }, { $ne: ['$status', 'Done'] }] }, 1, 0] } } } }
  ]);
  const map = new Map(openTasks.map((x) => [String(x._id), x]));
  const scored = project.members.map((m) => {
    const stat = map.get(String(m.user._id)) || { open: 0, overdue: 0 };
    const score = stat.open * 2 + stat.overdue * 4;
    return { user: m.user, score, open: stat.open, overdue: stat.overdue };
  }).sort((a, b) => a.score - b.score);
  return ok(res, scored[0] || null, 'Suggested assignee');
};
