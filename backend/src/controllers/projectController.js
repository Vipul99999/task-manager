const Project = require('../models/Project');
const Task = require('../models/Task');
const User = require('../models/User');
const { ok, fail } = require('../utils/apiResponse');

const getMembership = (project, userId) => project.members.find((m) => m.user.toString() === userId.toString());

exports.createProject = async (req, res) => {
  const project = await Project.create({ name: req.body.name, description: req.body.description, createdBy: req.user._id, members: [{ user: req.user._id, role: 'Admin' }] });
  return ok(res, project, 'Project created', 201);
};

exports.getProjects = async (req, res) => {
  const page = Math.max(1, Number(req.query.page || 1));
  const limit = Math.min(50, Math.max(1, Number(req.query.limit || 20)));
  const query = { 'members.user': req.user._id };
  const [items, total] = await Promise.all([
    Project.find(query).populate('members.user', 'name email').skip((page-1)*limit).limit(limit),
    Project.countDocuments(query),
  ]);
  return ok(res, { items, pagination: { page, limit, total } });
};

exports.updateProject = async (req, res) => {
  const project = await Project.findById(req.params.projectId);
  if (!project) return fail(res, 'Project not found', 404);
  const requester = getMembership(project, req.user._id);
  if (!requester || requester.role !== 'Admin') return fail(res, 'Admin only', 403);

  project.name = req.body.name ?? project.name;
  project.description = req.body.description ?? project.description;
  await project.save();
  return ok(res, project, 'Project updated');
};

exports.deleteProject = async (req, res) => {
  const project = await Project.findById(req.params.projectId);
  if (!project) return fail(res, 'Project not found', 404);
  const requester = getMembership(project, req.user._id);
  if (!requester || requester.role !== 'Admin') return fail(res, 'Admin only', 403);

  await Task.deleteMany({ project: project._id });
  await project.deleteOne();
  return ok(res, null, 'Project and related tasks deleted');
};

exports.addMember = async (req, res) => {
  const { projectId } = req.params;
  const { userId, role = 'Member' } = req.body;
  const project = await Project.findById(projectId);
  if (!project) return fail(res, 'Project not found', 404);
  if (!(await User.exists({ _id: userId }))) return fail(res, 'User not found', 404);

  const requester = getMembership(project, req.user._id);
  if (!requester || requester.role !== 'Admin') return fail(res, 'Admin only', 403);
  if (getMembership(project, userId)) return fail(res, 'User is already a member', 409);

  project.members.push({ user: userId, role });
  await project.save();
  return ok(res, project, 'Member added');
};

exports.removeMember = async (req, res) => {
  const { projectId, userId } = req.params;
  const project = await Project.findById(projectId);
  if (!project) return fail(res, 'Project not found', 404);

  const requester = getMembership(project, req.user._id);
  if (!requester || requester.role !== 'Admin') return fail(res, 'Admin only', 403);

  const member = getMembership(project, userId);
  if (!member) return fail(res, 'Member not found', 404);
  if (member.role === 'Admin' && project.members.filter((m) => m.role === 'Admin').length === 1) return fail(res, 'Cannot remove the last admin', 400);

  project.members = project.members.filter((m) => m.user.toString() !== userId);
  await project.save();
  await Task.updateMany({ project: projectId, assignedTo: userId }, { $set: { assignedTo: req.user._id } });
  return ok(res, project, 'Member removed and tasks reassigned');
};
