const { body, param, query } = require('express-validator');

exports.createTaskRules = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('projectId').isMongoId().withMessage('Valid projectId is required'),
  body('assignedTo').isMongoId().withMessage('Valid assignedTo is required'),
  body('priority').optional().isIn(['Low', 'Medium', 'High']).withMessage('Invalid priority'),
  body('dueDate').optional().isISO8601().withMessage('Due date must be ISO date'),
];

exports.getProjectTasksRules = [
  param('projectId').isMongoId().withMessage('Invalid project id'),
  query('page').optional().isInt({ min: 1 }).withMessage('page must be >= 1'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('limit must be 1..50'),
  query('status').optional().isIn(['To Do', 'In Progress', 'Done']).withMessage('Invalid status'),
  query('order').optional().isIn(['asc', 'desc']).withMessage('order must be asc|desc'),
];

exports.updateStatusRules = [
  param('taskId').isMongoId().withMessage('Invalid task id'),
  body('status').isIn(['To Do', 'In Progress', 'Done']).withMessage('Invalid status'),
];

exports.updateTaskRules = [
  param('taskId').isMongoId().withMessage('Invalid task id'),
  body('title').optional().trim().notEmpty(),
  body('priority').optional().isIn(['Low', 'Medium', 'High']),
  body('status').optional().isIn(['To Do', 'In Progress', 'Done']),
  body('dueDate').optional().isISO8601(),
];
