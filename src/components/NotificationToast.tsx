import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Zap, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning';
  title: string;
  text: string;
}

interface NotificationToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const NotificationToast: React.FC<NotificationToastProps> = ({ toasts, onDismiss }) => {
  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-2 w-[340px] max-w-[calc(100vw-2rem)] pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <ToastCard key={toast.id} toast={toast} onDismiss={onDismiss} />
        ))}
      </AnimatePresence>
    </div>
  );
};

const ToastCard: React.FC<{ toast: ToastMessage; onDismiss: (id: string) => void }> = ({ toast, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), 5000);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const accentColor =
    toast.type === 'success' ? 'bg-emerald-500' :
    toast.type === 'warning' ? 'bg-amber-500' :
    'bg-indigo-500';

  return (
    <motion.div
      initial={{ opacity: 0, y: -16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92, y: -8, transition: { duration: 0.15 } }}
      className="pointer-events-auto bg-[#0e0f1f] border border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden"
    >
      {/* Header strip */}
      <div className="flex items-center justify-between px-3.5 pt-3 pb-1">
        <div className="flex items-center gap-1.5">
          <div className="h-[18px] w-[18px] rounded-[5px] bg-indigo-600 flex items-center justify-center shrink-0">
            <Zap className="h-[10px] w-[10px] text-white fill-white" />
          </div>
          <span className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-500">
            TimeBank Push
          </span>
        </div>
        <button
          onClick={() => onDismiss(toast.id)}
          className="text-slate-600 hover:text-slate-300 transition-colors cursor-pointer p-0.5"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Body */}
      <div className="px-3.5 pb-3.5 pt-1">
        <p className="text-sm font-bold text-white leading-snug">{toast.title}</p>
        <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{toast.text}</p>
      </div>

      {/* Countdown bar */}
      <motion.div
        initial={{ scaleX: 1 }}
        animate={{ scaleX: 0 }}
        transition={{ duration: 5, ease: 'linear' }}
        className={`h-[2px] origin-left ${accentColor}`}
      />
    </motion.div>
  );
};
