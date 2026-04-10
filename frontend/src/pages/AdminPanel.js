import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import { db } from '../lib/firebase';
import { 
  collection, 
  getDocs, 
  doc, 
  updateDoc, 
  query, 
  orderBy,
  getDoc,
  setDoc,
  serverTimestamp
} from 'firebase/firestore';
import { motion } from 'framer-motion';
import { 
  Users, 
  ArrowLeftRight, 
  CheckCircle, 
  XCircle, 
  RefreshCw,
  Shield,
  TrendingUp,
  TrendingDown,
  Clock,
  AlertCircle,
  Database
} from 'lucide-react';
import { Link } from 'react-router-dom';

const ADMIN_EMAIL = "raizada289@gmail.com";

const AdminPanel = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalDeposits: 0,
    totalWithdrawals: 0,
    pendingTransactions: 0
  });

  // Check admin access
  useEffect(() => {
    if (!user || user.email !== ADMIN_EMAIL) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  // Fetch data
  useEffect(() => {
    if (user?.email === ADMIN_EMAIL) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      await Promise.all([fetchUsers(), fetchTransactions()]);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const usersRef = collection(db, 'users');
      const snapshot = await getDocs(usersRef);
      const usersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setUsers(usersData);
      setStats(prev => ({ ...prev, totalUsers: usersData.length }));
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchTransactions = async () => {
    try {
      const transactionsRef = collection(db, 'transactions');
      const q = query(transactionsRef, orderBy('timestamp', 'desc'));
      const snapshot = await getDocs(q);
      const transactionsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTransactions(transactionsData);
      
      // Calculate stats
      const deposits = transactionsData.filter(t => t.type === 'deposit');
      const withdrawals = transactionsData.filter(t => t.type === 'withdraw');
      const pending = transactionsData.filter(t => t.status === 'pending');
      
      setStats(prev => ({
        ...prev,
        totalDeposits: deposits.length,
        totalWithdrawals: withdrawals.length,
        pendingTransactions: pending.length
      }));
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const handleApprove = async (transaction) => {
    setActionLoading(transaction.id);
    try {
      // Update transaction status
      const transactionRef = doc(db, 'transactions', transaction.id);
      await updateDoc(transactionRef, {
        status: 'completed',
        updatedAt: serverTimestamp()
      });

      // Update user balance
      const userRef = doc(db, 'users', transaction.userId);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        const userData = userSnap.data();
        const currentBalance = userData.balance || 0;
        const amount = parseFloat(transaction.amount) || 0;
        
        let newBalance;
        if (transaction.type === 'deposit') {
          newBalance = currentBalance + amount;
        } else if (transaction.type === 'withdraw') {
          newBalance = Math.max(0, currentBalance - amount);
        }
        
        await updateDoc(userRef, {
          balance: newBalance,
          updatedAt: serverTimestamp()
        });
      }

      // Refresh data
      await fetchData();
    } catch (error) {
      console.error('Error approving transaction:', error);
      alert('Failed to approve transaction. Please try again.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (transaction) => {
    setActionLoading(transaction.id);
    try {
      const transactionRef = doc(db, 'transactions', transaction.id);
      await updateDoc(transactionRef, {
        status: 'rejected',
        updatedAt: serverTimestamp()
      });

      // Refresh data
      await fetchData();
    } catch (error) {
      console.error('Error rejecting transaction:', error);
      alert('Failed to reject transaction. Please try again.');
    } finally {
      setActionLoading(null);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    if (timestamp.toDate) {
      return timestamp.toDate().toLocaleString();
    }
    if (timestamp.seconds) {
      return new Date(timestamp.seconds * 1000).toLocaleString();
    }
    return new Date(timestamp).toLocaleString();
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { bg: 'bg-yellow-500/20', text: 'text-yellow-400', icon: Clock },
      completed: { bg: 'bg-green-500/20', text: 'text-green-400', icon: CheckCircle },
      rejected: { bg: 'bg-red-500/20', text: 'text-red-400', icon: XCircle }
    };
    const config = statusConfig[status?.toLowerCase()] || statusConfig.pending;
    const Icon = config.icon;
    
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        <Icon className="w-3 h-3" />
        {status?.charAt(0).toUpperCase() + status?.slice(1) || 'Pending'}
      </span>
    );
  };

  if (!user || user.email !== ADMIN_EMAIL) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#0a0a1a] pt-20 pb-24 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Shield className="w-8 h-8 text-blue-500" />
                <h1 className="text-3xl font-bold text-white">Admin Panel</h1>
              </div>
              <p className="text-gray-400">Manage users and transactions</p>
            </div>
            <Link
              to="/admin/seed"
              className="flex items-center gap-2 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
              data-testid="seed-data-link"
            >
              <Database className="w-4 h-4" />
              Seed Data
            </Link>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
        >
          <div className="bg-[#12122a] border border-gray-800 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Users className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Total Users</p>
                <p className="text-2xl font-bold text-white">{stats.totalUsers}</p>
              </div>
            </div>
          </div>
          <div className="bg-[#12122a] border border-gray-800 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500/20 rounded-lg">
                <TrendingUp className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Deposits</p>
                <p className="text-2xl font-bold text-white">{stats.totalDeposits}</p>
              </div>
            </div>
          </div>
          <div className="bg-[#12122a] border border-gray-800 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-500/20 rounded-lg">
                <TrendingDown className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Withdrawals</p>
                <p className="text-2xl font-bold text-white">{stats.totalWithdrawals}</p>
              </div>
            </div>
          </div>
          <div className="bg-[#12122a] border border-gray-800 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-500/20 rounded-lg">
                <AlertCircle className="w-5 h-5 text-yellow-400" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Pending</p>
                <p className="text-2xl font-bold text-white">{stats.pendingTransactions}</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex gap-2 mb-6"
        >
          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all ${
              activeTab === 'users'
                ? 'bg-blue-600 text-white'
                : 'bg-[#12122a] text-gray-400 hover:text-white border border-gray-800'
            }`}
          >
            <Users className="w-4 h-4" />
            Users
          </button>
          <button
            onClick={() => setActiveTab('transactions')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all ${
              activeTab === 'transactions'
                ? 'bg-blue-600 text-white'
                : 'bg-[#12122a] text-gray-400 hover:text-white border border-gray-800'
            }`}
          >
            <ArrowLeftRight className="w-4 h-4" />
            Transactions
          </button>
          <button
            onClick={fetchData}
            disabled={loading}
            className="ml-auto flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium bg-[#12122a] text-gray-400 hover:text-white border border-gray-800 transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </motion.div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-[#12122a] border border-gray-800 rounded-xl overflow-hidden"
        >
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
            </div>
          ) : activeTab === 'users' ? (
            /* Users Table */
            <div className="overflow-x-auto">
              <table className="w-full" data-testid="users-table">
                <thead className="bg-[#0a0a1a] border-b border-gray-800">
                  <tr>
                    <th className="text-left text-gray-400 font-medium px-6 py-4">Email</th>
                    <th className="text-left text-gray-400 font-medium px-6 py-4">User ID</th>
                    <th className="text-right text-gray-400 font-medium px-6 py-4">Balance</th>
                    <th className="text-left text-gray-400 font-medium px-6 py-4">Created At</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center text-gray-500 py-12">
                        No users found
                      </td>
                    </tr>
                  ) : (
                    users.map((user) => (
                      <tr key={user.id} className="border-b border-gray-800/50 hover:bg-[#1a1a3a] transition-colors">
                        <td className="px-6 py-4">
                          <span className="text-white">{user.email || 'N/A'}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-gray-400 font-mono text-sm">{user.userId || user.id}</span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="text-green-400 font-medium">{formatCurrency(user.balance)}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-gray-400 text-sm">{formatDate(user.createdAt)}</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            /* Transactions Table */
            <div className="overflow-x-auto">
              <table className="w-full" data-testid="transactions-table">
                <thead className="bg-[#0a0a1a] border-b border-gray-800">
                  <tr>
                    <th className="text-left text-gray-400 font-medium px-6 py-4">User ID</th>
                    <th className="text-left text-gray-400 font-medium px-6 py-4">Type</th>
                    <th className="text-right text-gray-400 font-medium px-6 py-4">Amount</th>
                    <th className="text-left text-gray-400 font-medium px-6 py-4">Status</th>
                    <th className="text-left text-gray-400 font-medium px-6 py-4">Timestamp</th>
                    <th className="text-center text-gray-400 font-medium px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center text-gray-500 py-12">
                        No transactions found
                      </td>
                    </tr>
                  ) : (
                    transactions.map((transaction) => (
                      <tr key={transaction.id} className="border-b border-gray-800/50 hover:bg-[#1a1a3a] transition-colors">
                        <td className="px-6 py-4">
                          <span className="text-gray-400 font-mono text-sm">{transaction.userId || 'N/A'}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                            transaction.type === 'deposit' 
                              ? 'bg-green-500/20 text-green-400' 
                              : 'bg-red-500/20 text-red-400'
                          }`}>
                            {transaction.type === 'deposit' ? (
                              <TrendingUp className="w-3 h-3" />
                            ) : (
                              <TrendingDown className="w-3 h-3" />
                            )}
                            {transaction.type?.charAt(0).toUpperCase() + transaction.type?.slice(1) || 'N/A'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="text-white font-medium">{formatCurrency(transaction.amount)}</span>
                        </td>
                        <td className="px-6 py-4">
                          {getStatusBadge(transaction.status)}
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-gray-400 text-sm">{formatDate(transaction.timestamp)}</span>
                        </td>
                        <td className="px-6 py-4">
                          {transaction.status?.toLowerCase() === 'pending' ? (
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => handleApprove(transaction)}
                                disabled={actionLoading === transaction.id}
                                className="flex items-center gap-1 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-medium rounded-lg transition-colors disabled:opacity-50"
                                data-testid={`approve-btn-${transaction.id}`}
                              >
                                {actionLoading === transaction.id ? (
                                  <RefreshCw className="w-3 h-3 animate-spin" />
                                ) : (
                                  <CheckCircle className="w-3 h-3" />
                                )}
                                Approve
                              </button>
                              <button
                                onClick={() => handleReject(transaction)}
                                disabled={actionLoading === transaction.id}
                                className="flex items-center gap-1 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-medium rounded-lg transition-colors disabled:opacity-50"
                                data-testid={`reject-btn-${transaction.id}`}
                              >
                                {actionLoading === transaction.id ? (
                                  <RefreshCw className="w-3 h-3 animate-spin" />
                                ) : (
                                  <XCircle className="w-3 h-3" />
                                )}
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-gray-500 text-sm">-</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default AdminPanel;
