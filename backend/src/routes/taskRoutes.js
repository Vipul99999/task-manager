const express = require('express');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const asyncHandler = require('../middleware/asyncHandler');
const { createTask, getProjectTasks, updateTaskStatus, updateTask, deleteTask, addComment, addAttachment, updateChecklist, prioritizedTasks, suggestAssignee } = require('../controllers/taskController');
const { createTaskRules, getProjectTasksRules, updateStatusRules, updateTaskRules } = require('../validators/taskValidators');
const { body, param } = require('express-validator');

const router = express.Router();
router.use(auth);
router.post('/', createTaskRules, validate, asyncHandler(createTask));
router.get('/project/:projectId', getProjectTasksRules, validate, asyncHandler(getProjectTasks));
router.patch('/:taskId/status', updateStatusRules, validate, asyncHandler(updateTaskStatus));
router.put('/:taskId', updateTaskRules, validate, asyncHandler(updateTask));
router.delete('/:taskId', updateTaskRules.slice(0, 1), validate, asyncHandler(deleteTask));
router.post('/:taskId/comments', [param('taskId').isMongoId(), body('text').isLength({ min:1, max:2000 })], validate, asyncHandler(addComment));
router.post('/:taskId/attachments', [param('taskId').isMongoId(), body('name').isLength({ min:1, max:120 }), body('url').isURL()], validate, asyncHandler(addAttachment));
router.put('/:taskId/checklist', [param('taskId').isMongoId(), body('checklist').isArray()], validate, asyncHandler(updateChecklist));
router.get('/project/:projectId/prioritized', getProjectTasksRules, validate, asyncHandler(prioritizedTasks));
router.get('/project/:projectId/suggest-assignee', getProjectTasksRules, validate, asyncHandler(suggestAssignee));

module.exports = router;
