const crypto = require('crypto');
const Project = require('../models/Project');
const ProjectInvite = require('../models/ProjectInvite');
const User = require('../models/User');
const { sendEmail } = require('../services/emailService');
const { ok, fail } = require('../utils/apiResponse');

exports.createInvite = async (req, res) => {
  const project = await Project.findById(req.params.projectId);
  if (!project) return fail(res, 'Project not found', 404);
  const requester = project.members.find((m) => m.user.toString() === req.user._id.toString());
  if (!requester || !['Admin', 'ProjectManager'].includes(requester.role)) return fail(res, 'Insufficient role', 403);

  const token = crypto.randomBytes(20).toString('hex');
  const invite = await ProjectInvite.create({ project: project._id, email: req.body.email, role: req.body.role || 'Member', token, expiresAt: new Date(Date.now()+7*24*3600*1000) });
  await sendEmail({ to: req.body.email, subject: 'Project invite', html: `Invite token: ${token}` });
  return ok(res, invite, 'Invite created', 201);
};

exports.acceptInvite = async (req, res) => {
  const invite = await ProjectInvite.findOne({ token: req.body.token, status: 'Pending', expiresAt: { $gt: new Date() } });
  if (!invite) return fail(res, 'Invalid invite', 400);
  const user = await User.findOne({ email: invite.email });
  if (!user) return fail(res, 'Account required with invited email', 400);
  const project = await Project.findById(invite.project);
  if (!project.members.find((m) => m.user.toString() === user._id.toString())) project.members.push({ user: user._id, role: invite.role });
  invite.status = 'Accepted';
  await invite.save(); await project.save();
  return ok(res, project, 'Invite accepted');
};
