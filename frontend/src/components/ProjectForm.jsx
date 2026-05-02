import { useState } from 'react';

const ProjectForm = ({ onSubmit, loading }) => {
  const [form, setForm] = useState({ name: '', description: '', status: 'active' });

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const submit = (event) => {
    event.preventDefault();
    onSubmit(form);
  };

  return (
    <form className="space-y-4" onSubmit={submit}>
      <div className="space-y-1.5">
        <label className="label" htmlFor="project-name">Name</label>
        <input id="project-name" className="input" value={form.name} onChange={(event) => update('name', event.target.value)} required />
      </div>
      <div className="space-y-1.5">
        <label className="label" htmlFor="project-description">Description</label>
        <textarea id="project-description" className="input min-h-28" value={form.description} onChange={(event) => update('description', event.target.value)} />
      </div>
      <div className="space-y-1.5">
        <label className="label" htmlFor="project-status">Status</label>
        <select id="project-status" className="input" value={form.status} onChange={(event) => update('status', event.target.value)}>
          <option value="active">Active</option>
          <option value="archived">Archived</option>
        </select>
      </div>
      <div className="flex justify-end gap-3">
        <button className="btn-primary" disabled={loading}>{loading ? 'Creating...' : 'Create project'}</button>
      </div>
    </form>
  );
};

export default ProjectForm;
