import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Wallet, ArrowDownToLine, ArrowUpFromLine, User, Mail, Calendar, CheckCircle } from 'lucide-react';
import { getUser, getBalance } from '../utils/storage';
import { startTransactionSimulator } from '../utils/transactionSimulator';

const Dashboard = () => {
  const navigate = useNavigate();
  const user = getUser();
  const [balance, setBalance] = useState(0);

  const refreshBalance = () => {
    setBalance(getBalance());
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else {
      refreshBalance();
      
      // Start transaction simulator
      const stopSimulator = startTransactionSimulator(refreshBalance);
      
      return () => stopSimulator();
    }
  }, [user, navigate]);

  if (!user) return null;

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const quickActions = [
    { icon: ArrowDownToLine, label: 'Deposit', path: '/deposit', color: 'blue' },
    { icon: ArrowUpFromLine, label: 'Withdraw', path: '/withdraw', color: 'green' },
    { icon: User, label: 'Profile', path: '/profile', color: 'purple' }
  ];

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8" data-testid="dashboard-page">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1
            className="text-3xl sm:text-4xl font-bold text-white mb-2"
            style={{ fontFamily: 'Outfit, sans-serif' }}
            data-testid="dashboard-heading"
          >
            Welcome to Paynex
          </h1>
          <p className="text-slate-400">Manage your crypto transactions</p>
        </motion.div>

        {/* User Card & Balance */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* User Card */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-slate-900 border border-slate-800 rounded-xl p-6"
            data-testid="user-card"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="bg-blue-500/10 w-16 h-16 rounded-full flex items-center justify-center">
                <User className="text-blue-500" size={32} />
              </div>
              <div>
                <h3 className="text-white font-semibold text-lg">User Information</h3>
                <p className="text-slate-400 text-sm">Account Details</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Mail className="text-slate-500" size={18} />
                <span className="text-slate-300" data-testid="user-email">{user.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Wallet className="text-slate-500" size={18} />
                <span className="text-slate-300" data-testid="user-id">{user.userId}</span>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="text-slate-500" size={18} />
                <span className="text-slate-300" data-testid="user-join-date">Joined {formatDate(user.joinDate)}</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="text-green-500" size={18} />
                <span className="text-green-500 font-medium">Active</span>
              </div>
            </div>
          </motion.div>

          {/* Balance Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-blue-600 to-blue-800 border border-blue-500 rounded-xl p-6"
            data-testid="balance-card"
          >
            <div className="mb-4">
              <p className="text-blue-100 text-sm mb-1">INR Balance</p>
              <h2
                className="text-5xl font-bold text-white"
                style={{ fontFamily: 'JetBrains Mono, monospace' }}
                data-testid="balance-amount"
              >
                ₹{balance.toLocaleString('en-IN')}
              </h2>
            </div>
            <p className="text-blue-100 text-sm">Withdrawable Balance</p>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="text-xl font-semibold text-white mb-4" data-testid="quick-actions-heading">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {quickActions.map((action, idx) => {
              const Icon = action.icon;
              const colorClasses = {
                blue: 'bg-blue-500/10 hover:bg-blue-500/20 border-blue-500/50 text-blue-500',
                green: 'bg-green-500/10 hover:bg-green-500/20 border-green-500/50 text-green-500',
                purple: 'bg-purple-500/10 hover:bg-purple-500/20 border-purple-500/50 text-purple-500'
              };
              return (
                <motion.button
                  key={idx}
                  onClick={() => navigate(action.path)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`border rounded-xl p-6 transition-all ${colorClasses[action.color]}`}
                  data-testid={`quick-action-${action.label.toLowerCase()}`}
                >
                  <Icon size={32} className="mb-3 mx-auto" />
                  <p className="font-semibold">{action.label}</p>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-8"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <p className="text-slate-400 text-sm mb-1">Exchange Rate</p>
              <p className="text-white text-xl font-semibold" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                \u20b9106 <span className="text-sm text-slate-500">/ USDT</span>
              </p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <p className="text-slate-400 text-sm mb-1">Processing Time</p>
              <p className="text-white text-xl font-semibold">5-10 min</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <p className="text-slate-400 text-sm mb-1">Account Status</p>
              <p className="text-green-500 text-xl font-semibold flex items-center gap-2">
                <CheckCircle size={20} />
                Verified
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;