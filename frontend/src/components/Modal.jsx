import { X } from 'lucide-react';

const Modal = ({ title, children, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/40 p-4">
    <div className="w-full max-w-xl rounded-lg bg-white shadow-soft">
      <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
        <h2 className="text-lg font-semibold text-stone-900">{title}</h2>
        <button className="btn-secondary px-3" onClick={onClose} aria-label="Close modal">
          <X size={18} />
        </button>
      </div>
      <div className="px-5 py-5">{children}</div>
    </div>
  </div>
);

export default Modal;
