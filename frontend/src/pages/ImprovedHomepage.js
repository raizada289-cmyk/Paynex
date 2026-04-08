import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Shield, CheckCircle, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { generateRecentWithdrawals } from '../utils/mockData';

const RATES = {
  UPI: 106,
  IMPS: 106,
  CDM: 103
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
  const allWithdrawalsRef = useRef(generateRecentWithdrawals());
  const poolIndexRef = useRef(LIST_SIZE);
  const timeIndexRef = useRef(0);
  const [displayedWithdrawals, setDisplayedWithdrawals] = useState(() => {
    const initial = allWithdrawalsRef.current.slice(0, LIST_SIZE);
    return initial.map((w, i) => buildWithdrawal(w.name, i));
  });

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
    <div className="min-h-screen" data-testid="improved-homepage">
      {/* Hero Section */}
      <section className="relative py-20 sm:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-950/20 via-black to-black" />
        <div className="absolute inset-0">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl sm:text-6xl font-bold text-white mb-4 leading-tight" style={{ fontFamily: 'Outfit, sans-serif' }}>
              Sell USDT.
              <br />
              <span className="bg-gradient-to-r from-blue-400 to-purple-400 text-transparent bg-clip-text">
                Get INR Instantly.
              </span>
            </h1>
            <p className="text-xl text-slate-400 mb-4">
              Simple, fast, and secure USDT to INR exchange
            </p>
            <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/30 rounded-full px-6 py-2">
              <Shield className="text-green-400" size={18} />
              <span className="text-green-300 text-sm font-semibold">30 Days Anti-Freezing Protection Guarantee</span>
            </div>
          </motion.div>

          {/* Current Rates */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-8"
          >
            <h3 className="text-center text-white font-semibold mb-4">Current Rates</h3>
            <div className="grid grid-cols-3 gap-4">
              {Object.entries(RATES).map(([method, rate]) => (
                <div key={method} className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-xl p-4 text-center">
                  <div className="text-slate-400 text-sm mb-1">{method}</div>
                  <div className="text-white text-2xl font-bold" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                    ₹{rate}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Calculator Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="relative group"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/30 to-purple-500/30 rounded-3xl blur-2xl group-hover:blur-3xl transition-all" />
            <div className="relative bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 sm:p-12">
              <div className="mb-6">
                <label className="block text-slate-400 text-sm font-medium mb-3">Enter USDT Amount</label>
                <input
                  type="number"
                  value={usdtAmount}
                  onChange={handleUsdtChange}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-6 py-5 text-white text-3xl font-bold focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                  style={{ fontFamily: 'JetBrains Mono, monospace' }}
                />
              </div>

              <div className="flex justify-center mb-6">
                <div className="bg-slate-800 rounded-full p-3">
                  <ArrowRight className="text-blue-400 rotate-90" size={24} />
                </div>
              </div>

              <div className="mb-8">
                <label className="block text-slate-400 text-sm font-medium mb-3">You Will Receive</label>
                <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30 rounded-xl px-6 py-5">
                  <div className="text-white text-4xl font-bold" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                    ₹{inrAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                  </div>
                </div>
              </div>

              <button
                onClick={handleSellNow}
                disabled={!usdtAmount || parseFloat(usdtAmount) <= 0}
                className="w-full py-5 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold text-lg transition-all hover:shadow-2xl hover:shadow-blue-500/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                Sell Now
                <ArrowRight size={20} />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Trust Stats */}
      <section className="py-16 bg-black/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-3 gap-6">
            {[
              { label: 'Transactions', value: `${txCount.toLocaleString('en-IN')}+` },
              { label: 'Users', value: '1,200+' },
              { label: 'UPI/IMPS Rate', value: `₹${RATES.UPI}` }
            ].map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="text-center p-6 bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl"
              >
                <h3 className="text-2xl sm:text-3xl font-bold text-white mb-2" style={{ fontFamily: 'Outfit, sans-serif' }}>
                  {stat.value}
                </h3>
                <p className="text-slate-400 text-sm">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Withdrawals - Auto Updating */}
      <section className="py-16 bg-gradient-to-b from-black to-slate-950">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: 'Outfit, sans-serif' }}>
              Recent Withdrawals
            </h2>
            <p className="text-slate-400">Live transactions from our users</p>
          </motion.div>

          <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-950/50 border-b border-slate-800">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase">User</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase">Amount</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase">Method</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 relative">
                  <AnimatePresence initial={false} mode="popLayout">
                    {displayedWithdrawals.map((withdrawal) => (
                      <motion.tr
                        key={withdrawal._uid}
                        layout
                        initial={{ opacity: 0, x: -40, height: 0 }}
                        animate={{ opacity: 1, x: 0, height: 'auto' }}
                        exit={{ opacity: 0, x: 40, height: 0 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 40, mass: 0.8 }}
                        className="hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="px-6 py-4 text-slate-300">
                          {withdrawal.name}
                        </td>
                        <td className="px-6 py-4 text-white font-semibold" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                          ₹{withdrawal.amount.toLocaleString('en-IN')}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                            withdrawal.method === 'UPI'
                              ? 'bg-blue-500/20 text-blue-400'
                              : withdrawal.method === 'IMPS'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-purple-500/20 text-purple-400'
                          }`}>
                            {withdrawal.method}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="flex items-center gap-2 text-slate-400 text-sm">
                            <Clock size={14} />
                            {withdrawal.timeAgo}
                          </span>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ImprovedHomepage;