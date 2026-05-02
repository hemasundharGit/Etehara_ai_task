import { CheckCircle2, Clock3, FolderKanban, ListTodo } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { getApiError } from '../api/client';
import { projectApi, taskApi } from '../api/services';
import EmptyState from '../components/EmptyState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Spinner from '../components/Spinner.jsx';
import TaskTable from '../components/TaskTable.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const metricConfig = [
  { key: 'total', label: 'Total Tasks', icon: ListTodo, color: 'text-teal-700' },
  { key: 'done', label: 'Completed', icon: CheckCircle2, color: 'text-emerald-700' },
  { key: 'inProgress', label: 'In Progress', icon: Clock3, color: 'text-amber-700' },
  { key: 'overdue', label: 'Overdue', icon: Clock3, color: 'text-rose-700' }
];

const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [overdue, setOverdue] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [taskRes, projectRes, overdueRes] = await Promise.all([taskApi.list(), projectApi.list(), taskApi.overdue()]);
      setTasks(taskRes.data.tasks);
      setProjects(projectRes.data.projects);
      setOverdue(overdueRes.data.tasks);
    } catch (error) {
      toast.error(getApiError(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const metrics = useMemo(
    () => ({
      total: tasks.length,
      done: tasks.filter((task) => task.status === 'done').length,
      inProgress: tasks.filter((task) => task.status === 'in_progress').length,
      overdue: overdue.length
    }),
    [tasks, overdue]
  );

  const updateStatus = async (task, status) => {
    try {
      await taskApi.update(task.id, { status });
      setTasks((current) => current.map((item) => (item.id === task.id ? { ...item, status } : item)));
      toast.success('Task updated.');
    } catch (error) {
      toast.error(getApiError(error));
    }
  };

  const deleteTask = async (task) => {
    try {
      await taskApi.remove(task.id);
      setTasks((current) => current.filter((item) => item.id !== task.id));
      toast.success('Task deleted.');
    } catch (error) {
      toast.error(getApiError(error));
    }
  };

  if (loading) {
    return <Spinner label="Loading dashboard" />;
  }

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Live project and task health across your workspace." />
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metricConfig.map((metric) => {
          const Icon = metric.icon;
          return (
            <div key={metric.key} className="rounded-lg border border-stone-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-stone-500">{metric.label}</p>
                <Icon size={20} className={metric.color} />
              </div>
              <p className="mt-4 text-3xl font-bold text-stone-950">{metrics[metric.key]}</p>
            </div>
          );
        })}
      </section>

      <section className="mt-8 grid gap-6 xl:grid-cols-[1fr_320px]">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Recent Tasks</h2>
            <Link className="text-sm font-semibold text-teal-700 hover:text-teal-800" to="/my-tasks">My tasks</Link>
          </div>
          {tasks.length ? (
            <TaskTable tasks={tasks.slice(0, 8)} currentUser={user} isAdmin={isAdmin} onStatusChange={updateStatus} onDelete={deleteTask} />
          ) : (
            <EmptyState title="No tasks yet" body="Create a project and add tasks to start tracking work." />
          )}
        </div>
        <aside>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Projects</h2>
            <Link className="text-sm font-semibold text-teal-700 hover:text-teal-800" to="/projects">View all</Link>
          </div>
          <div className="space-y-3">
            {projects.slice(0, 5).map((project) => (
              <Link key={project.id} to={`/projects/${project.id}`} className="flex items-center gap-3 rounded-lg border border-stone-200 bg-white p-4 transition hover:border-teal-300">
                <FolderKanban size={18} className="text-teal-700" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-stone-900">{project.name}</p>
                  <p className="text-xs text-stone-500">{project.members?.length || 0} members</p>
                </div>
              </Link>
            ))}
            {!projects.length && <EmptyState title="No projects" body="Admin users can create the first project." />}
          </div>
        </aside>
      </section>
    </>
  );
};

export default Dashboard;
