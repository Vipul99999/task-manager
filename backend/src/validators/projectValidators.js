const { body, param } = require('express-validator');

exports.createProjectRules = [body('name').trim().notEmpty().withMessage('Project name is required')];
exports.projectIdRule = [param('projectId').isMongoId().withMessage('Invalid project id')];
exports.memberRules = [
  param('projectId').isMongoId().withMessage('Invalid project id'),
  body('userId').isMongoId().withMessage('Valid userId required'),
  body('role').optional().isIn(['Admin', 'Member']).withMessage('Role must be Admin or Member'),
];
exports.removeMemberRules = [
  param('projectId').isMongoId().withMessage('Invalid project id'),
  param('userId').isMongoId().withMessage('Invalid user id'),
];
