import { useState } from 'react';

const TaskForm = ({ projectId, projects = [], users = [], onSubmit, loading }) => {
  const [form, setForm] = useState({
    title: '',
    description: '',
    project_id: projectId || '',
    assigned_to: '',
    status: 'todo',
    priority: 'medium',
    due_date: ''
  });

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const submit = (event) => {
    event.preventDefault();
    onSubmit({
      ...form,
      project_id: Number(form.project_id),
      assigned_to: form.assigned_to ? Number(form.assigned_to) : null,
      due_date: form.due_date || null
    });
  };

  return (
    <form className="space-y-4" onSubmit={submit}>
      <div className="space-y-1.5">
        <label className="label" htmlFor="task-title">Title</label>
        <input id="task-title" className="input" value={form.title} onChange={(event) => update('title', event.target.value)} required />
      </div>
      <div className="space-y-1.5">
        <label className="label" htmlFor="task-description">Description</label>
        <textarea id="task-description" className="input min-h-24" value={form.description} onChange={(event) => update('description', event.target.value)} />
      </div>
      {!projectId && (
        <div className="space-y-1.5">
          <label className="label" htmlFor="task-project">Project</label>
          <select id="task-project" className="input" value={form.project_id} onChange={(event) => update('project_id', event.target.value)} required>
            <option value="">Select project</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>{project.name}</option>
            ))}
          </select>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="label" htmlFor="task-assignee">Assignee</label>
          <select id="task-assignee" className="input" value={form.assigned_to} onChange={(event) => update('assigned_to', event.target.value)}>
            <option value="">Unassigned</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>{user.name} ({user.email})</option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="label" htmlFor="task-priority">Priority</label>
          <select id="task-priority" className="input" value={form.priority} onChange={(event) => update('priority', event.target.value)}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="label" htmlFor="task-status">Status</label>
          <select id="task-status" className="input" value={form.status} onChange={(event) => update('status', event.target.value)}>
            <option value="todo">Todo</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="label" htmlFor="task-due">Due Date</label>
          <input id="task-due" className="input" type="date" value={form.due_date} onChange={(event) => update('due_date', event.target.value)} />
        </div>
      </div>
      <div className="flex justify-end">
        <button className="btn-primary" disabled={loading}>{loading ? 'Creating...' : 'Create task'}</button>
      </div>
    </form>
  );
};

export default TaskForm;
