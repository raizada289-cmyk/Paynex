import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Calendar, Wallet, Copy, CheckCircle, Gift, ArrowDownToLine, ArrowUpFromLine, Clock, Eye, Users, Trash2, Plus, X } from 'lucide-react';
import { getReferralCode, generateReferralCode, getDeposits, getWithdrawals, getAccounts, addAccount, deleteAccount } from '../utils/storage';
import { getReferralStats } from '../utils/referralSystem';
import { startTransactionSimulator } from '../utils/transactionSimulator';
import { useBalance } from '../utils/useBalance';
import { useAuth } from '../utils/AuthContext';
import { useToast } from '../components/ToastProvider';
import TransactionModal from '../components/TransactionModal';

const Profile = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();
  const [referralCode, setReferralCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [deposits, setDeposits] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [balance, refreshBalance] = useBalance();
  const [referralStats, setReferralStats] = useState({ totalReferrals: 0, totalRewards: 0, recentReferrals: [] });
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [transactionType, setTransactionType] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Account management
  const [accounts, setAccounts] = useState([]);
  const [showAddAccount, setShowAddAccount] = useState(false);
  const [accountType, setAccountType] = useState('upi');
  const [formData, setFormData] = useState({ name: '', bankName: '', accountNumber: '', ifsc: '', upiId: '' });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const refreshData = () => {
    setDeposits(getDeposits());
    setWithdrawals(getWithdrawals());
    setAccounts(getAccounts());
    refreshBalance();
    if (user) {
      setReferralStats(getReferralStats(user.userId));
    }
  };

  useEffect(() => {
    if (!user) return;
    let code = getReferralCode();
    if (!code) {
      code = generateReferralCode(user.userId);
    }
    setReferralCode(code);
    refreshData();

    const stopSimulator = startTransactionSimulator(refreshData);
    return () => stopSimulator();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (!user) return null;

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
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

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Completed':
        return 'text-green-400 bg-green-500/20';
      case 'Processing':
        return 'text-blue-400 bg-blue-500/20';
      case 'Pending':
        return 'text-yellow-400 bg-yellow-500/20';
      case 'Rejected':
        return 'text-red-400 bg-red-500/20';
      default:
        return 'text-slate-400 bg-slate-500/20';
    }
  };

  const handleAddAccount = (e) => {
    e.preventDefault();
    addAccount({ type: accountType, ...formData });
    setAccounts(getAccounts());
    setShowAddAccount(false);
    setFormData({ name: '', bankName: '', accountNumber: '', ifsc: '', upiId: '' });
    toast.success('Account added successfully!');
  };

  const handleDeleteAccount = () => {
    if (!deleteTarget) return;
    const updated = deleteAccount(deleteTarget);
    setAccounts(updated);
    setDeleteTarget(null);
    toast.success('Account deleted');
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8" data-testid="profile-page">
      <div className="max-w-6xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-slate-400 hover:text-white mb-6 transition-colors"
            data-testid="back-button"
          >
            ← Back to Dashboard
          </button>

          <h1 className="text-3xl font-bold text-white mb-8" style={{ fontFamily: 'Outfit, sans-serif' }} data-testid="profile-heading">
            Profile
          </h1>

          {/* Top Row: User Info + Balance + Referral */}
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

            {/* Balance */}
            <div className="bg-gradient-to-br from-blue-600 to-blue-800 border border-blue-500 rounded-xl p-6" data-testid="balance-rewards-card">
              <h3 className="text-blue-100 font-semibold mb-4">Total Balance</h3>
              <p className="text-4xl font-bold text-white mb-6" style={{ fontFamily: 'JetBrains Mono, monospace' }} data-testid="profile-balance">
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
                <p className="text-center text-slate-300 font-semibold text-lg" style={{ fontFamily: 'JetBrains Mono, monospace' }} data-testid="referral-code">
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
              <p className="text-slate-400 text-xs text-center mt-3">Earn rewards by inviting users</p>
            </div>
          </div>

          {/* Saved Accounts */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-8" data-testid="saved-accounts-section">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Wallet className="text-blue-500" size={24} />
                <h3 className="text-white font-semibold">Saved Accounts</h3>
              </div>
              <button
                onClick={() => setShowAddAccount(!showAddAccount)}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors"
                data-testid="add-account-button"
              >
                <Plus size={16} />
                Add Account
              </button>
            </div>

            {accounts.length === 0 && !showAddAccount && (
              <p className="text-slate-400 text-center py-6" data-testid="no-accounts-message">No saved accounts. Add one to get started.</p>
            )}

            {accounts.length > 0 && (
              <div className="space-y-3">
                {accounts.map((account) => (
                  <div key={account.id} className="bg-slate-950 border border-slate-800 rounded-lg p-4 flex justify-between items-start" data-testid={`account-${account.id}`}>
                    <div>
                      <p className="text-white font-medium">{account.name}</p>
                      {account.bankName && <p className="text-slate-400 text-sm mt-1">Bank: {account.bankName}</p>}
                      <p className="text-slate-400 text-sm mt-1">
                        {account.type === 'upi' ? account.upiId : `${account.accountNumber} - ${account.ifsc}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        account.type === 'upi' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'
                      }`}>
                        {account.type.toUpperCase()}
                      </span>
                      <button
                        onClick={() => setDeleteTarget(account.id)}
                        className="p-2 hover:bg-red-500/10 rounded-lg transition-colors group"
                        data-testid={`delete-account-${account.id}`}
                      >
                        <Trash2 size={16} className="text-slate-500 group-hover:text-red-400 transition-colors" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add Account Form */}
            <AnimatePresence>
              {showAddAccount && (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  onSubmit={handleAddAccount}
                  className="mt-4 bg-slate-950 border border-slate-800 rounded-lg p-4"
                >
                  <div className="mb-4">
                    <label className="block text-slate-300 mb-2 text-sm font-medium">Account Type</label>
                    <div className="flex gap-4">
                      <label className="flex items-center cursor-pointer">
                        <input type="radio" value="upi" checked={accountType === 'upi'} onChange={(e) => setAccountType(e.target.value)} className="mr-2" />
                        <span className="text-slate-300">UPI</span>
                      </label>
                      <label className="flex items-center cursor-pointer">
                        <input type="radio" value="bank" checked={accountType === 'bank'} onChange={(e) => setAccountType(e.target.value)} className="mr-2" />
                        <span className="text-slate-300">Bank Account</span>
                      </label>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <input type="text" placeholder="Account Holder Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500" />
                    {accountType === 'upi' ? (
                      <input type="text" placeholder="UPI ID (e.g., name@upi)" value={formData.upiId} onChange={(e) => setFormData({ ...formData, upiId: e.target.value })} required className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500" />
                    ) : (
                      <>
                        <input type="text" placeholder="Bank Name" value={formData.bankName} onChange={(e) => setFormData({ ...formData, bankName: e.target.value })} required className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500" />
                        <input type="text" placeholder="Account Number" value={formData.accountNumber} onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })} required className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500" />
                        <input type="text" placeholder="IFSC Code" value={formData.ifsc} onChange={(e) => setFormData({ ...formData, ifsc: e.target.value })} required className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500" />
                      </>
                    )}
                    <div className="flex gap-2">
                      <button type="submit" className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg transition-colors">Save Account</button>
                      <button type="button" onClick={() => setShowAddAccount(false)} className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2 rounded-lg transition-colors">Cancel</button>
                    </div>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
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
                  {deposits.slice(0, 10).map((deposit) => (
                    <div
                      key={deposit.id}
                      onClick={() => handleTransactionClick(deposit, 'deposit')}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-4 cursor-pointer hover:border-blue-500/50 transition-colors group"
                      data-testid={`deposit-item-${deposit.id}`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className="text-white font-semibold" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                            {deposit.amount} USDT
                          </span>
                          {deposit.inrAmount && (
                            <span className="text-slate-400 text-sm ml-2">
                              ≈ ₹{deposit.inrAmount.toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${getStatusBadge(deposit.status)}`}>
                          {deposit.status}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <p className="text-slate-500 text-xs" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                          TxID: {deposit.id}
                        </p>
                        <p className="text-slate-500 text-xs">{formatDateTime(deposit.timestamp)}</p>
                      </div>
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
                  {withdrawals.slice(0, 10).map((withdrawal) => (
                    <div
                      key={withdrawal.id}
                      onClick={() => handleTransactionClick(withdrawal, 'withdrawal')}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-4 cursor-pointer hover:border-green-500/50 transition-colors group"
                      data-testid={`withdrawal-item-${withdrawal.id}`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-white font-semibold" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                          ₹{(withdrawal.amount || 0).toLocaleString('en-IN')}
                        </span>
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${getStatusBadge(withdrawal.status)}`}>
                          {withdrawal.status}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className={`text-xs px-2 py-0.5 rounded ${
                          withdrawal.method === 'UPI' ? 'bg-blue-500/20 text-blue-400'
                            : withdrawal.method === 'IMPS' ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-purple-500/20 text-purple-400'
                        }`}>
                          {withdrawal.method}
                        </span>
                        <p className="text-slate-500 text-xs">{formatDateTime(withdrawal.timestamp)}</p>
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

          {/* Delete Confirmation Modal */}
          <AnimatePresence>
            {deleteTarget && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
                onClick={() => setDeleteTarget(null)}
                data-testid="delete-confirm-overlay"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  onClick={e => e.stopPropagation()}
                  className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-sm w-full shadow-2xl"
                  data-testid="delete-confirm-modal"
                >
                  <div className="text-center">
                    <div className="bg-red-500/10 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Trash2 className="text-red-400" size={24} />
                    </div>
                    <h3 className="text-white font-semibold text-lg mb-2">Delete this account?</h3>
                    <p className="text-slate-400 text-sm mb-6">This action cannot be undone.</p>
                    <div className="flex gap-3">
                      <button
                        onClick={handleDeleteAccount}
                        className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2.5 rounded-lg font-semibold transition-colors"
                        data-testid="delete-confirm-yes"
                      >
                        Yes, Delete
                      </button>
                      <button
                        onClick={() => setDeleteTarget(null)}
                        className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2.5 rounded-lg font-semibold transition-colors"
                        data-testid="delete-confirm-cancel"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};

export default Profile;
