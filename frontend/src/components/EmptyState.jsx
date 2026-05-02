const EmptyState = ({ title, body }) => (
  <div className="rounded-lg border border-dashed border-stone-300 bg-white p-8 text-center">
    <h3 className="text-base font-semibold text-stone-900">{title}</h3>
    {body && <p className="mt-2 text-sm text-stone-500">{body}</p>}
  </div>
);

export default EmptyState;
