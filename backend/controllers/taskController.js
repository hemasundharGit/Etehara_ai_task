const { Op } = require('sequelize');
const { Project, ProjectMember, Task, User } = require('../models');
const { canManageProject, canManageTask, canViewProject, canViewTask, isGlobalAdmin } = require('../utils/access');

const userAttributes = ['id', 'name', 'email', 'role'];

const taskInclude = [
  { model: Project, as: 'project', attributes: ['id', 'name', 'status'] },
  { model: User, as: 'assignee', attributes: userAttributes },
  { model: User, as: 'creator', attributes: userAttributes }
];

const scopedProjectIds = async (user) => {
  if (isGlobalAdmin(user)) return null;

  const memberships = await ProjectMember.findAll({
    where: { user_id: user.id },
    attributes: ['project_id']
  });

  return memberships.map((membership) => membership.project_id);
};

const listTasks = async (req, res, next) => {
  try {
    const where = {};
    const projectIds = await scopedProjectIds(req.user);

    if (req.query.projectId) {
      const project = await Project.findByPk(req.query.projectId);
      if (!project) {
        return res.status(404).json({ message: 'Project not found.' });
      }

      const allowed = await canViewProject(project, req.user);
      if (!allowed) {
        return res.status(403).json({ message: 'You do not have access to this project.' });
      }

      where.project_id = req.query.projectId;
    } else if (projectIds !== null) {
      where[Op.or] = [
        { project_id: projectIds.length ? projectIds : 0 },
        { assigned_to: req.user.id },
        { created_by: req.user.id }
      ];
    }

    const tasks = await Task.findAll({
      where,
      include: taskInclude,
      order: [['created_at', 'DESC']]
    });

    return res.json({ tasks });
  } catch (error) {
    return next(error);
  }
};

const createTask = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.body.project_id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    const allowed = await canManageProject(project, req.user);
    if (!allowed) {
      return res.status(403).json({ message: 'Only project admins can create tasks.' });
    }

    if (req.body.assigned_to) {
      const assignee = await User.findByPk(req.body.assigned_to);
      if (!assignee) {
        return res.status(404).json({ message: 'Assignee not found.' });
      }
    }

    const task = await Task.create({
      title: req.body.title,
      description: req.body.description || '',
      project_id: req.body.project_id,
      assigned_to: req.body.assigned_to || null,
      created_by: req.user.id,
      status: req.body.status || 'todo',
      priority: req.body.priority || 'medium',
      due_date: req.body.due_date || null
    });

    const createdTask = await Task.findByPk(task.id, { include: taskInclude });
    return res.status(201).json({ task: createdTask });
  } catch (error) {
    return next(error);
  }
};

const getTask = async (req, res, next) => {
  try {
    const task = await Task.findByPk(req.params.id, { include: taskInclude });

    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    const allowed = await canViewTask(task, req.user);
    if (!allowed) {
      return res.status(403).json({ message: 'You do not have access to this task.' });
    }

    return res.json({ task });
  } catch (error) {
    return next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findByPk(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    const canFullyManage = await canManageTask(task, req.user);
    const isAssignee = task.assigned_to === req.user.id;

    if (!canFullyManage && !isAssignee) {
      return res.status(403).json({ message: 'You do not have permission to update this task.' });
    }

    const adminFields = ['title', 'description', 'assigned_to', 'priority', 'due_date'];
    const assigneeTouchedAdminField = adminFields.some((field) => Object.prototype.hasOwnProperty.call(req.body, field));

    if (!canFullyManage && assigneeTouchedAdminField) {
      return res.status(403).json({ message: 'Assignees can only update their own task status.' });
    }

    if (req.body.assigned_to) {
      const assignee = await User.findByPk(req.body.assigned_to);
      if (!assignee) {
        return res.status(404).json({ message: 'Assignee not found.' });
      }
    }

    await task.update({
      title: req.body.title ?? task.title,
      description: req.body.description ?? task.description,
      assigned_to: req.body.assigned_to === undefined ? task.assigned_to : req.body.assigned_to,
      status: req.body.status ?? task.status,
      priority: req.body.priority ?? task.priority,
      due_date: req.body.due_date === undefined ? task.due_date : req.body.due_date
    });

    const updatedTask = await Task.findByPk(task.id, { include: taskInclude });
    return res.json({ task: updatedTask });
  } catch (error) {
    return next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findByPk(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    const allowed = await canManageTask(task, req.user);
    if (!allowed) {
      return res.status(403).json({ message: 'Only project admins can delete tasks.' });
    }

    await task.destroy();
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};

const myTasks = async (req, res, next) => {
  try {
    const tasks = await Task.findAll({
      where: { assigned_to: req.user.id },
      include: taskInclude,
      order: [['due_date', 'ASC'], ['created_at', 'DESC']]
    });

    return res.json({ tasks });
  } catch (error) {
    return next(error);
  }
};

const overdueTasks = async (req, res, next) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const where = {
      due_date: { [Op.lt]: today },
      status: { [Op.ne]: 'done' }
    };

    if (!isGlobalAdmin(req.user)) {
      const projectIds = await scopedProjectIds(req.user);
      where[Op.or] = [
        { project_id: projectIds.length ? projectIds : 0 },
        { assigned_to: req.user.id },
        { created_by: req.user.id }
      ];
    }

    const tasks = await Task.findAll({
      where,
      include: taskInclude,
      order: [['due_date', 'ASC']]
    });

    return res.json({ tasks });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  listTasks,
  createTask,
  getTask,
  updateTask,
  deleteTask,
  myTasks,
  overdueTasks
};
