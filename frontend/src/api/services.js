import api from './client';

export const authApi = {
  signup: (payload) => api.post('/auth/signup', payload),
  login: (payload) => api.post('/auth/login', payload),
  me: () => api.get('/auth/me')
};

export const projectApi = {
  list: () => api.get('/projects'),
  create: (payload) => api.post('/projects', payload),
  detail: (id) => api.get(`/projects/${id}`),
  update: (id, payload) => api.put(`/projects/${id}`, payload),
  remove: (id) => api.delete(`/projects/${id}`),
  addMember: (id, payload) => api.post(`/projects/${id}/members`, payload),
  removeMember: (id, userId) => api.delete(`/projects/${id}/members/${userId}`)
};

export const taskApi = {
  list: (params) => api.get('/tasks', { params }),
  create: (payload) => api.post('/tasks', payload),
  detail: (id) => api.get(`/tasks/${id}`),
  update: (id, payload) => api.put(`/tasks/${id}`, payload),
  remove: (id) => api.delete(`/tasks/${id}`),
  myTasks: () => api.get('/tasks/my-tasks'),
  overdue: () => api.get('/tasks/overdue')
};

export const userApi = {
  list: (search = '') => api.get('/users', { params: search ? { search } : {} })
};
