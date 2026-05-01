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
