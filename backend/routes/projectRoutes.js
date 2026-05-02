const express = require('express');
const {
  addMember,
  createProject,
  deleteProject,
  getProject,
  listProjects,
  removeMember,
  updateProject
} = require('../controllers/projectController');
const { authenticateToken } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');
const { validateRequest } = require('../middleware/validate');
const {
  createProjectValidation,
  memberIdParam,
  memberValidation,
  projectIdParam,
  updateProjectValidation
} = require('../validations/projectValidation');

const router = express.Router();

router.use(authenticateToken);

router.get('/', listProjects);
router.post('/', requireRole('admin'), createProjectValidation, validateRequest, createProject);
router.get('/:id', projectIdParam, validateRequest, getProject);
router.put('/:id', updateProjectValidation, validateRequest, updateProject);
router.delete('/:id', projectIdParam, validateRequest, deleteProject);
router.post('/:id/members', memberValidation, validateRequest, addMember);
router.delete('/:id/members/:userId', memberIdParam, validateRequest, removeMember);

module.exports = router;
