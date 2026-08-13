import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { listenToUserDeposits, listenToUserWithdrawals } from '../services/firebaseService';

const NotificationContext = createContext(null);

const NOTIFY_STATUSES = ['approved', 'rejected'];
const AUTO_DISMISS_MS = 9000;
const HISTORY_CAP = 50;

const formatInr = (v) => `\u20b9${Number(v || 0).toLocaleString('en-IN')}`;
const formatUsdt = (v) => `${parseFloat(v || 0)} USDT`;

// ── Soft chime via Web Audio (no asset needed) ──
let audioCtx = null;
const playChime = () => {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = audioCtx || new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const notes = [
      { f: 659.25, t: 0 },     // E5
      { f: 987.77, t: 0.12 },  // B5
    ];
    notes.forEach(({ f, t }) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0, now + t);
      gain.gain.linearRampToValueAtTime(0.14, now + t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + t + 0.35);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + t);
      osc.stop(now + t + 0.4);
    });
  } catch (e) {
    /* ignore audio errors (autoplay policy etc.) */
  }
};

export const NotificationProvider = ({ children }) => {
  const { user } = useAuth();
  const uid = user?.uid || null;

  const [notifications, setNotifications] = useState([]); // history, newest first
  const [banners, setBanners] = useState([]);             // transient
  const [prefs, setPrefs] = useState(() => {
    try {
      return { chimeMuted: false, bannersEnabled: true, ...(JSON.parse(localStorage.getItem('paynex_notif_prefs') || '{}')) };
    } catch (e) {
      return { chimeMuted: false, bannersEnabled: true };
    }
  });
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;

  const setPref = useCallback((key, val) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: val };
      try { localStorage.setItem('paynex_notif_prefs', JSON.stringify(next)); } catch (e) { /* ignore */ }
      return next;
    });
  }, []);

  const seenRef = useRef({});
  const bannerId = useRef(0);

  const seenKey = uid ? `paynex_seen_status_${uid}` : null;
  const histKey = uid ? `paynex_notifications_${uid}` : null;

  const persistSeen = useCallback(() => {
    if (seenKey) {
      try { localStorage.setItem(seenKey, JSON.stringify(seenRef.current)); } catch (e) { /* ignore */ }
    }
  }, [seenKey]);

  const persistHistory = useCallback((list) => {
    if (histKey) {
      try { localStorage.setItem(histKey, JSON.stringify(list)); } catch (e) { /* ignore */ }
    }
  }, [histKey]);

  // Load persisted state when the user changes
  useEffect(() => {
    if (!uid) {
      seenRef.current = {};
      setNotifications([]);
      setBanners([]);
      return;
    }
    try {
      seenRef.current = JSON.parse(localStorage.getItem(seenKey) || '{}');
    } catch (e) { seenRef.current = {}; }
    try {
      setNotifications(JSON.parse(localStorage.getItem(histKey) || '[]'));
    } catch (e) { setNotifications([]); }
  }, [uid, seenKey, histKey]);

  const dismissBanner = useCallback((id) => {
    setBanners((prev) => prev.filter((b) => b.id !== id));
  }, []);

  const notify = useCallback((payload) => {
    const p = prefsRef.current;
    // transient banner (respects preference)
    if (p.bannersEnabled) {
      bannerId.current += 1;
      const bId = bannerId.current;
      setBanners((prev) => [...prev, { ...payload, id: bId }]);
      setTimeout(() => dismissBanner(bId), AUTO_DISMISS_MS);
    }

    // history entry (always recorded)
    const entry = {
      id: payload.key,
      type: payload.type,
      title: payload.title,
      message: payload.message,
      txnType: payload.txnType || null,
      txnId: payload.txnId || null,
      createdAt: new Date().toISOString(),
      read: false,
    };
    setNotifications((prev) => {
      const next = [entry, ...prev.filter((n) => n.id !== entry.id)].slice(0, HISTORY_CAP);
      persistHistory(next);
      return next;
    });

    if (!p.chimeMuted) playChime();
  }, [dismissBanner, persistHistory]);

  // Watch deposits & withdrawals for status transitions
  useEffect(() => {
    if (!uid) return undefined;

    const process = (docs, kind) => {
      let changed = false;
      docs.forEach((d) => {
        const key = `${kind}_${d.id}`;
        const status = String(d.status || '').toLowerCase();
        const prev = seenRef.current[key];

        if (prev === undefined) {
          seenRef.current[key] = status; // baseline — no notification
          changed = true;
          return;
        }
        if (prev !== status && NOTIFY_STATUSES.includes(status)) {
          const noun = kind === 'dep' ? 'deposit' : 'withdrawal';
          const amountText = kind === 'dep'
            ? formatUsdt(d.amountUsdt != null ? d.amountUsdt : d.amount)
            : formatInr(d.amount != null ? d.amount : d.amountInr);
          const approved = status === 'approved';
          notify({
            key: `${key}_${status}`,
            type: approved ? 'success' : 'error',
            title: 'Transaction Update',
            message: `Your ${noun} of ${amountText} has been ${approved ? 'approved' : 'rejected'}`,
            txnType: kind === 'dep' ? 'deposit' : 'withdrawal',
            txnId: d.id,
          });
          seenRef.current[key] = status;
          changed = true;
        } else if (prev !== status) {
          seenRef.current[key] = status;
          changed = true;
        }
      });
      if (changed) persistSeen();
    };

    const unsubDep = listenToUserDeposits(uid, (deps) => process(deps, 'dep'));
    const unsubWd = listenToUserWithdrawals(uid, (wds) => process(wds, 'wd'));
    return () => {
      unsubDep && unsubDep();
      unsubWd && unsubWd();
    };
  }, [uid, notify, persistSeen]);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, read: true }));
      persistHistory(next);
      return next;
    });
  }, [persistHistory]);

  const clearAll = useCallback(() => {
    setNotifications([]);
    persistHistory([]);
  }, [persistHistory]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const value = {
    notifications,
    unreadCount,
    banners,
    dismissBanner,
    markAllRead,
    clearAll,
    prefs,
    setPref,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
  return ctx;
};
