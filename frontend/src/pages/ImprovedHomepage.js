import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Shield, CheckCircle, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { generateRecentWithdrawals } from '../utils/mockData';
import RatesUpdatedStamp from '../components/RatesUpdatedStamp';
import IndependenceAccents from '../components/IndependenceAccents';

const RATES = {
  UPI: 115,
  IMPS: 115,
  CDM: 112
};

const LIST_SIZE = 8;

const isNightTime = () => {
  const hour = new Date().getHours();
  return hour >= 22 || hour < 10;
};

const getRandomDelay = () => {
  if (isNightTime()) return Math.floor(Math.random() * 20001) + 20000;
  return Math.floor(Math.random() * 18001) + 2000;
};

const getMethod = () => {
  const r = Math.random();
  if (r < 0.60) return 'UPI';
  if (r < 0.90) return 'IMPS';
  return 'CDM';
};

const getAmountForMethod = (method) => {
  switch (method) {
    case 'UPI': return Math.floor(Math.random() * (30000 - 1100 + 1)) + 1100;
    case 'IMPS': return Math.floor(Math.random() * (70000 - 30000 + 1)) + 30000;
    case 'CDM': return Math.floor(Math.random() * (80000 - 50000 + 1)) + 50000;
    default: return 1100;
  }
};

const getTimeAgo = (idx) => {
  const mins = [1, 2, 3, 5, 7, 10, 14, 18, 22, 28, 35, 42, 55];
  const m = mins[idx % mins.length] + Math.floor(Math.random() * 3);
  return m < 60 ? `${m} min ago` : `${Math.floor(m / 60)}h ago`;
};

const getTxCount = () => {
  const BASE = 9000;
  const KEY = 'paynex_tx_counter';
  const now = Math.floor(Date.now() / 86400000);
  const stored = localStorage.getItem(KEY);
  if (stored) {
    const { count, day } = JSON.parse(stored);
    const diff = now - day;
    if (diff > 0) {
      const next = count + diff * 100;
      localStorage.setItem(KEY, JSON.stringify({ count: next, day: now }));
      return next;
    }
    return count;
  }
  localStorage.setItem(KEY, JSON.stringify({ count: BASE, day: now }));
  return BASE;
};

const buildWithdrawal = (name, idx) => {
  const method = getMethod();
  return {
    name,
    method,
    amount: getAmountForMethod(method),
    timeAgo: getTimeAgo(idx),
    _uid: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  };
};

const ImprovedHomepage = () => {
  const navigate = useNavigate();
  const [usdtAmount, setUsdtAmount] = useState('');
  const [inrAmount, setInrAmount] = useState(0);
  const [txCount] = useState(() => getTxCount());
  const [flashMethods, setFlashMethods] = useState([]);
  const allWithdrawalsRef = useRef(generateRecentWithdrawals());
  const poolIndexRef = useRef(LIST_SIZE);
  const timeIndexRef = useRef(0);
  const [displayedWithdrawals, setDisplayedWithdrawals] = useState(() => {
    const initial = allWithdrawalsRef.current.slice(0, LIST_SIZE);
    return initial.map((w, i) => buildWithdrawal(w.name, i));
  });

  // Flash rate cards whenever a rate value changes (vs. last seen values)
  useEffect(() => {
    let stored = null;
    try { stored = JSON.parse(localStorage.getItem('paynex_last_rates') || 'null'); } catch (e) { stored = null; }
    let toFlash;
    if (!stored) {
      // First visit — flash all once so the effect is visible
      toFlash = Object.keys(RATES);
    } else {
      toFlash = Object.keys(RATES).filter((m) => stored[m] !== RATES[m]);
    }
    if (toFlash.length) {
      setFlashMethods(toFlash);
      const t = setTimeout(() => setFlashMethods([]), 3000);
      try { localStorage.setItem('paynex_last_rates', JSON.stringify(RATES)); } catch (e) { /* ignore */ }
      return () => clearTimeout(t);
    }
    try { localStorage.setItem('paynex_last_rates', JSON.stringify(RATES)); } catch (e) { /* ignore */ }
    return undefined;
  }, []);

  const getNextWithdrawal = useCallback(() => {
    const pool = allWithdrawalsRef.current;
    const idx = poolIndexRef.current % pool.length;
    poolIndexRef.current = idx + 1;
    timeIndexRef.current = 0;
    return buildWithdrawal(pool[idx].name, 0);
  }, []);

  useEffect(() => {
    let timeout;
    const scheduleNext = () => {
      const delay = getRandomDelay();
      timeout = setTimeout(() => {
        const newItem = getNextWithdrawal();
        setDisplayedWithdrawals(prev => [newItem, ...prev.slice(0, LIST_SIZE - 1)]);
        scheduleNext();
      }, delay);
    };
    scheduleNext();
    return () => clearTimeout(timeout);
  }, [getNextWithdrawal]);

  const handleUsdtChange = (e) => {
    const value = e.target.value;
    setUsdtAmount(value);
    const inr = value ? parseFloat(value) * RATES.UPI : 0;
    setInrAmount(inr);
  };

  const handleSellNow = () => {
    navigate('/deposit');
  };

  return (
    <div className="min-h-screen pb-24 bg-slate-950 relative overflow-hidden">
      <IndependenceAccents />
      <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8 relative z-10">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-5xl md:text-7xl font-extrabold mb-6" style={{ fontFamily: 'Outfit, sans-serif' }}>
            <span className="bg-gradient-to-r from-blue-400 via-blue-500 to-purple-600 text-transparent bg-clip-text">
              Sell USDT.
            </span>
            <br />
            <span className="text-white">Get INR Instantly.</span>
          </h1>
          <p className="text-xl text-slate-400 mb-8 max-w-2xl mx-auto">
            Simple, fast, and secure USDT to INR exchange
          </p>
          <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/30 px-4 py-2 rounded-full">
            <Shield className="text-green-400" size={16} />
            <span className="text-green-400 text-sm font-medium">30 Days Anti-Freezing Protection Guarantee</span>
            <span className="text-sm" aria-hidden="true">🇮🇳</span>
          </div>
        </motion.div>

        {/* Current Rates */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8 max-w-4xl mx-auto"
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <h3 className="text-white font-semibold text-center">Current Rates</h3>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {Object.entries(RATES).map(([method, rate]) => (
              <div
                key={method}
                className={`bg-slate-950 rounded-xl p-4 text-center border border-slate-800 ${flashMethods.includes(method) ? 'rate-flash' : ''}`}
                data-testid={`rate-card-${method}`}
              >
                <p className="text-slate-400 text-sm mb-1">{method}</p>
                <p className="text-2xl font-bold text-blue-400">₹{rate}</p>
              </div>
            ))}
          </div>
          <div className="flex justify-center mt-4">
            <RatesUpdatedStamp />
          </div>
        </motion.div>

        {/* Calculator Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-8 mb-12 max-w-2xl mx-auto shadow-2xl"
        >
          <div className="space-y-6">
            <div>
              <label className="block text-slate-300 mb-3 font-medium">Enter USDT Amount</label>
              <input
                type="number"
                value={usdtAmount}
                onChange={handleUsdtChange}
                onWheel={(e) => e.target.blur()}
                placeholder="Enter USDT amount"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-6 py-4 text-white text-lg focus:outline-none focus:border-blue-500 transition-colors"
                style={{ fontFamily: 'JetBrains Mono, monospace' }}
              />
            </div>

            <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-6">
              <label className="block text-slate-400 mb-2 text-sm">You Will Receive</label>
              <p className="text-4xl font-bold text-blue-400" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                ₹{inrAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              </p>
            </div>

            <button
              onClick={handleSellNow}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white py-4 rounded-xl font-semibold text-lg flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5 shadow-lg"
            >
              Sell Now
              <ArrowRight size={20} />
            </button>
          </div>
        </motion.div>

        {/* Trust Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16 max-w-5xl mx-auto"
        >
          {[
            { label: 'Transactions', value: `${txCount.toLocaleString('en-IN')}+` },
            { label: 'Users', value: '1,200+' },
            { label: 'UPI/IMPS Rate', value: `₹${RATES.UPI}` }
          ].map((stat, idx) => (
            <div key={idx} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center">
              <h3 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                {stat.value}
              </h3>
              <p className="text-slate-400">{stat.label}</p>
            </div>
          ))}
        </motion.div>

        {/* Recent Withdrawals - Auto Updating */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="max-w-6xl mx-auto"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">Recent Withdrawals</h2>
            <div className="flex items-center gap-2 text-green-400">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-sm">Live transactions from our users</span>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            {/* Mobile: stacked cards */}
            <div className="sm:hidden divide-y divide-slate-800" data-testid="withdrawals-mobile-list">
              <AnimatePresence initial={false}>
                {displayedWithdrawals.map((withdrawal) => (
                  <motion.div
                    key={withdrawal._uid}
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="p-4"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 flex-shrink-0 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                          {withdrawal.name.charAt(0)}
                        </div>
                        <span className="text-white font-medium truncate">{withdrawal.name}</span>
                      </div>
                      <span className="text-green-400 font-semibold flex-shrink-0" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                        ₹{withdrawal.amount.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 bg-blue-500/10 border border-blue-500/30 text-blue-400 rounded-full text-xs">
                        {withdrawal.method}
                      </span>
                      <div className="flex items-center gap-1.5 text-slate-400 text-xs">
                        <Clock size={12} />
                        {withdrawal.timeAgo}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Desktop: table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-950 border-b border-slate-800">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-400">User</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-400">Amount</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-400">Method</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-400">Time</th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence initial={false}>
                    {displayedWithdrawals.map((withdrawal) => (
                      <motion.tr
                        key={withdrawal._uid}
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="border-b border-slate-800 hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                              {withdrawal.name.charAt(0)}
                            </div>
                            <span className="text-white font-medium">{withdrawal.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-green-400 font-semibold" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                            ₹{withdrawal.amount.toLocaleString('en-IN')}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 bg-blue-500/10 border border-blue-500/30 text-blue-400 rounded-full text-sm">
                            {withdrawal.method}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 text-slate-400 text-sm">
                            <Clock size={14} />
                            {withdrawal.timeAgo}
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ImprovedHomepage;
