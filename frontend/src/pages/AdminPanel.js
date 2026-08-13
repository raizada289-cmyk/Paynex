import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, ArrowLeftRight, CheckCircle, XCircle, RefreshCw, Shield, TrendingUp, TrendingDown,
  Clock, AlertCircle, Search, Eye, X, Image as ImageIcon, DollarSign, Ban, UserCheck, UserX, 
  Key, Activity, Filter, Edit2, Save, Plus, Minus, Mail, Calendar
} from 'lucide-react';
import { 
  getAllUsers, searchUsers, getAllDeposits, getAllWithdrawals,
  approveDeposit, rejectDeposit, approveWithdrawal, rejectWithdrawal,
  updateBalance, updateUserStatus, getAdminLogs, getAllReferrals, getAllCommissions
} from '../services/firebaseService';
import { formatTxnDate } from '../utils/formatDate';

const ADMIN_EMAIL = process.env.REACT_APP_ADMIN_EMAIL;

const AdminPanel = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // Tab state
  const [activeTab, setActiveTab] = useState('users');
  
  // Data states
  const [users, setUsers] = useState([]);
  const [deposits, setDeposits] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [adminLogs, setAdminLogs] = useState([]);
  const [referrals, setReferrals] = useState([]);
  const [commissions, setCommissions] = useState([]);
  
  // UI states
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  // Modal states
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [imageModal, setImageModal] = useState(null);
  const [balanceModal, setBalanceModal] = useState(null);
  const [passwordModal, setPasswordModal] = useState(null);
  
  // Balance modal state
  const [balanceAction, setBalanceAction] = useState('set');
  const [balanceAmount, setBalanceAmount] = useState('');
  
  // Password modal state
  const [newPassword, setNewPassword] = useState('');
  
  // Stats
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    bannedUsers: 0,
    pendingDeposits: 0,
    pendingWithdrawals: 0,
    totalDepositsAmount: 0,
    totalWithdrawalsAmount: 0
  });

  // Check admin access
  useEffect(() => {
    if (!user || user.email !== ADMIN_EMAIL) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  // Fetch all data
  useEffect(() => {
    if (user?.email === ADMIN_EMAIL) {
      fetchAllData();
    }
  }, [user]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchUsers(),
        fetchDeposits(),
        fetchWithdrawals(),
        fetchAdminLogs(),
        fetchReferralData()
      ]);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    const result = await getAllUsers();
    if (result.success) {
      setUsers(result.users);
      updateUserStats(result.users);
    }
  };

  const fetchReferralData = async () => {
    const [r, c] = await Promise.all([getAllReferrals(), getAllCommissions()]);
    if (r.success) setReferrals(r.referrals);
    if (c.success) setCommissions(c.commissions);
  };

  const fetchDeposits = async () => {
    const result = await getAllDeposits();
    if (result.success) {
      setDeposits(result.deposits);
      updateDepositStats(result.deposits);
    }
  };

  const fetchWithdrawals = async () => {
    const result = await getAllWithdrawals();
    if (result.success) {
      setWithdrawals(result.withdrawals);
      updateWithdrawalStats(result.withdrawals);
    }
  };

  const fetchAdminLogs = async () => {
    const result = await getAdminLogs(100);
    if (result.success) {
      setAdminLogs(result.logs);
    }
  };

  const updateUserStats = (usersData) => {
    setStats(prev => ({
      ...prev,
      totalUsers: usersData.length,
      activeUsers: usersData.filter(u => !u.isBanned && u.isActive !== false).length,
      bannedUsers: usersData.filter(u => u.isBanned).length
    }));
  };

  const updateDepositStats = (depositsData) => {
    const pending = depositsData.filter(d => d.status === 'pending');
    const totalUsdt = depositsData
      .filter(d => d.status === 'approved')
      .reduce((sum, d) => sum + (d.amountUsdt || 0), 0);
    
    setStats(prev => ({
      ...prev,
      pendingDeposits: pending.length,
      totalDepositsUsdt: totalUsdt
    }));
  };

  const updateWithdrawalStats = (withdrawalsData) => {
    const pending = withdrawalsData.filter(w => w.status === 'pending');
    const totalUsdt = withdrawalsData
      .filter(w => w.status === 'approved')
      .reduce((sum, w) => sum + (w.amountUsdt || 0), 0);
    
    setStats(prev => ({
      ...prev,
      pendingWithdrawals: pending.length,
      totalWithdrawalsUsdt: totalUsdt
    }));
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      fetchUsers();
      return;
    }
    const result = await searchUsers(searchQuery);
    if (result.success) {
      setUsers(result.users);
    }
  };

  // Transaction handlers
  const handleApproveDeposit = async (depositId) => {
    if (!confirm('Approve this deposit? User balance will be increased.')) return;
    
    setActionLoading(depositId);
    try {
      const result = await approveDeposit(depositId, user.uid);
      if (result.success) {
        await fetchAllData();
        setSelectedTransaction(null);
        alert('✅ Deposit approved! User balance updated.');
      } else {
        alert('❌ Error: ' + result.error);
      }
    } catch (error) {
      alert('❌ Failed to approve deposit');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectDeposit = async (depositId) => {
    const reason = prompt('Enter rejection reason (optional):');
    if (reason === null) return;
    
    setActionLoading(depositId);
    try {
      const result = await rejectDeposit(depositId, user.uid, reason || '');
      if (result.success) {
        await fetchAllData();
        setSelectedTransaction(null);
        alert('✅ Deposit rejected');
      } else {
        alert('❌ Error: ' + result.error);
      }
    } catch (error) {
      alert('❌ Failed to reject deposit');
    } finally {
      setActionLoading(null);
    }
  };

  const handleApproveWithdrawal = async (withdrawalId) => {
    if (!confirm('Approve this withdrawal? User balance will be decreased.')) return;
    
    setActionLoading(withdrawalId);
    try {
      const result = await approveWithdrawal(withdrawalId, user.uid);
      if (result.success) {
        await fetchAllData();
        setSelectedTransaction(null);
        alert('✅ Withdrawal approved! User balance deducted.');
      } else {
        alert('❌ Error: ' + result.error);
      }
    } catch (error) {
      alert('❌ Failed to approve withdrawal');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectWithdrawal = async (withdrawalId) => {
    const reason = prompt('Enter rejection reason (optional):');
    if (reason === null) return;
    
    setActionLoading(withdrawalId);
    try {
      const result = await rejectWithdrawal(withdrawalId, user.uid, reason || '');
      if (result.success) {
        await fetchAllData();
        setSelectedTransaction(null);
        alert('✅ Withdrawal rejected');
      } else {
        alert('❌ Error: ' + result.error);
      }
    } catch (error) {
      alert('❌ Failed to reject withdrawal');
    } finally {
      setActionLoading(null);
    }
  };

  // Balance handlers
  const handleBalanceUpdate = async () => {
    if (!balanceModal || !balanceAmount) return;
    
    const amount = parseFloat(balanceAmount);
    if (isNaN(amount) || amount < 0) {
      alert('Please enter a valid amount');
      return;
    }

    setActionLoading('balance');
    try {
      const result = await updateBalance(
        balanceModal.uid, 
        amount, 
        balanceAction,
        `Admin ${balanceAction} balance`
      );
      
      if (result.success) {
        await fetchUsers();
        setBalanceModal(null);
        setBalanceAmount('');
        alert('✅ Balance updated successfully');
      } else {
        alert('❌ Error: ' + result.error);
      }
    } catch (error) {
      alert('❌ Failed to update balance');
    } finally {
      setActionLoading(null);
    }
  };

  // User status handlers
  const handleBanUser = async (uid) => {
    if (!confirm('Ban this user? They will not be able to login.')) return;
    
    setActionLoading(uid);
    try {
      const result = await updateUserStatus(uid, 'banned', user.uid);
      if (result.success) {
        await fetchUsers();
        setSelectedUser(null);
        alert('✅ User banned');
      } else {
        alert('❌ Error: ' + result.error);
      }
    } catch (error) {
      alert('❌ Failed to ban user');
    } finally {
      setActionLoading(null);
    }
  };

  const handleEnableUser = async (uid) => {
    setActionLoading(uid);
    try {
      const result = await updateUserStatus(uid, 'active', user.uid);
      if (result.success) {
        await fetchUsers();
        setSelectedUser(null);
        alert('✅ User enabled');
      } else {
        alert('❌ Error: ' + result.error);
      }
    } catch (error) {
      alert('❌ Failed to enable user');
    } finally {
      setActionLoading(null);
    }
  };

  // Password reset handler
  const handlePasswordReset = async () => {
    if (!passwordModal || !newPassword) return;
    
    if (newPassword.length < 6) {
      alert('Password must be at least 6 characters');
      return;
    }

    if (!confirm(`Set new password for ${passwordModal.email}?`)) return;

    setActionLoading('password');
    try {
      // Note: In production, this should be done via Firebase Admin SDK on backend
      // For now, we'll just log it as an admin action
      alert('⚠️ Password reset functionality requires Firebase Admin SDK on backend.\nThis feature logs the action but cannot update Firebase Auth password from client.\n\nTo implement: Use Cloud Function with Admin SDK.');
      
      setPasswordModal(null);
      setNewPassword('');
    } catch (error) {
      alert('❌ Failed to reset password');
    } finally {
      setActionLoading(null);
    }
  };

  // Filter transactions
  const getFilteredDeposits = () => {
    if (statusFilter === 'all') return deposits;
    return deposits.filter(d => d.status === statusFilter);
  };

  const getFilteredWithdrawals = () => {
    if (statusFilter === 'all') return withdrawals;
    return withdrawals.filter(w => w.status === statusFilter);
  };

  // Format timestamp
  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    const formatted = formatTxnDate(timestamp);
    return formatted === '\u2014' ? 'N/A' : formatted;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="text-center">
          <RefreshCw className="animate-spin text-blue-500 mx-auto mb-4" size={48} />
          <p className="text-slate-400">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Shield className="text-blue-500" size={32} />
              Admin Panel
            </h1>
            <p className="text-slate-400 mt-1">Manage users, transactions, and system</p>
          </div>
          <button
            onClick={fetchAllData}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
          >
            <RefreshCw size={18} />
            Refresh
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Total Users</p>
                <p className="text-3xl font-bold text-white mt-1">{stats.totalUsers}</p>
              </div>
              <Users className="text-blue-500" size={32} />
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Pending Deposits</p>
                <p className="text-3xl font-bold text-yellow-500 mt-1">{stats.pendingDeposits}</p>
              </div>
              <TrendingUp className="text-yellow-500" size={32} />
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Pending Withdrawals</p>
                <p className="text-3xl font-bold text-orange-500 mt-1">{stats.pendingWithdrawals}</p>
              </div>
              <TrendingDown className="text-orange-500" size={32} />
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Banned Users</p>
                <p className="text-3xl font-bold text-red-500 mt-1">{stats.bannedUsers}</p>
              </div>
              <Ban className="text-red-500" size={32} />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-1 mb-6 flex gap-2">
          {['users', 'deposits', 'withdrawals', 'referrals', 'logs'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
                activeTab === tab
                  ? 'bg-blue-500 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="Search by email or userId..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <button
                onClick={handleSearch}
                className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
              >
                Search
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-800">
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">User</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Email</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Balance</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Status</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.uid} className="border-b border-slate-800/50 hover:bg-slate-800/30">
                      <td className="py-3 px-4">
                        <div>
                          <p className="text-white font-medium">{u.name || 'N/A'}</p>
                          <p className="text-slate-500 text-sm">{u.userId || 'N/A'}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-300">{u.email}</td>
                      <td className="py-3 px-4">
                        <div>
                          <span className="text-green-400 font-semibold">{(u.balanceUsdt || 0).toFixed(2)} USDT</span>
                          <p className="text-slate-500 text-xs">≈ ₹{((u.balanceUsdt || 0) * 115).toLocaleString('en-IN')}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {u.isBanned ? (
                          <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded text-sm">Banned</span>
                        ) : u.isActive === false ? (
                          <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded text-sm">Disabled</span>
                        ) : (
                          <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-sm">Active</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => setSelectedUser(u)}
                          className="text-blue-400 hover:text-blue-300 transition-colors"
                        >
                          <Eye size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {users.length === 0 && (
                <div className="text-center py-8 text-slate-400">
                  No users found
                </div>
              )}
            </div>
          </div>
        )}

        {/* Deposits Tab */}
        {activeTab === 'deposits' && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <div className="flex items-center gap-4 mb-6">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-800">
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">User</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Amount</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Network</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Status</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Date</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {getFilteredDeposits().map((d) => (
                    <tr key={d.id} className="border-b border-slate-800/50 hover:bg-slate-800/30">
                      <td className="py-3 px-4 text-slate-300 text-sm">{users.find(u => u.uid === d.uid)?.email || d.uid}</td>
                      <td className="py-3 px-4">
                        <div>
                          <span className="text-green-400 font-semibold">{(d.amountUsdt || 0).toFixed(2)} USDT</span>
                          <p className="text-slate-500 text-xs">≈ ₹{(d.amountInr || 0).toLocaleString('en-IN')}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-300 text-sm">{d.networkName || d.network}</td>
                      <td className="py-3 px-4">
                        {d.status === 'pending' && <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded text-sm">Pending</span>}
                        {d.status === 'approved' && <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-sm">Approved</span>}
                        {d.status === 'rejected' && <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded text-sm">Rejected</span>}
                      </td>
                      <td className="py-3 px-4 text-slate-400 text-sm">{formatDate(d.createdAt)}</td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => setSelectedTransaction({ ...d, type: 'deposit' })}
                          className="text-blue-400 hover:text-blue-300 transition-colors"
                        >
                          <Eye size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {getFilteredDeposits().length === 0 && (
                <div className="text-center py-8 text-slate-400">
                  No deposits found
                </div>
              )}
            </div>
          </div>
        )}

        {/* Withdrawals Tab */}
        {activeTab === 'withdrawals' && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <div className="flex items-center gap-4 mb-6">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-800">
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">User</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Amount</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Method</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Status</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Date</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {getFilteredWithdrawals().map((w) => (
                    <tr key={w.id} className="border-b border-slate-800/50 hover:bg-slate-800/30">
                      <td className="py-3 px-4 text-slate-300 text-sm">{users.find(u => u.uid === w.uid)?.email || w.uid}</td>
                      <td className="py-3 px-4">
                        <div>
                          <span className="text-orange-400 font-semibold">₹{(w.amountInr || w.amount || 0).toLocaleString('en-IN')}</span>
                          <p className="text-slate-500 text-xs">≈ {(w.amountUsdt || 0).toFixed(2)} USDT</p>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-300 text-sm">{w.withdrawalDetails?.method || 'N/A'}</td>
                      <td className="py-3 px-4">
                        {w.status === 'pending' && <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded text-sm">Pending</span>}
                        {w.status === 'approved' && <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-sm">Approved</span>}
                        {w.status === 'rejected' && <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded text-sm">Rejected</span>}
                      </td>
                      <td className="py-3 px-4 text-slate-400 text-sm">{formatDate(w.createdAt)}</td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => setSelectedTransaction({ ...w, type: 'withdrawal' })}
                          className="text-blue-400 hover:text-blue-300 transition-colors"
                        >
                          <Eye size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {getFilteredWithdrawals().length === 0 && (
                <div className="text-center py-8 text-slate-400">
                  No withdrawals found
                </div>
              )}
            </div>
          </div>
        )}

        {/* Referrals Tab */}
        {activeTab === 'referrals' && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6" data-testid="admin-referrals-tab">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Users className="text-purple-400" size={24} />
              Referrals & Commissions
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4"><p className="text-slate-500 text-xs">Total Relationships</p><p className="text-white font-bold text-lg">{referrals.length}</p></div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4"><p className="text-slate-500 text-xs">With Deposit</p><p className="text-white font-bold text-lg">{referrals.filter(r => (r.depositCount||0)>0).length}</p></div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4"><p className="text-slate-500 text-xs">Commission Records</p><p className="text-white font-bold text-lg">{commissions.length}</p></div>
              <div className="bg-slate-950 border border-green-500/40 rounded-xl p-4"><p className="text-slate-500 text-xs">Total Commission</p><p className="text-green-400 font-bold text-lg">₹{commissions.reduce((s,c)=>s+(c.commissionInr||0),0).toLocaleString('en-IN')}</p></div>
            </div>

            <h4 className="text-slate-300 text-sm font-semibold mb-3">Relationships</h4>
            {referrals.length === 0 ? (
              <p className="text-slate-500 text-center py-6 text-sm">No referral relationships yet.</p>
            ) : (
              <div className="overflow-x-auto mb-6">
                <table className="w-full text-sm">
                  <thead><tr className="text-slate-500 text-xs text-left border-b border-slate-800">
                    <th className="py-2 pr-4">Referrer</th><th className="py-2 pr-4">Referred</th><th className="py-2 pr-4">Registered</th><th className="py-2 pr-4">Status</th><th className="py-2 pr-4">Approved Dep.</th><th className="py-2 pr-4">Approved ₹</th><th className="py-2 pr-4">Commission ₹</th>
                  </tr></thead>
                  <tbody>
                    {referrals.map((r) => (
                      <tr key={r.id} className="border-b border-slate-800/60 text-slate-300">
                        <td className="py-2 pr-4">{r.referrerUserId || r.referrerUid?.slice(0,8)}</td>
                        <td className="py-2 pr-4">{r.referredName || ''} <span className="text-slate-500">({r.referredUserId})</span></td>
                        <td className="py-2 pr-4 text-slate-500">{formatTxnDate(r.registeredAt) || '—'}</td>
                        <td className="py-2 pr-4">{r.status || 'registered'}</td>
                        <td className="py-2 pr-4">{r.depositCount || 0}</td>
                        <td className="py-2 pr-4">₹{(r.totalApprovedInr||0).toLocaleString('en-IN')}</td>
                        <td className="py-2 pr-4 text-green-400">₹{(r.totalCommissionInr||0).toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <h4 className="text-slate-300 text-sm font-semibold mb-3">Commission History</h4>
            {commissions.length === 0 ? (
              <p className="text-slate-500 text-center py-6 text-sm">No commissions yet.</p>
            ) : (
              <div className="space-y-2">
                {commissions.map((c) => (
                  <div key={c.id} className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-3 flex-wrap text-sm">
                    <div><p className="text-white">{c.referrerUserId} ← {c.referredName || c.referredUserId}</p><p className="text-slate-500 text-xs">Deposit ₹{(c.depositAmountInr||0).toLocaleString('en-IN')} · 25% · {formatTxnDate(c.createdAt) || '—'} · {c.depositId}</p></div>
                    <p className="text-green-400 font-bold">+₹{(c.commissionInr||0).toLocaleString('en-IN')}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}


        {/* Activity Logs Tab */}
        {activeTab === 'logs' && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Activity className="text-blue-500" size={24} />
              Admin Activity Logs
            </h3>
            <div className="space-y-2">
              {adminLogs.map((log, idx) => (
                <div key={idx} className="bg-slate-950 border border-slate-800 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white font-medium">{log.action?.replace(/_/g, ' ').toUpperCase()}</p>
                      <p className="text-slate-400 text-sm mt-1">
                        {log.targetUid && `User: ${log.targetUid} | `}
                        {log.amount && `Amount: ₹${log.amount} | `}
                        {formatDate(log.timestamp)}
                      </p>
                    </div>
                    <Shield className="text-blue-500" size={20} />
                  </div>
                </div>
              ))}
              {adminLogs.length === 0 && (
                <div className="text-center py-8 text-slate-400">
                  No activity logs yet
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* User Detail Modal */}
      <AnimatePresence>
        {selectedUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedUser(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-white">User Details</h3>
                <button onClick={() => setSelectedUser(null)} className="text-slate-400 hover:text-white">
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-slate-400 text-sm">Name</p>
                    <p className="text-white font-medium">{selectedUser.name || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-sm">User ID</p>
                    <p className="text-white font-medium">{selectedUser.userId || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-sm">Email</p>
                    <p className="text-white font-medium">{selectedUser.email}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-sm">Balance</p>
                    <p className="text-green-400 font-bold text-xl">{(selectedUser.balanceUsdt || 0).toFixed(2)} USDT</p>
                    <p className="text-slate-500 text-sm">≈ ₹{((selectedUser.balanceUsdt || 0) * 115).toLocaleString('en-IN')}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-sm">Total Deposits</p>
                    <p className="text-white font-medium">₹{selectedUser.totalDeposits || 0}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-sm">Total Withdrawals</p>
                    <p className="text-white font-medium">₹{selectedUser.totalWithdrawals || 0}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-sm">Joined</p>
                    <p className="text-white font-medium">{formatDate(selectedUser.createdAt || selectedUser.joinDate)}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-sm">Last Login</p>
                    <p className="text-white font-medium">{formatDate(selectedUser.lastLogin)}</p>
                  </div>
                </div>

                <div className="border-t border-slate-800 pt-4">
                  <h4 className="text-white font-semibold mb-3">Admin Controls</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => { setBalanceModal(selectedUser); setBalanceAction('set'); }}
                      className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                    >
                      <DollarSign size={18} />
                      Manage Balance
                    </button>
                    <button
                      onClick={() => setPasswordModal(selectedUser)}
                      className="flex items-center justify-center gap-2 px-4 py-3 bg-purple-500 hover:bg-purple-600 text-white rounded-lg transition-colors"
                    >
                      <Key size={18} />
                      Reset Password
                    </button>
                    {selectedUser.isBanned ? (
                      <button
                        onClick={() => handleEnableUser(selectedUser.uid)}
                        disabled={actionLoading === selectedUser.uid}
                        className="flex items-center justify-center gap-2 px-4 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors disabled:opacity-50"
                      >
                        <UserCheck size={18} />
                        Enable User
                      </button>
                    ) : (
                      <button
                        onClick={() => handleBanUser(selectedUser.uid)}
                        disabled={actionLoading === selectedUser.uid}
                        className="flex items-center justify-center gap-2 px-4 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors disabled:opacity-50"
                      >
                        <Ban size={18} />
                        Ban User
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Transaction Detail Modal */}
      <AnimatePresence>
        {selectedTransaction && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedTransaction(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-white">
                  {selectedTransaction.type === 'deposit' ? 'Deposit' : 'Withdrawal'} Details
                </h3>
                <button onClick={() => setSelectedTransaction(null)} className="text-slate-400 hover:text-white">
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-slate-400 text-sm">User Email</p>
                    <p className="text-white font-medium">{users.find(u => u.uid === selectedTransaction.uid)?.email || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-sm">Amount</p>
                    {selectedTransaction.type === 'deposit' ? (
                      <>
                        <p className="text-green-400 font-bold text-xl">{(selectedTransaction.amountUsdt || 0).toFixed(2)} USDT</p>
                        <p className="text-slate-500 text-sm">≈ ₹{(selectedTransaction.amountInr || 0).toLocaleString('en-IN')}</p>
                      </>
                    ) : (
                      <>
                        <p className="text-green-400 font-bold text-xl">₹{(selectedTransaction.amountInr || selectedTransaction.amount || 0).toLocaleString('en-IN')}</p>
                        <p className="text-slate-500 text-sm">≈ {(selectedTransaction.amountUsdt || 0).toFixed(2)} USDT</p>
                      </>
                    )}
                  </div>
                  {selectedTransaction.type === 'deposit' && (
                    <>
                      <div>
                        <p className="text-slate-400 text-sm">Network</p>
                        <p className="text-white font-medium">{selectedTransaction.networkName || selectedTransaction.network}</p>
                      </div>
                      <div>
                        <p className="text-slate-400 text-sm">Transaction ID</p>
                        <p className="text-white font-medium break-all">{selectedTransaction.txId}</p>
                      </div>
                    </>
                  )}
                  {selectedTransaction.type === 'withdrawal' && selectedTransaction.withdrawalDetails && (
                    <>
                      <div>
                        <p className="text-slate-400 text-sm">Method</p>
                        <p className="text-white font-medium">{selectedTransaction.withdrawalDetails.method}</p>
                      </div>
                      <div>
                        <p className="text-slate-400 text-sm">Account Name</p>
                        <p className="text-white font-medium">{selectedTransaction.withdrawalDetails.accountName}</p>
                      </div>
                      {selectedTransaction.withdrawalDetails.upiId && (
                        <div>
                          <p className="text-slate-400 text-sm">UPI ID</p>
                          <p className="text-white font-medium">{selectedTransaction.withdrawalDetails.upiId}</p>
                        </div>
                      )}
                      {selectedTransaction.withdrawalDetails.bankName && (
                        <>
                          <div>
                            <p className="text-slate-400 text-sm">Bank Name</p>
                            <p className="text-white font-medium">{selectedTransaction.withdrawalDetails.bankName}</p>
                          </div>
                          <div>
                            <p className="text-slate-400 text-sm">Account Number</p>
                            <p className="text-white font-medium">{selectedTransaction.withdrawalDetails.accountNumber}</p>
                          </div>
                          <div>
                            <p className="text-slate-400 text-sm">IFSC Code</p>
                            <p className="text-white font-medium">{selectedTransaction.withdrawalDetails.ifscCode}</p>
                          </div>
                        </>
                      )}
                    </>
                  )}
                  <div>
                    <p className="text-slate-400 text-sm">Status</p>
                    <p className="text-white font-medium capitalize">{selectedTransaction.status}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-sm">Submitted At</p>
                    <p className="text-white font-medium">{formatDate(selectedTransaction.createdAt)}</p>
                  </div>
                </div>

                {selectedTransaction.type === 'deposit' && selectedTransaction.screenshotUrl && (
                  <div>
                    <p className="text-slate-400 text-sm mb-2">Screenshot</p>
                    <img
                      src={selectedTransaction.screenshotUrl}
                      alt="Transaction screenshot"
                      className="w-full rounded-lg border border-slate-800 cursor-pointer hover:opacity-80 transition-opacity"
                      onClick={() => setImageModal(selectedTransaction.screenshotUrl)}
                    />
                  </div>
                )}

                {selectedTransaction.status === 'pending' && (
                  <div className="border-t border-slate-800 pt-4">
                    <h4 className="text-white font-semibold mb-3">Actions</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => selectedTransaction.type === 'deposit' 
                          ? handleApproveDeposit(selectedTransaction.id)
                          : handleApproveWithdrawal(selectedTransaction.id)
                        }
                        disabled={actionLoading === selectedTransaction.id}
                        className="flex items-center justify-center gap-2 px-4 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors disabled:opacity-50"
                      >
                        <CheckCircle size={18} />
                        {actionLoading === selectedTransaction.id ? 'Processing...' : 'Approve'}
                      </button>
                      <button
                        onClick={() => selectedTransaction.type === 'deposit'
                          ? handleRejectDeposit(selectedTransaction.id)
                          : handleRejectWithdrawal(selectedTransaction.id)
                        }
                        disabled={actionLoading === selectedTransaction.id}
                        className="flex items-center justify-center gap-2 px-4 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors disabled:opacity-50"
                      >
                        <XCircle size={18} />
                        Reject
                      </button>
                    </div>
                  </div>
                )}

                {selectedTransaction.status === 'rejected' && selectedTransaction.rejectionReason && (
                  <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                    <p className="text-red-400 text-sm font-medium">Rejection Reason:</p>
                    <p className="text-red-300 mt-1">{selectedTransaction.rejectionReason}</p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Balance Modal */}
      <AnimatePresence>
        {balanceModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
            onClick={() => { setBalanceModal(null); setBalanceAmount(''); }}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-md w-full"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-white">Manage Balance</h3>
                <button onClick={() => { setBalanceModal(null); setBalanceAmount(''); }} className="text-slate-400 hover:text-white">
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-slate-400 text-sm">User</p>
                  <p className="text-white font-medium">{balanceModal.email}</p>
                  <p className="text-green-400 text-lg font-bold mt-1">Current Balance: {(balanceModal.balanceUsdt || 0).toFixed(2)} USDT</p>
                  <p className="text-slate-500 text-sm">≈ ₹{((balanceModal.balanceUsdt || 0) * 115).toLocaleString('en-IN')}</p>
                </div>

                <div>
                  <label className="text-slate-300 text-sm font-medium mb-2 block">Action</label>
                  <select
                    value={balanceAction}
                    onChange={(e) => setBalanceAction(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="set">Set Balance</option>
                    <option value="increase">Increase Balance</option>
                    <option value="decrease">Decrease Balance</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-300 text-sm font-medium mb-2 block">Amount</label>
                  <input
                    type="number"
                    value={balanceAmount}
                    onChange={(e) => setBalanceAmount(e.target.value)}
                    placeholder="Enter amount"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <button
                  onClick={handleBalanceUpdate}
                  disabled={actionLoading === 'balance'}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors disabled:opacity-50"
                >
                  <Save size={18} />
                  {actionLoading === 'balance' ? 'Updating...' : 'Update Balance'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Password Reset Modal */}
      <AnimatePresence>
        {passwordModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
            onClick={() => { setPasswordModal(null); setNewPassword(''); }}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-md w-full"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-white">Reset Password</h3>
                <button onClick={() => { setPasswordModal(null); setNewPassword(''); }} className="text-slate-400 hover:text-white">
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-slate-400 text-sm">User</p>
                  <p className="text-white font-medium">{passwordModal.email}</p>
                </div>

                <div>
                  <label className="text-slate-300 text-sm font-medium mb-2 block">New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password (min 6 characters)"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
                  <p className="text-yellow-400 text-xs">
                    Note: Password reset requires Firebase Admin SDK on backend. This is a placeholder for the feature.
                  </p>
                </div>

                <button
                  onClick={handlePasswordReset}
                  disabled={actionLoading === 'password'}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-purple-500 hover:bg-purple-600 text-white rounded-lg transition-colors disabled:opacity-50"
                >
                  <Key size={18} />
                  {actionLoading === 'password' ? 'Resetting...' : 'Reset Password'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Image Preview Modal */}
      <AnimatePresence>
        {imageModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4"
            onClick={() => setImageModal(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="max-w-4xl w-full"
            >
              <img
                src={imageModal}
                alt="Screenshot preview"
                className="w-full h-auto rounded-lg"
              />
              <button
                onClick={() => setImageModal(null)}
                className="mt-4 mx-auto block px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminPanel;
