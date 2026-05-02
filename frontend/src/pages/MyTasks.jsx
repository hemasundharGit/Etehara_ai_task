import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { getApiError } from '../api/client';
import { taskApi } from '../api/services';
import EmptyState from '../components/EmptyState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Spinner from '../components/Spinner.jsx';
import TaskTable from '../components/TaskTable.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const MyTasks = () => {
  const { user, isAdmin } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: 'all', priority: 'all' });

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await taskApi.myTasks();
      setTasks(data.tasks);
    } catch (error) {
      toast.error(getApiError(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const statusMatches = filters.status === 'all' || task.status === filters.status;
      const priorityMatches = filters.priority === 'all' || task.priority === filters.priority;
      return statusMatches && priorityMatches;
    });
  }, [tasks, filters]);

  const updateStatus = async (task, status) => {
    try {
      const { data } = await taskApi.update(task.id, { status });
      setTasks((current) => current.map((item) => (item.id === task.id ? data.task : item)));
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

  if (loading) return <Spinner label="Loading tasks" />;

  return (
    <>
      <PageHeader title="My Tasks" subtitle="Tasks assigned to you, filtered by status and priority." />
      <section className="mb-5 flex flex-col gap-3 rounded-lg border border-stone-200 bg-white p-4 sm:flex-row">
        <div className="space-y-1.5 sm:w-48">
          <label className="label" htmlFor="status">Status</label>
          <select id="status" className="input" value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })}>
            <option value="all">All</option>
            <option value="todo">Todo</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>
        <div className="space-y-1.5 sm:w-48">
          <label className="label" htmlFor="priority">Priority</label>
          <select id="priority" className="input" value={filters.priority} onChange={(event) => setFilters({ ...filters, priority: event.target.value })}>
            <option value="all">All</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </section>

      {filteredTasks.length ? (
        <TaskTable tasks={filteredTasks} currentUser={user} isAdmin={isAdmin} onStatusChange={updateStatus} onDelete={deleteTask} />
      ) : (
        <EmptyState title="No matching tasks" body="Change the filters or wait for tasks to be assigned." />
      )}
    </>
  );
};

export default MyTasks;
