import React, { useEffect, useRef, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, XCircle, X } from 'lucide-react';
import { useAuth } from '../utils/AuthContext';
import { listenToUserDeposits, listenToUserWithdrawals } from '../services/firebaseService';

// Real-time, in-app notification banner.
// Watches the logged-in user's deposits & withdrawals and shows a banner
// whenever a transaction transitions to "approved" or "rejected".
// Uses localStorage to remember statuses already seen so we never re-notify
// for historical transactions or on page refresh. (No FCM / push involved.)

const NOTIFY_STATUSES = ['approved', 'rejected'];
const AUTO_DISMISS_MS = 9000;

const formatInr = (v) => `\u20b9${Number(v || 0).toLocaleString('en-IN')}`;
const formatUsdt = (v) => `${parseFloat(v || 0)} USDT`;

const NotificationBanner = () => {
  const { user } = useAuth();
  const [banners, setBanners] = useState([]);
  const seenRef = useRef({});
  const storageKey = user?.uid ? `paynex_seen_status_${user.uid}` : null;
  const idCounter = useRef(0);

  const persist = useCallback(() => {
    if (storageKey) {
      try { localStorage.setItem(storageKey, JSON.stringify(seenRef.current)); } catch (e) { /* ignore */ }
    }
  }, [storageKey]);

  const addBanner = useCallback((banner) => {
    idCounter.current += 1;
    const id = idCounter.current;
    setBanners((prev) => [...prev, { ...banner, id }]);
    setTimeout(() => {
      setBanners((prev) => prev.filter((b) => b.id !== id));
    }, AUTO_DISMISS_MS);
  }, []);

  const dismiss = (id) => setBanners((prev) => prev.filter((b) => b.id !== id));

  // Load persisted seen-status map when user changes
  useEffect(() => {
    if (!storageKey) { seenRef.current = {}; return; }
    try {
      const raw = localStorage.getItem(storageKey);
      seenRef.current = raw ? JSON.parse(raw) : {};
    } catch (e) {
      seenRef.current = {};
    }
  }, [storageKey]);

  useEffect(() => {
    if (!user?.uid) return undefined;

    const process = (docs, kind) => {
      let changed = false;
      docs.forEach((d) => {
        const key = `${kind}_${d.id}`;
        const status = String(d.status || '').toLowerCase();
        const prev = seenRef.current[key];

        if (prev === undefined) {
          // First time we see this transaction – baseline only, no notification
          seenRef.current[key] = status;
          changed = true;
          return;
        }
        if (prev !== status && NOTIFY_STATUSES.includes(status)) {
          const noun = kind === 'dep' ? 'deposit' : 'withdrawal';
          const amountText = kind === 'dep'
            ? formatUsdt(d.amountUsdt != null ? d.amountUsdt : d.amount)
            : formatInr(d.amount != null ? d.amount : d.amountInr);
          const approved = status === 'approved';
          addBanner({
            type: approved ? 'success' : 'error',
            title: 'Transaction Update',
            message: `Your ${noun} of ${amountText} has been ${approved ? 'approved' : 'rejected'}`,
          });
          seenRef.current[key] = status;
          changed = true;
        } else if (prev !== status) {
          seenRef.current[key] = status;
          changed = true;
        }
      });
      if (changed) persist();
    };

    const unsubDeposits = listenToUserDeposits(user.uid, (deps) => process(deps, 'dep'));
    const unsubWithdrawals = listenToUserWithdrawals(user.uid, (wds) => process(wds, 'wd'));

    return () => {
      unsubDeposits && unsubDeposits();
      unsubWithdrawals && unsubWithdrawals();
    };
  }, [user?.uid, addBanner, persist]);

  if (!user?.uid) return null;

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
              onClick={() => dismiss(b.id)}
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
