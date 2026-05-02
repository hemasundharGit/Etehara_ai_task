const { Op } = require('sequelize');
const { Project, ProjectMember, Task, User } = require('../models');
const { canManageProject, canViewProject, isGlobalAdmin } = require('../utils/access');

const userAttributes = ['id', 'name', 'email', 'role'];

const projectInclude = [
  { model: User, as: 'owner', attributes: userAttributes },
  {
    model: User,
    as: 'members',
    attributes: userAttributes,
    through: { attributes: ['role'] }
  }
];

const listProjects = async (req, res, next) => {
  try {
    const where = {};
    const include = [...projectInclude];

    if (!isGlobalAdmin(req.user)) {
      const memberships = await ProjectMember.findAll({
        where: { user_id: req.user.id },
        attributes: ['project_id']
      });
      const projectIds = memberships.map((membership) => membership.project_id);
      where[Op.or] = [{ owner_id: req.user.id }, { id: projectIds.length ? projectIds : 0 }];
    }

    const projects = await Project.findAll({
      where,
      include,
      order: [['created_at', 'DESC']]
    });

    return res.json({ projects });
  } catch (error) {
    return next(error);
  }
};

const createProject = async (req, res, next) => {
  try {
    const project = await Project.create({
      name: req.body.name,
      description: req.body.description || '',
      status: req.body.status || 'active',
      owner_id: req.user.id
    });

    await ProjectMember.create({
      project_id: project.id,
      user_id: req.user.id,
      role: 'admin'
    });

    const createdProject = await Project.findByPk(project.id, { include: projectInclude });
    return res.status(201).json({ project: createdProject });
  } catch (error) {
    return next(error);
  }
};

const getProject = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id, {
      include: [
        ...projectInclude,
        {
          model: Task,
          as: 'tasks',
          include: [
            { model: User, as: 'assignee', attributes: userAttributes },
            { model: User, as: 'creator', attributes: userAttributes }
          ]
        }
      ],
      order: [[{ model: Task, as: 'tasks' }, 'created_at', 'DESC']]
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    const allowed = await canViewProject(project, req.user);
    if (!allowed) {
      return res.status(403).json({ message: 'You do not have access to this project.' });
    }

    return res.json({ project });
  } catch (error) {
    return next(error);
  }
};

const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    const allowed = await canManageProject(project, req.user);
    if (!allowed) {
      return res.status(403).json({ message: 'You do not have permission to update this project.' });
    }

    await project.update({
      name: req.body.name ?? project.name,
      description: req.body.description ?? project.description,
      status: req.body.status ?? project.status
    });

    const updatedProject = await Project.findByPk(project.id, { include: projectInclude });
    return res.json({ project: updatedProject });
  } catch (error) {
    return next(error);
  }
};

const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    const allowed = await canManageProject(project, req.user);
    if (!allowed) {
      return res.status(403).json({ message: 'You do not have permission to delete this project.' });
    }

    await project.destroy();
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};

const addMember = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id);
    const user = await User.findByPk(req.body.userId);

    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const allowed = await canManageProject(project, req.user);
    if (!allowed) {
      return res.status(403).json({ message: 'You do not have permission to manage members.' });
    }

    const [membership, created] = await ProjectMember.findOrCreate({
      where: { project_id: project.id, user_id: user.id },
      defaults: { role: req.body.role || 'member' }
    });

    if (!created && req.body.role && membership.role !== req.body.role) {
      await membership.update({ role: req.body.role });
    }

    const members = await ProjectMember.findAll({
      where: { project_id: project.id },
      include: [{ model: User, as: 'user', attributes: userAttributes }]
    });

    return res.status(created ? 201 : 200).json({ members });
  } catch (error) {
    return next(error);
  }
};

const removeMember = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    const allowed = await canManageProject(project, req.user);
    if (!allowed) {
      return res.status(403).json({ message: 'You do not have permission to manage members.' });
    }

    if (Number(req.params.userId) === project.owner_id) {
      return res.status(400).json({ message: 'Project owner cannot be removed from the project.' });
    }

    const removed = await ProjectMember.destroy({
      where: { project_id: project.id, user_id: req.params.userId }
    });

    if (!removed) {
      return res.status(404).json({ message: 'Member not found on this project.' });
    }

    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  listProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember
};
