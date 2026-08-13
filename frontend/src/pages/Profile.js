import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { User, Mail, Wallet, Copy, CheckCircle, Gift, ArrowDownToLine, ArrowUpFromLine, Trash2, Plus, Camera, Link2, Users, X, Send, MessageCircle, Clock, TrendingUp, Award } from 'lucide-react';
import { listenToUserDeposits, listenToUserWithdrawals, listenToUserBalance, getUserAccounts, addUserAccount, deleteUserAccount, listenReferrals, listenReferralCommissions } from '../services/firebaseService';
import { useAuth } from '../utils/AuthContext';
import { useToast } from '../components/ToastProvider';
import TransactionModal from '../components/TransactionModal';
import { formatTxnDate } from '../utils/formatDate';
import { DISPLAY_RATE } from '../utils/currency';

const Profile = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, updateUser, refreshUser } = useAuth();
  const toast = useToast();
  const fileInputRef = useRef(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [deposits, setDeposits] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [transactionType, setTransactionType] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [focusId, setFocusId] = useState(null);

  // Deep-link focus: /profile?focus=deposit-<id> or withdrawal-<id>
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const focus = params.get('focus');
    if (!focus) return;
    setFocusId(focus);
    const el = document.getElementById(`txn-${focus}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    const t = setTimeout(() => setFocusId(null), 3500);
    return () => clearTimeout(t);
  }, [location.search, deposits, withdrawals]);

  // Referral system — real-time from Firestore
  const [referrals, setReferrals] = useState([]);
  const [commissions, setCommissions] = useState([]);
  const referralCode = user?.userId || 'PAYNEX001';
  const referralLink = `https://paynex.cfd/register?ref=${referralCode}`;

  useEffect(() => {
    if (!user?.uid) return;
    const unsubR = listenReferrals(user.uid, setReferrals);
    const unsubC = listenReferralCommissions(user.uid, setCommissions);
    return () => { try { unsubR && unsubR(); } catch (e) { /* noop */ } try { unsubC && unsubC(); } catch (e) { /* noop */ } };
  }, [user?.uid]);

  const referralStats = {
    totalReferrals: referrals.length,
    registeredReferrals: referrals.length,
    withDeposit: referrals.filter(r => (r.depositCount || 0) > 0).length,
    pendingDeposit: referrals.filter(r => (r.pendingDepositInr || 0) > 0 || r.status === 'deposit_pending').length,
    totalRewards: commissions.reduce((s, c) => s + (c.commissionInr || 0), 0),
    totalVolume: referrals.reduce((s, r) => s + (r.totalApprovedInr || 0), 0),
  };

  const referralStatusLabel = (r) => {
    if ((r.depositCount || 0) > 0) return { text: 'Referral Successful', cls: 'bg-green-500/15 text-green-400 border-green-500/30' };
    if ((r.pendingDepositInr || 0) > 0 || r.status === 'deposit_pending') return { text: 'Deposit Pending', cls: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30' };
    return { text: 'Registered', cls: 'bg-blue-500/15 text-blue-400 border-blue-500/30' };
  };

  const [accounts, setAccounts] = useState([]);
  const [showAddAccount, setShowAddAccount] = useState(false);
  const [accountType, setAccountType] = useState('upi');
  const [formData, setFormData] = useState({ name: '', bankName: '', accountNumber: '', ifsc: '', upiId: '' });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [copiedModalLink, setCopiedModalLink] = useState(false);

  const refreshData = () => {
    // Accounts are loaded in the useEffect below from Firestore
  };

  // Real-time listeners for deposits, withdrawals, and balance
  useEffect(() => {
    if (!user?.uid) {
      setLoading(false);
      return;
    }
    
    // Set up onSnapshot listeners
    const unsubDeposits = listenToUserDeposits(user.uid, (deps) => {
      setDeposits(deps);
    });
    
    const unsubWithdrawals = listenToUserWithdrawals(user.uid, (wdrs) => {
      setWithdrawals(wdrs);
    });
    
    const unsubBalance = listenToUserBalance(user.uid, (bal) => {
      setBalance(bal);
      setLoading(false);
    });
    
    // Load accounts from Firestore
    getUserAccounts(user.uid).then(result => {
      if (result.success) setAccounts(result.accounts);
    });
    
    setLoading(false);
    
    // Cleanup listeners on unmount
    return () => {
      unsubDeposits();
      unsubWithdrawals();
      unsubBalance();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid]);

  if (!user) return null;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(referralCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopiedLink(true);
    toast.success('Referral link copied!');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be under 2MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      updateUser({ profileImage: ev.target.result });
      toast.success('Profile photo updated!');
    };
    reader.readAsDataURL(file);
  };

  const formatDateTime = (txn) => formatTxnDate(txn);

  const handleTransactionClick = (transaction, type) => {
    setSelectedTransaction(transaction);
    setTransactionType(type);
    setIsModalOpen(true);
  };

  const STATUS_LABELS = {
    pending: 'Pending',
    approved: 'Approved',
    rejected: 'Rejected',
    completed: 'Completed',
    processing: 'Processing',
  };

  const getStatusLabel = (status) => {
    if (!status) return 'Pending';
    return STATUS_LABELS[String(status).toLowerCase()] || status;
  };

  const getStatusBadge = (status) => {
    const map = {
      approved: 'text-green-400 bg-green-500/20',
      completed: 'text-green-400 bg-green-500/20',
      processing: 'text-blue-400 bg-blue-500/20',
      pending: 'text-yellow-400 bg-yellow-500/20',
      rejected: 'text-red-400 bg-red-500/20',
    };
    return map[String(status || '').toLowerCase()] || 'text-yellow-400 bg-yellow-500/20';
  };

  const handleAddAccount = async (e) => {
    e.preventDefault();
    if (!user?.uid) return;
    const result = await addUserAccount(user.uid, { type: accountType, ...formData });
    if (result.success) {
      setAccounts(result.accounts);
      setShowAddAccount(false);
      setFormData({ name: '', bankName: '', accountNumber: '', ifsc: '', upiId: '' });
      toast.success('Account added!');
    } else {
      toast.error(result.error || 'Failed to add account');
    }
  };

  const handleDeleteAccount = async () => {
    if (!deleteTarget || !user?.uid) return;
    const result = await deleteUserAccount(user.uid, deleteTarget);
    if (result.success) {
      setAccounts(result.accounts);
      setDeleteTarget(null);
      toast.success('Account deleted');
    } else {
      toast.error(result.error || 'Failed to delete account');
    }
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8" data-testid="profile-page">
      <div className="max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold text-white mb-8" style={{ fontFamily: 'Outfit, sans-serif' }} data-testid="profile-heading">
            Profile
          </h1>

          {/* Top Row: Profile Info + Balance + Referral */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Profile Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6" data-testid="user-info-card">
              <div className="flex flex-col items-center mb-5">
                <div className="relative group cursor-pointer mb-3" onClick={() => fileInputRef.current?.click()} data-testid="profile-image-container">
                  {user.profileImage ? (
                    <img src={user.profileImage} alt="Profile" className="w-20 h-20 rounded-full object-cover border-2 border-slate-700" />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-blue-500/10 flex items-center justify-center border-2 border-slate-700">
                      <User className="text-blue-500" size={36} />
                    </div>
                  )}
                  <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera size={20} className="text-white" />
                  </div>
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" data-testid="profile-image-input" />
                </div>
                {user.name && <p className="text-white font-bold text-xl" data-testid="profile-name">{user.name}</p>}
                <div className="flex items-center gap-2 mt-1">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-green-400 text-sm font-medium">Active</span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3 bg-slate-950 rounded-lg px-4 py-2.5">
                  <Mail className="text-slate-500" size={16} />
                  <span className="text-slate-300 text-sm truncate" data-testid="profile-email">{user.email}</span>
                </div>
                <div className="flex items-center gap-3 bg-slate-950 rounded-lg px-4 py-2.5">
                  <Wallet className="text-slate-500" size={16} />
                  <span className="text-slate-300 text-sm" style={{ fontFamily: 'JetBrains Mono, monospace' }} data-testid="profile-user-id">User ID: {user.userId}</span>
                </div>
              </div>
            </div>

            {/* Balance */}
            <div className="bg-gradient-to-br from-blue-600 to-blue-800 border border-blue-500/50 rounded-2xl p-6 flex flex-col justify-center" data-testid="balance-rewards-card">
              <p className="text-blue-200 text-sm mb-2">Total Balance</p>
              <p className="text-4xl font-bold text-white mb-1" style={{ fontFamily: 'JetBrains Mono, monospace' }} data-testid="profile-balance">
                {balance.toFixed(2)} USDT
              </p>
              <p className="text-blue-200 text-sm mb-4" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                ≈ ₹{(balance * DISPLAY_RATE).toLocaleString('en-IN')}
              </p>
              <div className="border-t border-blue-400/30 pt-3">
                <p className="text-blue-200 text-xs mb-1">Referral Rewards</p>
                <p className="text-xl font-bold text-white" style={{ fontFamily: 'JetBrains Mono, monospace' }} data-testid="profile-rewards">
                  ₹{referralStats.totalRewards.toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            {/* Referral */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6" data-testid="referral-card">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-purple-500/10 p-2.5 rounded-xl">
                  <Gift className="text-purple-500" size={20} />
                </div>
                <div>
                  <h3 className="text-white font-semibold text-sm">Referral Program</h3>
                  <p className="text-slate-500 text-xs">Earn 25% of friend's first deposit</p>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-slate-950 rounded-lg px-3 py-2 text-center">
                  <p className="text-white font-bold" data-testid="referral-count">{referralStats.totalReferrals}</p>
                  <p className="text-slate-500 text-xs">Referrals</p>
                </div>
                <div className="bg-slate-950 rounded-lg px-3 py-2 text-center">
                  <p className="text-white font-bold">₹{referralStats.totalRewards.toLocaleString('en-IN')}</p>
                  <p className="text-slate-500 text-xs">Earned</p>
                </div>
              </div>

              {/* Code + Copy */}
              <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 mb-3">
                <p className="text-slate-500 text-xs mb-1">Your Code</p>
                <p className="text-white font-semibold text-sm truncate" style={{ fontFamily: 'JetBrains Mono, monospace' }} data-testid="referral-code">
                  {referralCode}
                </p>
              </div>
              <div className="flex gap-2">
                <button onClick={handleCopyCode} className="flex-1 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors" data-testid="copy-referral-button">
                  {copiedCode ? <CheckCircle size={14} /> : <Copy size={14} />}
                  {copiedCode ? 'Copied' : 'Copy Code'}
                </button>
                <button onClick={() => setShowInviteModal(true)} className="flex-1 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors" data-testid="invite-friends-button">
                  <Users size={14} />
                  Invite Friends
                </button>
              </div>
              <p className="text-slate-600 text-xs text-center mt-3">Share your link — earn 25% on every approved deposit</p>
            </div>
          </div>

          {/* ─── Referral Dashboard (real-time) ─── */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8" data-testid="referral-dashboard">
            <div className="flex items-center gap-3 mb-5">
              <Users className="text-purple-400" size={20} />
              <h3 className="text-white font-semibold">Referral Dashboard</h3>
              <span className="ml-auto text-xs text-purple-300 bg-purple-500/15 border border-purple-500/30 px-2.5 py-1 rounded-full">25% on every approved deposit</span>
            </div>

            {/* Stat cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
              {[
                { label: 'Total Referrals', value: referralStats.totalReferrals, testid: 'stat-total-referrals' },
                { label: 'Registered', value: referralStats.registeredReferrals, testid: 'stat-registered' },
                { label: 'With Deposit', value: referralStats.withDeposit, testid: 'stat-with-deposit' },
                { label: 'Pending Deposit', value: referralStats.pendingDeposit, testid: 'stat-pending' },
                { label: 'Total Earnings', value: `₹${referralStats.totalRewards.toLocaleString('en-IN')}`, testid: 'stat-earnings', accent: true },
                { label: 'Referral Volume', value: `₹${referralStats.totalVolume.toLocaleString('en-IN')}`, testid: 'stat-volume' },
              ].map((s) => (
                <div key={s.label} className={`bg-slate-950 border rounded-xl p-4 ${s.accent ? 'border-green-500/40' : 'border-slate-800'}`} data-testid={s.testid}>
                  <p className="text-slate-500 text-xs mb-1">{s.label}</p>
                  <p className={`font-bold ${s.accent ? 'text-green-400' : 'text-white'}`} style={{ fontFamily: 'JetBrains Mono, monospace' }}>{s.value}</p>
                </div>
              ))}
            </div>

            {/* Referred users list */}
            <h4 className="text-slate-300 text-sm font-semibold mb-3 flex items-center gap-2"><User size={14} /> Referred Users</h4>
            {referrals.length === 0 ? (
              <p className="text-slate-500 text-center py-6 text-sm" data-testid="no-referrals">No referrals yet. Share your link to start earning 25% on every approved deposit.</p>
            ) : (
              <div className="space-y-2 mb-6">
                {referrals.map((r) => {
                  const st = referralStatusLabel(r);
                  return (
                    <div key={r.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4" data-testid={`referral-row-${r.referredUserId || r.id}`}>
                      <div className="flex items-center justify-between gap-3 flex-wrap">
                        <div className="min-w-0">
                          <p className="text-white font-medium text-sm truncate">{r.referredName || 'Paynex User'} <span className="text-slate-500 text-xs">({r.referredUserId})</span></p>
                          <p className="text-slate-500 text-xs mt-0.5">Joined {formatTxnDate(r.registeredAt) || '—'}</p>
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${st.cls}`}>{st.text}</span>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-3 text-xs">
                        <div><p className="text-slate-500">First Deposit</p><p className="text-slate-300">{r.firstDepositInr ? `₹${r.firstDepositInr.toLocaleString('en-IN')}` : '—'} <span className="text-slate-600">{r.firstDepositStatus ? `(${r.firstDepositStatus})` : ''}</span></p></div>
                        <div><p className="text-slate-500">Approved Deposits</p><p className="text-slate-300">{r.depositCount || 0}</p></div>
                        <div><p className="text-slate-500">Approved Volume</p><p className="text-slate-300">₹{(r.totalApprovedInr || 0).toLocaleString('en-IN')}</p></div>
                        <div><p className="text-slate-500">Commission Earned</p><p className="text-green-400 font-semibold">₹{(r.totalCommissionInr || 0).toLocaleString('en-IN')}</p></div>
                      </div>
                      {(r.pendingDepositInr || 0) > 0 && (
                        <p className="text-yellow-400/80 text-xs mt-2 flex items-center gap-1"><Clock size={12} /> Pending deposit: ₹{r.pendingDepositInr.toLocaleString('en-IN')}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Commission history */}
            <h4 className="text-slate-300 text-sm font-semibold mb-3 flex items-center gap-2"><Award size={14} /> Commission History</h4>
            {commissions.length === 0 ? (
              <p className="text-slate-500 text-center py-6 text-sm" data-testid="no-commissions">No commissions yet. You earn 25% each time a referred user completes an approved deposit.</p>
            ) : (
              <div className="space-y-2" data-testid="commission-history">
                {commissions.map((c) => (
                  <div key={c.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between gap-3 flex-wrap" data-testid={`commission-${c.id}`}>
                    <div className="min-w-0">
                      <p className="text-white text-sm font-medium truncate">{c.referredName || c.referredUserId}</p>
                      <p className="text-slate-500 text-xs mt-0.5">Deposit ₹{(c.depositAmountInr || 0).toLocaleString('en-IN')} · 25% · {formatTxnDate(c.createdAt) || '—'}</p>
                      <p className="text-slate-600 text-[10px] mt-0.5 truncate">Txn: {c.depositId}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-green-400 font-bold" style={{ fontFamily: 'JetBrains Mono, monospace' }}>+₹{(c.commissionInr || 0).toLocaleString('en-IN')}</p>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-green-500/15 text-green-400 border border-green-500/30">Approved</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Saved Accounts */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8" data-testid="saved-accounts-section">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Wallet className="text-blue-500" size={20} />
                <h3 className="text-white font-semibold">Saved Accounts</h3>
              </div>
              <button onClick={() => setShowAddAccount(!showAddAccount)} className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors" data-testid="add-account-button">
                <Plus size={16} />
                Add
              </button>
            </div>
            {accounts.length === 0 && !showAddAccount && (
              <p className="text-slate-500 text-center py-6 text-sm" data-testid="no-accounts-message">No saved accounts yet</p>
            )}
            {accounts.length > 0 && (
              <div className="space-y-2">
                {accounts.map((account) => (
                  <div key={account.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex justify-between items-center" data-testid={`account-${account.id}`}>
                    <div className="min-w-0 flex-1">
                      <p className="text-white font-medium text-sm">{account.name}</p>
                      <p className="text-slate-500 text-xs mt-0.5 truncate">
                        {account.type === 'upi' ? account.upiId : `${account.bankName} · ${account.accountNumber}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 ml-3 flex-shrink-0">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${account.type === 'upi' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'}`}>
                        {account.type.toUpperCase()}
                      </span>
                      <button onClick={() => setDeleteTarget(account.id)} className="p-1.5 hover:bg-red-500/10 rounded-lg transition-colors" data-testid={`delete-account-${account.id}`}>
                        <Trash2 size={14} className="text-slate-500 hover:text-red-400 transition-colors" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <AnimatePresence>
              {showAddAccount && (
                <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} onSubmit={handleAddAccount} className="mt-4 bg-slate-950 border border-slate-800 rounded-xl p-4">
                  <div className="mb-4">
                    <label className="block text-slate-300 mb-2 text-sm font-medium">Account Type</label>
                    <div className="flex gap-4">
                      {['upi', 'bank'].map(t => (
                        <label key={t} className="flex items-center cursor-pointer">
                          <input type="radio" value={t} checked={accountType === t} onChange={e => setAccountType(e.target.value)} className="mr-2" />
                          <span className="text-slate-300 text-sm">{t.toUpperCase()}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-3">
                    <input type="text" placeholder="Account Holder Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-blue-500" />
                    {accountType === 'upi' ? (
                      <input type="text" placeholder="UPI ID (e.g., name@upi)" value={formData.upiId} onChange={e => setFormData({ ...formData, upiId: e.target.value })} required className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-blue-500" />
                    ) : (
                      <>
                        <input type="text" placeholder="Bank Name" value={formData.bankName} onChange={e => setFormData({ ...formData, bankName: e.target.value })} required className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-blue-500" />
                        <input type="text" placeholder="Account Number" value={formData.accountNumber} onChange={e => setFormData({ ...formData, accountNumber: e.target.value })} required className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-blue-500" />
                        <input type="text" placeholder="IFSC Code" value={formData.ifsc} onChange={e => setFormData({ ...formData, ifsc: e.target.value })} required className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-blue-500" />
                      </>
                    )}
                    <div className="flex gap-2">
                      <button type="submit" className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg text-sm transition-colors">Save</button>
                      <button type="button" onClick={() => setShowAddAccount(false)} className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2 rounded-lg text-sm transition-colors">Cancel</button>
                    </div>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>

          {/* Transaction History */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Deposits */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6" data-testid="deposit-history">
              <div className="flex items-center gap-3 mb-4">
                <ArrowDownToLine className="text-blue-500" size={20} />
                <h3 className="text-white font-semibold">Deposits</h3>
              </div>
              {deposits.length === 0 ? (
                <p className="text-slate-500 text-center py-8 text-sm" data-testid="no-deposits-message">No deposits yet</p>
              ) : (
                <div className="space-y-2">
                  {deposits.slice(0, 10).map(d => (
                    <div key={d.id} id={`txn-deposit-${d.id}`} onClick={() => handleTransactionClick(d, 'deposit')} className={`bg-slate-950 border rounded-xl p-3.5 cursor-pointer hover:border-blue-500/40 transition-all ${focusId === `deposit-${d.id}` ? 'border-blue-500 ring-2 ring-blue-500/50' : 'border-slate-800'}`} data-testid={`deposit-item-${d.id}`}>
                      <div className="flex justify-between items-start mb-1.5">
                        <span className="text-white font-semibold text-sm" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                          {d.amount} USDT
                          {d.inrAmount && <span className="text-slate-500 text-xs ml-1.5">≈ ₹{d.inrAmount.toLocaleString('en-IN')}</span>}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusBadge(d.status)}`}>{getStatusLabel(d.status)}</span>
                      </div>
                      {d.networkName && (
                        <p className="text-slate-500 text-xs mb-1">{d.networkName}</p>
                      )}
                      <div className="flex justify-between items-center">
                        <p className="text-slate-600 text-xs truncate mr-2" style={{ fontFamily: 'JetBrains Mono, monospace' }}>TxID: {d.txid || d.id}</p>
                        <p className="text-slate-600 text-xs flex-shrink-0">{formatDateTime(d)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Withdrawals */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6" data-testid="withdrawal-history">
              <div className="flex items-center gap-3 mb-4">
                <ArrowUpFromLine className="text-green-500" size={20} />
                <h3 className="text-white font-semibold">Withdrawals</h3>
              </div>
              {withdrawals.length === 0 ? (
                <p className="text-slate-500 text-center py-8 text-sm" data-testid="no-withdrawals-message">No withdrawals yet</p>
              ) : (
                <div className="space-y-2">
                  {withdrawals.slice(0, 10).map(w => (
                    <div key={w.id} id={`txn-withdrawal-${w.id}`} onClick={() => handleTransactionClick(w, 'withdrawal')} className={`bg-slate-950 border rounded-xl p-3.5 cursor-pointer hover:border-green-500/40 transition-all ${focusId === `withdrawal-${w.id}` ? 'border-green-500 ring-2 ring-green-500/50' : 'border-slate-800'}`} data-testid={`withdrawal-item-${w.id}`}>
                      <div className="flex justify-between items-start mb-1.5">
                        <span className="text-white font-semibold text-sm" style={{ fontFamily: 'JetBrains Mono, monospace' }}>₹{(w.amount || 0).toLocaleString('en-IN')}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusBadge(w.status)}`}>{getStatusLabel(w.status)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className={`text-xs px-2 py-0.5 rounded ${w.method === 'UPI' ? 'bg-blue-500/20 text-blue-400' : w.method === 'IMPS' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-purple-500/20 text-purple-400'}`}>{w.method}</span>
                        <p className="text-slate-600 text-xs">{formatDateTime(w)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <TransactionModal transaction={selectedTransaction} type={transactionType} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />

          {/* Invite Friends Modal */}
          <AnimatePresence>
            {showInviteModal && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4" onClick={() => { setShowInviteModal(false); setCopiedModalLink(false); }} data-testid="invite-modal-overlay">
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} onClick={e => e.stopPropagation()} className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full relative max-h-[90vh] overflow-y-auto" data-testid="invite-modal">
                  <button onClick={() => { setShowInviteModal(false); setCopiedModalLink(false); }} className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors" data-testid="invite-modal-close">
                    <X size={20} />
                  </button>
                  <div className="text-center mb-5">
                    <div className="bg-blue-500/10 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Users className="text-blue-400" size={26} />
                    </div>
                    <h3 className="text-white font-bold text-lg" data-testid="invite-modal-title">Invite Friends & Earn</h3>
                    <p className="text-slate-400 text-sm mt-1">Share your link and earn 25% on their first deposit.</p>
                  </div>

                  <div className="mb-5">
                    <p className="text-slate-400 text-xs mb-2">Your Referral Link</p>
                    <div className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 flex items-center gap-3">
                      <p className="text-slate-300 text-xs break-all flex-1" style={{ fontFamily: 'JetBrains Mono, monospace' }} data-testid="invite-modal-link">{referralLink}</p>
                      <button
                        onClick={() => { navigator.clipboard.writeText(referralLink); setCopiedModalLink(true); toast.success('Link copied!'); setTimeout(() => setCopiedModalLink(false), 2000); }}
                        className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 flex-shrink-0 transition-colors"
                        data-testid="invite-modal-copy"
                      >
                        {copiedModalLink ? <CheckCircle size={14} /> : <Copy size={14} />}
                        {copiedModalLink ? 'Copied' : 'Copy Link'}
                      </button>
                    </div>
                  </div>

                  <div>
                    <p className="text-slate-400 text-xs mb-3">Share via</p>
                    <div className="flex justify-center gap-4">
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(`Join Paynex using my referral link and earn rewards: ${referralLink}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-green-500/10 hover:bg-green-500/20 border border-green-500/30 w-12 h-12 rounded-xl flex items-center justify-center transition-colors"
                        data-testid="share-whatsapp"
                      >
                        <MessageCircle size={22} className="text-green-400" />
                      </a>
                      <a
                        href={`https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent('Join Paynex using my referral link and earn rewards:')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 w-12 h-12 rounded-xl flex items-center justify-center transition-colors"
                        data-testid="share-telegram"
                      >
                        <Send size={22} className="text-blue-400" />
                      </a>
                      <a
                        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(referralLink)}&quote=${encodeURIComponent('Join Paynex using my referral link and earn rewards!')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-blue-600/10 hover:bg-blue-600/20 border border-blue-600/30 w-12 h-12 rounded-xl flex items-center justify-center transition-colors"
                        data-testid="share-facebook"
                      >
                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-blue-500"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                      </a>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Delete Confirmation Modal */}
          <AnimatePresence>
            {deleteTarget && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4" onClick={() => setDeleteTarget(null)} data-testid="delete-confirm-overlay">
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} onClick={e => e.stopPropagation()} className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-sm w-full" data-testid="delete-confirm-modal">
                  <div className="text-center">
                    <div className="bg-red-500/10 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Trash2 className="text-red-400" size={24} />
                    </div>
                    <h3 className="text-white font-semibold text-lg mb-2">Delete this account?</h3>
                    <p className="text-slate-400 text-sm mb-6">This action cannot be undone.</p>
                    <div className="flex gap-3">
                      <button onClick={handleDeleteAccount} className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2.5 rounded-lg font-semibold transition-colors" data-testid="delete-confirm-yes">Yes, Delete</button>
                      <button onClick={() => setDeleteTarget(null)} className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2.5 rounded-lg font-semibold transition-colors" data-testid="delete-confirm-cancel">Cancel</button>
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
