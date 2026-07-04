import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Info, Trash2, X } from 'lucide-react';

const icons = { danger: Trash2, warning: AlertTriangle, info: Info };
const colors = {
  danger:  { btn: 'bg-red-600 hover:bg-red-700 text-white shadow-red-600/20', icon: 'text-red-600 bg-red-50', border: 'border-red-100' },
  warning: { btn: 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-600/20', icon: 'text-amber-600 bg-amber-50', border: 'border-amber-100' },
  info:    { btn: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/20', icon: 'text-indigo-600 bg-indigo-50', border: 'border-indigo-100' },
};

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', cancelText = 'Cancel', variant = 'danger' }) => {
  const Icon = icons[variant] || icons.danger;
  const c = colors[variant] || colors.danger;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative w-full max-w-md bg-white rounded-2xl shadow-floating p-6 border border-slate-100"
          >
            <button onClick={onClose} className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
              <X className="w-5 h-5" />
            </button>

            <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-5 border ${c.icon} ${c.border}`}>
              <Icon className="w-6 h-6" />
            </div>

            <h3 className="text-xl font-bold text-slate-900 mb-2">{title}</h3>
            <p className="text-slate-500 text-sm leading-relaxed mb-8">{message}</p>

            <div className="flex gap-3">
              <button onClick={onClose}
                className="flex-1 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 hover:text-slate-900 rounded-xl transition-colors shadow-sm">
                {cancelText}
              </button>
              <button onClick={onConfirm}
                className={`flex-1 px-4 py-2.5 text-sm font-semibold rounded-xl transition-all shadow-sm ${c.btn}`}>
                {confirmText}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ConfirmDialog;
