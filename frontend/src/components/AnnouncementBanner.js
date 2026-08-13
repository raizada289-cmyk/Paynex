import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Megaphone, X } from 'lucide-react';
import { useAuth } from '../utils/AuthContext';
import { listenToActiveBroadcast } from '../services/firebaseService';

// Global announcement banner driven by an admin broadcast (Firestore
// "broadcasts" collection). Dismissible per-broadcast via localStorage.
const DISMISS_KEY = 'paynex_broadcast_dismissed';

const AnnouncementBanner = () => {
  const { user } = useAuth();
  const [broadcast, setBroadcast] = useState(null);
  const [dismissedId, setDismissedId] = useState(() => {
    try { return localStorage.getItem(DISMISS_KEY); } catch (e) { return null; }
  });

  useEffect(() => {
    if (!user?.uid) { setBroadcast(null); return undefined; }
    const unsub = listenToActiveBroadcast((b) => setBroadcast(b));
    return () => unsub && unsub();
  }, [user?.uid]);

  const dismiss = () => {
    if (broadcast?.id) {
      try { localStorage.setItem(DISMISS_KEY, broadcast.id); } catch (e) { /* ignore */ }
      setDismissedId(broadcast.id);
    }
  };

  const visible = user?.uid && broadcast && broadcast.message && broadcast.id !== dismissedId;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="bg-amber-500/15 border-b border-amber-500/30 overflow-hidden"
          data-testid="announcement-banner"
        >
          <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center gap-3 relative">
            <Megaphone size={17} className="text-amber-400 flex-shrink-0" />
            <p className="text-amber-100 text-sm font-medium flex-1 pr-6">{broadcast.message}</p>
            <button
              onClick={dismiss}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-amber-300/80 hover:text-white transition-colors"
              aria-label="Dismiss announcement"
              data-testid="announcement-dismiss"
            >
              <X size={16} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AnnouncementBanner;
