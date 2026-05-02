import { Trash2 } from 'lucide-react';
import { PriorityBadge, StatusBadge } from './Badges.jsx';

const statuses = ['todo', 'in_progress', 'done'];

const TaskTable = ({ tasks, currentUser, isAdmin, onStatusChange, onDelete }) => (
  <div className="overflow-hidden rounded-lg border border-stone-200 bg-white">
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-stone-200 text-sm">
        <thead className="bg-stone-50 text-left text-xs font-semibold uppercase tracking-wide text-stone-500">
          <tr>
            <th className="px-4 py-3">Task</th>
            <th className="px-4 py-3">Project</th>
            <th className="px-4 py-3">Assignee</th>
            <th className="px-4 py-3">Priority</th>
            <th className="px-4 py-3">Due</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-200">
          {tasks.map((task) => {
            const canUpdate = isAdmin || task.assigned_to === currentUser?.id;
            return (
              <tr key={task.id} className="align-top">
                <td className="px-4 py-3">
                  <p className="font-semibold text-stone-900">{task.title}</p>
                  {task.description && <p className="mt-1 line-clamp-2 max-w-sm text-xs text-stone-500">{task.description}</p>}
                </td>
                <td className="px-4 py-3 text-stone-600">{task.project?.name || '-'}</td>
                <td className="px-4 py-3 text-stone-600">{task.assignee?.name || 'Unassigned'}</td>
                <td className="px-4 py-3">
                  <PriorityBadge value={task.priority} />
                </td>
                <td className="px-4 py-3 text-stone-600">{task.due_date || '-'}</td>
                <td className="px-4 py-3">
                  {canUpdate ? (
                    <select className="input min-w-36" value={task.status} onChange={(event) => onStatusChange(task, event.target.value)}>
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status.replace('_', ' ')}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <StatusBadge value={task.status} />
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  {isAdmin && (
                    <button className="btn-secondary px-3 text-rose-700" onClick={() => onDelete(task)} aria-label={`Delete ${task.title}`}>
                      <Trash2 size={16} />
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  </div>
);

export default TaskTable;
