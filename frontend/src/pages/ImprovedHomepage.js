import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Shield, CheckCircle, TrendingUp, Wallet } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import { getUserData, getUserDeposits, getUserWithdrawals } from '../services/firebaseService';
import { generateRecentWithdrawals } from '../utils/mockData';

const RATES = {
  UPI: 106,
  IMPS: 106,
  CDM: 103
};

const ImprovedHomepage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [usdtAmount, setUsdtAmount] = useState('');
  const [inrAmount, setInrAmount] = useState(0);
  const [selectedMethod, setSelectedMethod] = useState('UPI');
  
  // Real user data
  const [balance, setBalance] = useState(0);
  const [totalDeposits, setTotalDeposits] = useState(0);
  const [totalWithdrawals, setTotalWithdrawals] = useState(0);
  const [pendingDeposits, setPendingDeposits] = useState(0);
  const [loading, setLoading] = useState(true);
  
  // UI Demo Data (for display only - not stored in Firebase)
  const [recentWithdrawals] = useState(() => generateRecentWithdrawals().slice(0, 10));
  const [totalTxCounter] = useState(() => 8000 + Math.floor(Math.random() * 2000)); // Display: 8000-10000

  useEffect(() => {
    const fetchUserData = async () => {
      if (!user?.uid) {
        setLoading(false);
        return;
      }

      try {
        // Fetch user balance
        const userData = await getUserData(user.uid);
        if (userData.success) {
          setBalance(userData.data.balance || 0);
        }

        // Fetch deposits
        const depositsResult = await getUserDeposits(user.uid);
        if (depositsResult.success) {
          const deposits = depositsResult.deposits;
          setTotalDeposits(deposits.filter(d => d.status === 'approved').length);
          setPendingDeposits(deposits.filter(d => d.status === 'pending').length);
        }

        // Fetch withdrawals
        const withdrawalsResult = await getUserWithdrawals(user.uid);
        if (withdrawalsResult.success) {
          setTotalWithdrawals(withdrawalsResult.withdrawals.filter(w => w.status === 'approved').length);
        }
      } catch (error) {
        console.error('Error fetching homepage data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [user]);

  const calculateINR = (usdt) => {
    if (!usdt || isNaN(usdt)) return 0;
    return Math.floor(parseFloat(usdt) * RATES[selectedMethod]);
  };

  const handleUSDTChange = (e) => {
    const val = e.target.value;
    setUsdtAmount(val);
    setInrAmount(calculateINR(val));
  };

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
            Welcome to <span className="text-blue-500">Paynex</span>
          </h1>
          <p className="text-xl text-slate-400 mb-8">
            Fast & Secure Crypto to INR Exchange
          </p>

          {/* User Stats */}
          {!loading && user && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8 max-w-4xl mx-auto">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                <Wallet className="text-green-500 mx-auto mb-2" size={32} />
                <p className="text-slate-400 text-sm">Balance</p>
                <p className="text-2xl font-bold text-white">₹{balance.toLocaleString('en-IN')}</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                <TrendingUp className="text-blue-500 mx-auto mb-2" size={32} />
                <p className="text-slate-400 text-sm">Total Deposits</p>
                <p className="text-2xl font-bold text-white">{totalDeposits}</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                <CheckCircle className="text-purple-500 mx-auto mb-2" size={32} />
                <p className="text-slate-400 text-sm">Withdrawals</p>
                <p className="text-2xl font-bold text-white">{totalWithdrawals}</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                <Shield className="text-yellow-500 mx-auto mb-2" size={32} />
                <p className="text-slate-400 text-sm">Pending</p>
                <p className="text-2xl font-bold text-white">{pendingDeposits}</p>
              </div>
            </div>
          )}
        </motion.div>

        {/* Exchange Calculator */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="max-w-2xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-8 mb-12"
        >
          <h2 className="text-2xl font-bold text-white mb-6 text-center">Quick Calculator</h2>
          
          <div className="space-y-6">
            <div>
              <label className="block text-slate-300 mb-2 font-medium">Enter USDT Amount</label>
              <input
                type="number"
                value={usdtAmount}
                onChange={handleUSDTChange}
                placeholder="Enter amount in USDT"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-4 text-white text-lg focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 mb-2 font-medium">Payment Method</label>
              <div className="grid grid-cols-3 gap-3">
                {Object.keys(RATES).map((method) => (
                  <button
                    key={method}
                    onClick={() => { setSelectedMethod(method); setInrAmount(calculateINR(usdtAmount)); }}
                    className={`py-3 rounded-lg font-semibold transition-all ${
                      selectedMethod === method
                        ? 'bg-blue-500 text-white'
                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    {method}
                    <div className="text-xs mt-1">₹{RATES[method]}</div>
                  </button>
                ))}
              </div>
            </div>

            {usdtAmount && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-green-500/10 border border-green-500/30 rounded-xl p-6 text-center"
              >
                <p className="text-slate-400 text-sm mb-2">You will receive</p>
                <p className="text-4xl font-bold text-green-400">
                  ₹{inrAmount.toLocaleString('en-IN')}
                </p>
                <p className="text-slate-500 text-sm mt-2">via {selectedMethod}</p>
              </motion.div>
            )}
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4">
            <button
              onClick={() => navigate('/deposit')}
              className="flex items-center justify-center gap-2 px-6 py-4 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold transition-all hover:-translate-y-0.5"
            >
              Deposit USDT
              <ArrowRight size={18} />
            </button>
            <button
              onClick={() => navigate('/withdraw')}
              className="flex items-center justify-center gap-2 px-6 py-4 bg-purple-500 hover:bg-purple-600 text-white rounded-lg font-semibold transition-all hover:-translate-y-0.5"
            >
              Withdraw INR
              <ArrowRight size={18} />
            </button>
          </div>
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-12"
        >
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-center">
            <Shield className="text-blue-500 mx-auto mb-4" size={48} />
            <h3 className="text-xl font-bold text-white mb-2">Secure</h3>
            <p className="text-slate-400">Bank-grade security for all transactions</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-center">
            <CheckCircle className="text-green-500 mx-auto mb-4" size={48} />
            <h3 className="text-xl font-bold text-white mb-2">Fast</h3>
            <p className="text-slate-400">Quick approval and instant transfers</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-center">
            <TrendingUp className="text-purple-500 mx-auto mb-4" size={48} />
            <h3 className="text-xl font-bold text-white mb-2">Best Rates</h3>
            <p className="text-slate-400">Competitive exchange rates daily</p>
          </div>
        </motion.div>

        {/* Activity Stats - UI Demo */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="max-w-5xl mx-auto mb-12"
        >
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
            <h3 className="text-2xl font-bold text-white mb-2">Platform Activity</h3>
            <p className="text-4xl font-bold text-blue-500 mb-1">{totalTxCounter.toLocaleString()}+</p>
            <p className="text-slate-400">Successful Transactions</p>
          </div>
        </motion.div>

        {/* Recent Withdrawals - UI Demo */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="max-w-5xl mx-auto"
        >
          <h3 className="text-2xl font-bold text-white mb-6 text-center">Recent Withdrawals</h3>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="space-y-3">
              {recentWithdrawals.map((withdrawal) => (
                <div
                  key={withdrawal.id}
                  className="flex items-center justify-between bg-slate-950 border border-slate-800 rounded-lg p-4 hover:border-blue-500/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-green-500/10 p-2 rounded-full">
                      <CheckCircle className="text-green-500" size={16} />
                    </div>
                    <div>
                      <p className="text-white font-medium">{withdrawal.name}</p>
                      <p className="text-slate-500 text-sm">{withdrawal.method}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-green-400 font-semibold">₹{withdrawal.amount.toLocaleString('en-IN')}</p>
                    <p className="text-slate-500 text-xs">{withdrawal.status}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-slate-500 text-xs text-center mt-4">
              * Recent platform activity for demonstration
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ImprovedHomepage;
