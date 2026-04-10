import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Wallet, ArrowDownToLine, ArrowUpFromLine, User, CheckCircle } from 'lucide-react';
import { startTransactionSimulator } from '../utils/transactionSimulator';
import { useBalance } from '../utils/useBalance';
import { useAuth } from '../utils/AuthContext';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [balance, refreshBalance] = useBalance();

  useEffect(() => {
    refreshBalance();
    const stopSimulator = startTransactionSimulator(refreshBalance);
    return () => stopSimulator();
  }, [refreshBalance]);

  if (!user) return null;

  const quickActions = [
    { icon: ArrowDownToLine, label: 'Deposit', desc: 'Sell USDT for INR', path: '/deposit', color: 'blue' },
    { icon: ArrowUpFromLine, label: 'Withdraw', desc: 'Withdraw INR funds', path: '/withdraw', color: 'green' },
    { icon: User, label: 'Profile', desc: 'Account & settings', path: '/profile', color: 'purple' }
  ];

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8" data-testid="dashboard-page">
      <div className="max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-1" style={{ fontFamily: 'Outfit, sans-serif' }} data-testid="dashboard-heading">
            Welcome back{user.name ? `, ${user.name}` : ''}
          </h1>
          <p className="text-slate-400 flex items-center gap-2">
            <CheckCircle size={16} className="text-green-500" />
            <span className="text-green-400 text-sm font-medium">Active</span>
            <span className="text-slate-600 mx-1">·</span>
            <span className="text-slate-500 text-sm">{user.userId}</span>
          </p>
        </motion.div>

        {/* Balance Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 rounded-2xl p-8 mb-8"
          data-testid="balance-card"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-blue-500/10 p-3 rounded-xl">
              <Wallet className="text-blue-500" size={24} />
            </div>
            <div>
              <p className="text-slate-400 text-sm">Total Balance</p>
              <h2 className="text-4xl sm:text-5xl font-bold text-white" style={{ fontFamily: 'JetBrains Mono, monospace' }} data-testid="balance-amount">
                ₹{balance.toLocaleString('en-IN')}
              </h2>
            </div>
          </div>
          <div className="flex gap-4 mt-6">
            <div className="bg-slate-800/50 rounded-xl px-5 py-3 flex-1">
              <p className="text-slate-500 text-xs mb-1">Exchange Rate</p>
              <p className="text-white font-semibold" style={{ fontFamily: 'JetBrains Mono, monospace' }}>₹106 <span className="text-slate-500 text-xs">/ USDT</span></p>
            </div>
            <div className="bg-slate-800/50 rounded-xl px-5 py-3 flex-1">
              <p className="text-slate-500 text-xs mb-1">Processing</p>
              <p className="text-white font-semibold">5-10 min</p>
            </div>
            <div className="bg-slate-800/50 rounded-xl px-5 py-3 flex-1 hidden sm:block">
              <p className="text-slate-500 text-xs mb-1">Status</p>
              <p className="text-green-400 font-semibold flex items-center gap-1"><CheckCircle size={14} /> Verified</p>
            </div>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h2 className="text-lg font-semibold text-white mb-4" data-testid="quick-actions-heading">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {quickActions.map((action) => {
              const Icon = action.icon;
              const colors = {
                blue: 'from-blue-500/10 to-blue-600/5 border-blue-500/30 hover:border-blue-500/60',
                green: 'from-green-500/10 to-green-600/5 border-green-500/30 hover:border-green-500/60',
                purple: 'from-purple-500/10 to-purple-600/5 border-purple-500/30 hover:border-purple-500/60'
              };
              const iconColors = { blue: 'text-blue-500', green: 'text-green-500', purple: 'text-purple-500' };
              return (
                <motion.button
                  key={action.label}
                  onClick={() => navigate(action.path)}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className={`bg-gradient-to-br ${colors[action.color]} border rounded-2xl p-6 text-left transition-all`}
                  data-testid={`quick-action-${action.label.toLowerCase()}`}
                >
                  <Icon size={28} className={`${iconColors[action.color]} mb-3`} />
                  <p className="text-white font-semibold mb-1">{action.label}</p>
                  <p className="text-slate-400 text-sm">{action.desc}</p>
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
