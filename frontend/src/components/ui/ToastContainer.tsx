import { motion, AnimatePresence } from 'motion/react';
import { useToastStore, type ToastItem } from '@/stores/useToastStore';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';
import { cn } from '@/utils/cn';

export function ToastContainer() {
  const { toasts, removeToast } = useToastStore();

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-sage shrink-0" />,
    warning: <AlertTriangle className="w-5 h-5 text-[#C98B19] shrink-0" />,
    error: <XCircle className="w-5 h-5 text-red-600 shrink-0" />,
    info: <Info className="w-5 h-5 text-terracotta shrink-0" />,
  };

  const borders = {
    success: 'border-sage/30 bg-[#F4F8F5]',
    warning: 'border-honey/40 bg-[#FCF8EE]',
    error: 'border-red-200 bg-red-50/90',
    info: 'border-terracotta/30 bg-terracotta-light/60',
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 md:px-0">
      <AnimatePresence>
        {toasts.map((toast: ToastItem) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className={cn(
              'pointer-events-auto flex items-start gap-3 p-4 rounded-xl border shadow-lg backdrop-blur-xs',
              borders[toast.type]
            )}
          >
            {icons[toast.type]}
            <div className="flex-1 min-w-0">
              {toast.title && <h4 className="text-xs font-bold text-espresso mb-0.5">{toast.title}</h4>}
              <p className="text-xs text-espresso/80 leading-relaxed">{toast.message}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="p-1 text-espresso/40 hover:text-espresso rounded-md transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
