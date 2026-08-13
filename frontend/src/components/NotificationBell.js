import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCircle2, XCircle, Trash2, Volume2, VolumeX, Eye, EyeOff } from 'lucide-react';
import { useNotifications } from '../utils/NotificationContext';
import { formatTxnDate } from '../utils/formatDate';

const relativeTime = (iso) => {
  const then = new Date(iso).getTime();
  if (isNaN(then)) return '';
  const diff = Math.floor((Date.now() - then) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return formatTxnDate(iso);
};

const NotificationBell = () => {
  const { notifications, unreadCount, markAllRead, clearAll, prefs, setPref } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next && unreadCount > 0) markAllRead();
  };

  const handleItemClick = (n) => {
    setOpen(false);
    if (n.txnType && n.txnId) {
      navigate(`/profile?focus=${n.txnType}-${n.txnId}`);
    } else {
      navigate('/profile');
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={toggle}
        className="relative p-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white transition-colors"
        aria-label="Notifications"
        data-testid="notification-bell"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span
            className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center"
            data-testid="notification-badge"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden z-[70]"
            data-testid="notification-dropdown"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
              <h4 className="text-white font-semibold text-sm">Notifications</h4>
              {notifications.length > 0 && (
                <button
                  onClick={clearAll}
                  className="text-slate-400 hover:text-red-400 transition-colors flex items-center gap-1 text-xs"
                  data-testid="notification-clear"
                >
                  <Trash2 size={13} /> Clear all
                </button>
              )}
            </div>

            {/* Preferences */}
            <div className="flex items-center gap-2 px-4 py-2 border-b border-slate-800 bg-slate-950/40">
              <button
                onClick={() => setPref('chimeMuted', !prefs.chimeMuted)}
                className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg transition-colors ${
                  prefs.chimeMuted ? 'bg-slate-800 text-slate-400' : 'bg-blue-500/15 text-blue-300'
                }`}
                data-testid="pref-chime"
              >
                {prefs.chimeMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
                {prefs.chimeMuted ? 'Sound off' : 'Sound on'}
              </button>
              <button
                onClick={() => setPref('bannersEnabled', !prefs.bannersEnabled)}
                className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg transition-colors ${
                  prefs.bannersEnabled ? 'bg-blue-500/15 text-blue-300' : 'bg-slate-800 text-slate-400'
                }`}
                data-testid="pref-banners"
              >
                {prefs.bannersEnabled ? <Eye size={13} /> : <EyeOff size={13} />}
                {prefs.bannersEnabled ? 'Banners on' : 'Banners off'}
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <Bell size={28} className="text-slate-600 mx-auto mb-2" />
                  <p className="text-slate-500 text-sm">No notifications yet</p>
                  <p className="text-slate-600 text-xs mt-1">Approvals and rejections will appear here.</p>
                </div>
              ) : (
                notifications.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => handleItemClick(n)}
                    className="w-full text-left flex items-start gap-3 px-4 py-3 border-b border-slate-800/60 hover:bg-slate-800/60 transition-colors cursor-pointer"
                    data-testid="notification-item"
                  >
                    {n.type === 'success'
                      ? <CheckCircle2 className="text-green-400 flex-shrink-0 mt-0.5" size={18} />
                      : <XCircle className="text-red-400 flex-shrink-0 mt-0.5" size={18} />}
                    <div className="flex-1 min-w-0">
                      <p className="text-slate-200 text-sm leading-snug">{n.message}</p>
                      <p className="text-slate-500 text-xs mt-0.5">{relativeTime(n.createdAt)}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationBell;
