import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Calendar, Wallet, Copy, CheckCircle, Gift, ArrowDownToLine, ArrowUpFromLine, Clock, Eye, Users } from 'lucide-react';
import { getUser, getReferralCode, generateReferralCode, getDeposits, getWithdrawals } from '../utils/storage';
import { getReferralStats } from '../utils/referralSystem';
import { startTransactionSimulator } from '../utils/transactionSimulator';
import { useBalance } from '../utils/useBalance';
import TransactionModal from '../components/TransactionModal';

const Profile = () => {
  const navigate = useNavigate();
  const user = getUser();
  const [referralCode, setReferralCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [deposits, setDeposits] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [balance, refreshBalance] = useBalance();
  const [referralStats, setReferralStats] = useState({ totalReferrals: 0, totalRewards: 0, recentReferrals: [] });
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [transactionType, setTransactionType] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const refreshData = () => {
    setDeposits(getDeposits());
    setWithdrawals(getWithdrawals());
    refreshBalance();
    if (user) {
      setReferralStats(getReferralStats(user.userId));
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else {
      let code = getReferralCode();
      if (!code) {
        code = generateReferralCode(user.userId);
      }
      setReferralCode(code);
      refreshData();

      // Start transaction simulator
      const stopSimulator = startTransactionSimulator(refreshData);
      
      return () => stopSimulator();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, navigate]);

  if (!user) return null;

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const handleCopyReferral = () => {
    navigator.clipboard.writeText(referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTransactionClick = (transaction, type) => {
    setSelectedTransaction(transaction);
    setTransactionType(type);
    setIsModalOpen(true);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed':
        return 'text-green-500 bg-green-500/20';
      case 'Processing':
        return 'text-blue-500 bg-blue-500/20';
      case 'Pending':
        return 'text-yellow-500 bg-yellow-500/20';
      default:
        return 'text-slate-500 bg-slate-500/20';
    }
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8" data-testid="profile-page">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <button
            onClick={() => navigate('/dashboard')}
            className="text-slate-400 hover:text-white mb-6 transition-colors"
            data-testid="back-button"
          >
            ← Back to Dashboard
          </button>

          <h1
            className="text-3xl font-bold text-white mb-8"
            style={{ fontFamily: 'Outfit, sans-serif' }}
            data-testid="profile-heading"
          >
            Profile
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* User Info */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6" data-testid="user-info-card">
              <div className="bg-blue-500/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="text-blue-500" size={40} />
              </div>
              <div className="text-center space-y-3">
                <div>
                  <p className="text-slate-400 text-sm">Email</p>
                  <p className="text-white" data-testid="profile-email">{user.email}</p>
                </div>
                <div>
                  <p className="text-slate-400 text-sm">User ID</p>
                  <p className="text-white font-semibold" style={{ fontFamily: 'JetBrains Mono, monospace' }} data-testid="profile-user-id">
                    {user.userId}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400 text-sm">Join Date</p>
                  <p className="text-white" data-testid="profile-join-date">{formatDate(user.joinDate)}</p>
                </div>
              </div>
            </div>

            {/* Balance & Rewards */}
            <div className="bg-gradient-to-br from-blue-600 to-blue-800 border border-blue-500 rounded-xl p-6" data-testid="balance-rewards-card">
              <h3 className="text-blue-100 font-semibold mb-4">Total Balance</h3>
              <p
                className="text-4xl font-bold text-white mb-6"
                style={{ fontFamily: 'JetBrains Mono, monospace' }}
                data-testid="profile-balance"
              >
                ₹{balance.toLocaleString('en-IN')}
              </p>
              <div>
                <p className="text-blue-100 text-sm mb-2">Referral Rewards</p>
                <p className="text-2xl font-bold text-white" data-testid="profile-rewards">
                  ₹{referralStats.totalRewards.toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            {/* Referral */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6" data-testid="referral-card">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-purple-500/10 w-12 h-12 rounded-lg flex items-center justify-center">
                  <Gift className="text-purple-500" size={24} />
                </div>
                <div>
                  <h3 className="text-white font-semibold">Referral Code</h3>
                  <p className="text-slate-400 text-xs">{referralStats.totalReferrals} referrals</p>
                </div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 mb-3">
                <p
                  className="text-center text-slate-300 font-semibold text-lg"
                  style={{ fontFamily: 'JetBrains Mono, monospace' }}
                  data-testid="referral-code"
                >
                  {referralCode}
                </p>
              </div>
              <button
                onClick={handleCopyReferral}
                data-testid="copy-referral-button"
                className="w-full bg-purple-500 hover:bg-purple-600 text-white py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                {copied ? <CheckCircle size={18} /> : <Copy size={18} />}
                {copied ? 'Copied!' : 'Copy Code'}
              </button>
              <p className="text-slate-400 text-xs text-center mt-3">
                Earn rewards by inviting users
              </p>
            </div>
          </div>

          {/* History */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Deposit History */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6" data-testid="deposit-history">
              <div className="flex items-center gap-3 mb-4">
                <ArrowDownToLine className="text-blue-500" size={24} />
                <h3 className="text-white font-semibold">Deposit History</h3>
              </div>
              {deposits.length === 0 ? (
                <p className="text-slate-400 text-center py-8" data-testid="no-deposits-message">No deposits yet</p>
              ) : (
                <div className="space-y-3">
                  {deposits.slice(0, 5).map((deposit) => (
                    <div
                      key={deposit.id}
                      onClick={() => handleTransactionClick(deposit, 'deposit')}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-3 cursor-pointer hover:border-blue-500/50 transition-colors group"
                      data-testid={`deposit-item-${deposit.id}`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-white font-semibold" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                          {deposit.amount} USDT
                        </span>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs px-2 py-1 rounded ${getStatusColor(deposit.status)}`}>
                            {deposit.status}
                          </span>
                          <Eye size={14} className="text-slate-500 group-hover:text-blue-500 transition-colors" />
                        </div>
                      </div>
                      <p className="text-slate-400 text-xs">{formatDate(deposit.timestamp)}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Withdrawal History */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6" data-testid="withdrawal-history">
              <div className="flex items-center gap-3 mb-4">
                <ArrowUpFromLine className="text-green-500" size={24} />
                <h3 className="text-white font-semibold">Withdrawal History</h3>
              </div>
              {withdrawals.length === 0 ? (
                <p className="text-slate-400 text-center py-8" data-testid="no-withdrawals-message">No withdrawals yet</p>
              ) : (
                <div className="space-y-3">
                  {withdrawals.slice(0, 5).map((withdrawal) => (
                    <div
                      key={withdrawal.id}
                      onClick={() => handleTransactionClick(withdrawal, 'withdrawal')}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-3 cursor-pointer hover:border-green-500/50 transition-colors group"
                      data-testid={`withdrawal-item-${withdrawal.id}`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-white font-semibold" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                          ₹{withdrawal.amount}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs px-2 py-1 rounded ${getStatusColor(withdrawal.status)}`}>
                            {withdrawal.status}
                          </span>
                          <Eye size={14} className="text-slate-500 group-hover:text-green-500 transition-colors" />
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <p className="text-slate-400 text-xs">{withdrawal.method}</p>
                        <p className="text-slate-400 text-xs">{formatDate(withdrawal.timestamp)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Transaction Modal */}
          <TransactionModal
            transaction={selectedTransaction}
            type={transactionType}
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
          />
        </motion.div>
      </div>
    </div>
  );
};

export default Profile;