const Spinner = ({ label = 'Loading' }) => (
  <div className="flex items-center gap-3 text-sm font-medium text-stone-600">
    <span className="h-5 w-5 animate-spin rounded-full border-2 border-stone-300 border-t-teal-700" aria-hidden="true" />
    {label}
  </div>
);

export default Spinner;
