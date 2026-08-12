import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, XCircle, X } from 'lucide-react';
import { useNotifications } from '../utils/NotificationContext';

// Transient top-center banner shown when a transaction is approved/rejected.
// Data + sound + history are handled by NotificationContext; this only renders.
const NotificationBanner = () => {
  const { banners, dismissBanner } = useNotifications();

  if (!banners.length) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] w-full max-w-md px-3 space-y-2 pointer-events-none">
      <AnimatePresence>
        {banners.map((b) => (
          <motion.div
            key={b.id}
            initial={{ opacity: 0, y: -24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-2xl backdrop-blur-xl ${
              b.type === 'success'
                ? 'bg-green-500/15 border-green-500/40'
                : 'bg-red-500/15 border-red-500/40'
            }`}
            data-testid={`notification-banner-${b.type}`}
          >
            {b.type === 'success'
              ? <CheckCircle2 className="text-green-400 flex-shrink-0 mt-0.5" size={20} />
              : <XCircle className="text-red-400 flex-shrink-0 mt-0.5" size={20} />}
            <div className="flex-1 min-w-0">
              <p className="text-white font-semibold text-sm leading-tight">{b.title}</p>
              <p className="text-slate-200 text-sm mt-0.5">{b.message}</p>
            </div>
            <button
              onClick={() => dismissBanner(b.id)}
              className="text-slate-300 hover:text-white transition-colors flex-shrink-0"
              aria-label="Dismiss notification"
            >
              <X size={16} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default NotificationBanner;
