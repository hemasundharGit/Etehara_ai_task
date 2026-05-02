const statusClasses = {
  todo: 'bg-stone-200 text-stone-800',
  in_progress: 'bg-amber-100 text-amber-800',
  done: 'bg-emerald-100 text-emerald-800',
  active: 'bg-teal-100 text-teal-800',
  archived: 'bg-stone-300 text-stone-800'
};

const priorityClasses = {
  low: 'bg-sky-100 text-sky-800',
  medium: 'bg-amber-100 text-amber-800',
  high: 'bg-rose-100 text-rose-800'
};

const prettify = (value) => value?.replaceAll('_', ' ') || 'Unassigned';

export const StatusBadge = ({ value }) => (
  <span className={`inline-flex min-w-20 justify-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusClasses[value] || statusClasses.todo}`}>
    {prettify(value)}
  </span>
);

export const PriorityBadge = ({ value }) => (
  <span className={`inline-flex min-w-16 justify-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${priorityClasses[value] || priorityClasses.medium}`}>
    {prettify(value)}
  </span>
);
