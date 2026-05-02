import { Plus, Trash2, UserPlus } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';
import { getApiError } from '../api/client';
import { projectApi, taskApi, userApi } from '../api/services';
import { PriorityBadge, StatusBadge } from '../components/Badges.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Modal from '../components/Modal.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Spinner from '../components/Spinner.jsx';
import TaskForm from '../components/TaskForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const columns = [
  { key: 'todo', label: 'Todo' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'done', label: 'Done' }
];

const ProjectDetail = () => {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const [project, setProject] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [taskModal, setTaskModal] = useState(false);
  const [memberModal, setMemberModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [memberForm, setMemberForm] = useState({ userId: '', role: 'member' });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [projectRes, usersRes] = await Promise.all([projectApi.detail(id), userApi.list()]);
      setProject(projectRes.data.project);
      setUsers(usersRes.data.users);
    } catch (error) {
      toast.error(getApiError(error));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const canManage = isAdmin || project?.owner_id === user?.id || project?.members?.some((member) => member.id === user?.id && member.ProjectMember?.role === 'admin');

  const groupedTasks = useMemo(() => {
    const groups = { todo: [], in_progress: [], done: [] };
    project?.tasks?.forEach((task) => groups[task.status]?.push(task));
    return groups;
  }, [project]);

  const createTask = async (payload) => {
    setCreating(true);
    try {
      const { data } = await taskApi.create(payload);
      setProject((current) => ({ ...current, tasks: [data.task, ...(current.tasks || [])] }));
      setTaskModal(false);
      toast.success('Task created.');
    } catch (error) {
      toast.error(getApiError(error));
    } finally {
      setCreating(false);
    }
  };

  const updateStatus = async (task, status) => {
    try {
      const { data } = await taskApi.update(task.id, { status });
      setProject((current) => ({
        ...current,
        tasks: current.tasks.map((item) => (item.id === task.id ? data.task : item))
      }));
      toast.success('Task updated.');
    } catch (error) {
      toast.error(getApiError(error));
    }
  };

  const deleteTask = async (task) => {
    try {
      await taskApi.remove(task.id);
      setProject((current) => ({ ...current, tasks: current.tasks.filter((item) => item.id !== task.id) }));
      toast.success('Task deleted.');
    } catch (error) {
      toast.error(getApiError(error));
    }
  };

  const addMember = async (event) => {
    event.preventDefault();
    try {
      await projectApi.addMember(id, { userId: Number(memberForm.userId), role: memberForm.role });
      setMemberModal(false);
      setMemberForm({ userId: '', role: 'member' });
      await load();
      toast.success('Member added.');
    } catch (error) {
      toast.error(getApiError(error));
    }
  };

  const removeMember = async (member) => {
    try {
      await projectApi.removeMember(id, member.id);
      setProject((current) => ({ ...current, members: current.members.filter((item) => item.id !== member.id) }));
      toast.success('Member removed.');
    } catch (error) {
      toast.error(getApiError(error));
    }
  };

  if (loading) return <Spinner label="Loading project" />;
  if (!project) return <EmptyState title="Project not found" body="The project may have been removed or you may not have access." />;

  return (
    <>
      <PageHeader
        title={project.name}
        subtitle={project.description || 'No description added.'}
        action={
          canManage && (
            <div className="flex flex-wrap gap-2">
              <button className="btn-secondary" onClick={() => setMemberModal(true)}>
                <UserPlus size={16} />
                Add Member
              </button>
              {isAdmin && (
                <button className="btn-primary" onClick={() => setTaskModal(true)}>
                  <Plus size={16} />
                  New Task
                </button>
              )}
            </div>
          )
        }
      />

      <section className="mb-6 grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="rounded-lg border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Project Info</h2>
            <StatusBadge value={project.status} />
          </div>
          <p className="mt-3 text-sm text-stone-600">Owner: <span className="font-medium text-stone-900">{project.owner?.name}</span></p>
          <p className="mt-1 text-sm text-stone-600">Created: {project.created_at ? new Date(project.created_at).toLocaleDateString() : '-'}</p>
        </div>
        <div className="rounded-lg border border-stone-200 bg-white p-5">
          <h2 className="mb-3 text-lg font-semibold">Members</h2>
          <div className="space-y-2">
            {project.members?.map((member) => (
              <div key={member.id} className="flex items-center justify-between gap-3 rounded-md bg-stone-50 px-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-stone-900">{member.name}</p>
                  <p className="truncate text-xs text-stone-500">{member.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">{member.ProjectMember?.role}</span>
                  {canManage && member.id !== project.owner_id && (
                    <button className="btn-secondary px-2 py-1 text-rose-700" onClick={() => removeMember(member)} aria-label={`Remove ${member.name}`}>
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {columns.map((column) => (
          <div key={column.key} className="min-h-80 rounded-lg border border-stone-200 bg-stone-50 p-3">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wide text-stone-600">{column.label}</h2>
              <span className="rounded-full bg-white px-2 py-1 text-xs font-semibold text-stone-600">{groupedTasks[column.key]?.length || 0}</span>
            </div>
            <div className="space-y-3">
              {groupedTasks[column.key]?.map((task) => {
                const canUpdate = isAdmin || task.assigned_to === user?.id;
                return (
                  <article key={task.id} className="rounded-lg border border-stone-200 bg-white p-4">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-sm font-semibold text-stone-950">{task.title}</h3>
                      <PriorityBadge value={task.priority} />
                    </div>
                    {task.description && <p className="mt-2 line-clamp-3 text-sm text-stone-600">{task.description}</p>}
                    <div className="mt-4 space-y-2 text-xs text-stone-500">
                      <p>Assignee: {task.assignee?.name || 'Unassigned'}</p>
                      <p>Due: {task.due_date || '-'}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-2">
                      {canUpdate ? (
                        <select className="input" value={task.status} onChange={(event) => updateStatus(task, event.target.value)}>
                          <option value="todo">Todo</option>
                          <option value="in_progress">In Progress</option>
                          <option value="done">Done</option>
                        </select>
                      ) : (
                        <StatusBadge value={task.status} />
                      )}
                      {isAdmin && (
                        <button className="btn-secondary px-3 text-rose-700" onClick={() => deleteTask(task)} aria-label={`Delete ${task.title}`}>
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
              {!groupedTasks[column.key]?.length && <p className="rounded-md border border-dashed border-stone-300 bg-white p-4 text-center text-sm text-stone-500">No tasks</p>}
            </div>
          </div>
        ))}
      </section>

      {taskModal && (
        <Modal title="New Task" onClose={() => setTaskModal(false)}>
          <TaskForm projectId={Number(id)} users={project.members || users} onSubmit={createTask} loading={creating} />
        </Modal>
      )}

      {memberModal && (
        <Modal title="Add Member" onClose={() => setMemberModal(false)}>
          <form className="space-y-4" onSubmit={addMember}>
            <div className="space-y-1.5">
              <label className="label" htmlFor="member">User</label>
              <select id="member" className="input" value={memberForm.userId} onChange={(event) => setMemberForm({ ...memberForm, userId: event.target.value })} required>
                <option value="">Select user</option>
                {users.map((item) => (
                  <option key={item.id} value={item.id}>{item.name} ({item.email})</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="label" htmlFor="member-role">Project Role</label>
              <select id="member-role" className="input" value={memberForm.role} onChange={(event) => setMemberForm({ ...memberForm, role: event.target.value })}>
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="flex justify-end">
              <button className="btn-primary">Add member</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
};

export default ProjectDetail;
