const express = require('express');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const asyncHandler = require('../middleware/asyncHandler');
const { createProject, getProjects, addMember, removeMember, updateProject, deleteProject } = require('../controllers/projectController');
const { createProjectRules, memberRules, removeMemberRules, projectIdRule } = require('../validators/projectValidators');

const router = express.Router();
router.use(auth);
router.post('/', createProjectRules, validate, asyncHandler(createProject));
router.get('/', asyncHandler(getProjects));
router.put('/:projectId', projectIdRule, validate, asyncHandler(updateProject));
router.delete('/:projectId', projectIdRule, validate, asyncHandler(deleteProject));
router.post('/:projectId/members', memberRules, validate, asyncHandler(addMember));
router.delete('/:projectId/members/:userId', removeMemberRules, validate, asyncHandler(removeMember));

module.exports = router;
