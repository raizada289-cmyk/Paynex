import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, TrendingUp, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getUser } from '../utils/storage';
import { generateRecentWithdrawals } from '../utils/mockData';

const EXCHANGE_RATE = 106; // ₹106 per USDT

const SimpleHomepage = () => {
  const navigate = useNavigate();
  const user = getUser();
  const [usdtAmount, setUsdtAmount] = useState('');
  const [inrAmount, setInrAmount] = useState(0);
  const withdrawals = generateRecentWithdrawals();

  const handleUsdtChange = (e) => {
    const value = e.target.value;
    setUsdtAmount(value);
    const inr = value ? parseFloat(value) * EXCHANGE_RATE : 0;
    setInrAmount(inr);
  };

  const handleSellNow = () => {
    if (!user) {
      navigate('/register');
    } else {
      navigate('/deposit');
    }
  };

  return (
    <div className="min-h-screen" data-testid="simple-homepage">
      {/* Hero Section with Calculator */}
      <section className="relative py-20 sm:py-32 overflow-hidden">
        {/* Background */}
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
            <h1
              className="text-4xl sm:text-6xl font-bold text-white mb-4 leading-tight"
              style={{ fontFamily: 'Outfit, sans-serif' }}
              data-testid="hero-heading"
            >
              Sell USDT.
              <br />
              <span className="bg-gradient-to-r from-blue-400 to-purple-400 text-transparent bg-clip-text">
                Get INR Instantly.
              </span>
            </h1>
            <p className="text-xl text-slate-400 mb-8">
              Simple, fast, and secure USDT to INR exchange
            </p>
          </motion.div>

          {/* Main Calculator Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="relative group"
            data-testid="calculator-card"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/30 to-purple-500/30 rounded-3xl blur-2xl group-hover:blur-3xl transition-all" />
            <div className="relative bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 sm:p-12">
              {/* Exchange Rate Badge */}
              <div className="flex items-center justify-center gap-2 mb-8">
                <TrendingUp className="text-green-400" size={20} />
                <span className="text-slate-300 text-sm">
                  Current Rate: <span className="text-white font-semibold" style={{ fontFamily: 'JetBrains Mono, monospace' }}>₹{EXCHANGE_RATE}</span> per USDT
                </span>
              </div>

              {/* USDT Input */}
              <div className="mb-6">
                <label className="block text-slate-400 text-sm font-medium mb-3">
                  Enter USDT Amount
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={usdtAmount}
                    onChange={handleUsdtChange}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-6 py-5 text-white text-3xl font-bold focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                    style={{ fontFamily: 'JetBrains Mono, monospace' }}
                    data-testid="usdt-input"
                  />
                  <span className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-500 text-lg font-semibold">
                    USDT
                  </span>
                </div>
              </div>

              {/* Arrow Separator */}
              <div className="flex justify-center mb-6">
                <div className="bg-slate-800 rounded-full p-3">
                  <ArrowRight className="text-blue-400 rotate-90" size={24} />
                </div>
              </div>

              {/* INR Output */}
              <div className="mb-8">
                <label className="block text-slate-400 text-sm font-medium mb-3">
                  You Will Receive
                </label>
                <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30 rounded-xl px-6 py-5">
                  <div
                    className="text-white text-4xl font-bold"
                    style={{ fontFamily: 'JetBrains Mono, monospace' }}
                    data-testid="inr-output"
                  >
                    ₹{inrAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                  </div>
                  <div className="text-slate-400 text-sm mt-1">INR</div>
                </div>
              </div>

              {/* Sell Now Button */}
              <button
                onClick={handleSellNow}
                disabled={!usdtAmount || parseFloat(usdtAmount) <= 0}
                className="w-full py-5 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold text-lg transition-all hover:shadow-2xl hover:shadow-blue-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none flex items-center justify-center gap-2"
                data-testid="sell-now-button"
              >
                Sell Now
                <ArrowRight size={20} />
              </button>

              {/* Info Text */}
              <p className="text-center text-slate-500 text-sm mt-6">
                {user ? 'Complete your deposit to sell USDT' : 'Register to start selling'}
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Trust Stats */}
      <section className="py-16 bg-black/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { label: 'Transactions', value: '5,000+' },
              { label: 'Users', value: '1,200+' },
              { label: 'Processing', value: '5-10 min' },
              { label: 'Exchange Rate', value: `₹${EXCHANGE_RATE}` }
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

      {/* Recent Withdrawals */}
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

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-950/50 border-b border-slate-800">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase">User</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase">Amount</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase">Method</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {withdrawals.slice(0, 8).map((withdrawal, idx) => (
                    <motion.tr
                      key={withdrawal.id}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.03 }}
                      className="hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="px-6 py-4 text-slate-300">{withdrawal.name}</td>
                      <td className="px-6 py-4 text-white font-semibold" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                        ₹{withdrawal.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          withdrawal.method === 'UPI' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'
                        }`}>
                          {withdrawal.method}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="flex items-center gap-2 text-green-400">
                          <CheckCircle size={16} />
                          {withdrawal.status}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default SimpleHomepage;