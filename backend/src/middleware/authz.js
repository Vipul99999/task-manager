const Project = require('../models/Project');
const { fail } = require('../utils/apiResponse');

exports.requireProjectRole = (minRole = 'Member') => async (req, res, next) => {
  const projectId = req.params.projectId || req.body.projectId;
  if (!projectId) return fail(res, 'projectId is required for authorization', 400);

  const project = await Project.findById(projectId);
  if (!project) return fail(res, 'Project not found', 404);

  const membership = project.members.find((m) => m.user.toString() === req.user._id.toString());
  if (!membership) return fail(res, 'Not a project member', 403);

  if (minRole === 'Admin' && membership.role !== 'Admin') return fail(res, 'Admin role required', 403);

  req.project = project;
  req.membership = membership;
  next();
};
