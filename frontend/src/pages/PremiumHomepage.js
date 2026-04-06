import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Zap, Shield, TrendingUp, HeadphonesIcon, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getUser } from '../utils/storage';
import { fetchCryptoPrices } from '../utils/coinGeckoAPI';
import LiveCryptoTicker from '../components/LiveCryptoTicker';
import { generateRecentWithdrawals } from '../utils/mockData';

const PremiumHomepage = () => {
  const navigate = useNavigate();
  const user = getUser();
  const [cryptoPrices, setCryptoPrices] = useState({});
  const withdrawals = generateRecentWithdrawals();

  useEffect(() => {
    const loadPrices = async () => {
      const prices = await fetchCryptoPrices();
      setCryptoPrices(prices);
    };
    loadPrices();
    const interval = setInterval(loadPrices, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleStartSelling = () => {
    if (user) {
      navigate('/dashboard');
    } else {
      navigate('/register');
    }
  };

  const features = [
    { icon: Zap, title: 'Instant Processing', desc: '5-10 minute settlements', color: 'from-yellow-500 to-orange-500' },
    { icon: Shield, title: 'Bank-Grade Security', desc: 'Your assets are protected', color: 'from-blue-500 to-cyan-500' },
    { icon: TrendingUp, title: 'Best Rates', desc: 'Competitive exchange rates', color: 'from-green-500 to-emerald-500' },
    { icon: HeadphonesIcon, title: '24/7 Support', desc: 'Always here to help', color: 'from-purple-500 to-pink-500' }
  ];

  return (
    <div className="min-h-screen" data-testid="premium-homepage">
      {/* Live Ticker */}
      <LiveCryptoTicker />

      {/* Hero Section */}
      <section className="relative py-20 sm:py-32 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-b from-blue-950/20 via-black to-black" />
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1
                className="text-4xl sm:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight"
                style={{ fontFamily: 'Outfit, sans-serif' }}
                data-testid="hero-heading"
              >
                Trade USDT to INR
                <br />
                <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 text-transparent bg-clip-text">
                  Instantly & Securely
                </span>
              </h1>
              <p className="text-xl text-slate-400 mb-8 max-w-2xl mx-auto" data-testid="hero-subheading">
                India's fastest crypto exchange. Get the best rates with instant settlements.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={handleStartSelling}
                  data-testid="hero-start-button"
                  className="group px-8 py-4 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold text-lg transition-all hover:shadow-2xl hover:shadow-blue-500/30 hover:-translate-y-1 flex items-center justify-center gap-2"
                >
                  Start Trading Now
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={() => document.getElementById('rates')?.scrollIntoView({ behavior: 'smooth' })}
                  className="px-8 py-4 rounded-lg border border-slate-700 hover:border-slate-600 bg-slate-900/50 backdrop-blur-sm text-white font-semibold text-lg transition-all hover:-translate-y-1"
                >
                  View Rates
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Live Crypto Prices */}
      <section id="rates" className="py-16 bg-gradient-to-b from-black via-slate-950 to-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4" style={{ fontFamily: 'Outfit, sans-serif' }}>
              Live Exchange Rates
            </h2>
            <p className="text-slate-400">Real-time prices updated every 30 seconds</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Object.values(cryptoPrices).map((crypto, idx) => (
              <motion.div
                key={crypto.symbol}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="relative group"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all" />
                <div className="relative bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 hover:border-blue-500/50 transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-slate-400 text-sm">{crypto.name}</span>
                    <span className={`text-xs px-2 py-1 rounded ${
                      crypto.change > 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                    }`}>
                      {crypto.change > 0 ? '+' : ''}{crypto.change?.toFixed(2)}%
                    </span>
                  </div>
                  <div className="text-3xl font-bold text-white mb-1" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                    ₹{crypto.price?.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                  </div>
                  <div className="text-slate-500 text-sm">{crypto.symbol}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="group relative"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-800/50 to-slate-900/50 rounded-2xl blur-xl group-hover:blur-2xl transition-all" />
                  <div className="relative bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-all">
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4`}>
                      <Icon className="text-white" size={24} />
                    </div>
                    <h3 className="text-white font-semibold text-lg mb-2">{feature.title}</h3>
                    <p className="text-slate-400 text-sm">{feature.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recent Withdrawals */}
      <section className="py-16 bg-gradient-to-b from-black to-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4" style={{ fontFamily: 'Outfit, sans-serif' }}>
              Recent Transactions
            </h2>
            <p className="text-slate-400">Live activity from our users</p>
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
                  {withdrawals.slice(0, 10).map((withdrawal, idx) => (
                    <motion.tr
                      key={withdrawal.id}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.02 }}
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

      {/* Trust Stats */}
      <section className="py-16 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: 'Daily Volume', value: '₹25,00,000+' },
              { label: 'Active Users', value: '1,200+' },
              { label: 'Transactions', value: '5,000+' },
              { label: 'Years Experience', value: '2+' }
            ].map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="text-center"
              >
                <h3 className="text-3xl sm:text-4xl font-bold text-white mb-2" style={{ fontFamily: 'Outfit, sans-serif' }}>
                  {stat.value}
                </h3>
                <p className="text-slate-400 text-sm">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default PremiumHomepage;