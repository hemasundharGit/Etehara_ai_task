const { Project, ProjectMember, Task } = require('../models');

const isGlobalAdmin = (user) => user?.role === 'admin';

const getProjectMembership = (projectId, userId) => {
  return ProjectMember.findOne({
    where: {
      project_id: projectId,
      user_id: userId
    }
  });
};

const canManageProject = async (project, user) => {
  if (!project || !user) return false;
  if (isGlobalAdmin(user) || project.owner_id === user.id) return true;

  const membership = await getProjectMembership(project.id, user.id);
  return membership?.role === 'admin';
};

const canViewProject = async (project, user) => {
  if (!project || !user) return false;
  if (isGlobalAdmin(user) || project.owner_id === user.id) return true;

  const membership = await getProjectMembership(project.id, user.id);
  return Boolean(membership);
};

const canViewTask = async (task, user) => {
  if (!task || !user) return false;
  if (isGlobalAdmin(user) || task.assigned_to === user.id || task.created_by === user.id) return true;

  const project = await Project.findByPk(task.project_id);
  return canViewProject(project, user);
};

const canManageTask = async (task, user) => {
  if (!task || !user) return false;
  if (isGlobalAdmin(user) || task.created_by === user.id) return true;

  const project = await Project.findByPk(task.project_id);
  return canManageProject(project, user);
};

const findTaskForUser = async (taskId, user) => {
  const task = await Task.findByPk(taskId);
  if (!task) return null;

  const allowed = await canViewTask(task, user);
  return allowed ? task : false;
};

module.exports = {
  isGlobalAdmin,
  canManageProject,
  canViewProject,
  canViewTask,
  canManageTask,
  findTaskForUser,
  getProjectMembership
};
