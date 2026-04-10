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
  serverTimestamp
} from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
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
  Database,
  Search,
  Eye,
  X,
  Image,
  ExternalLink,
  ArrowLeft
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
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [imageModal, setImageModal] = useState(null);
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
      
      const deposits = transactionsData.filter(t => t.type === 'deposit');
      const withdrawals = transactionsData.filter(t => t.type === 'withdrawal');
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

  const getUserBalance = (userId) => {
    const userObj = users.find(u => u.userId === userId || u.id === userId);
    return userObj?.balance || 0;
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

      // Find user by uid or userId
      let userDocId = transaction.uid;
      if (!userDocId) {
        const userObj = users.find(u => u.userId === transaction.userId);
        userDocId = userObj?.id;
      }

      if (userDocId) {
        const userRef = doc(db, 'users', userDocId);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
          const userData = userSnap.data();
          const currentBalance = userData.balance || 0;
          const amount = parseFloat(transaction.amount) || 0;
          
          let newBalance;
          if (transaction.type === 'deposit') {
            // For deposits, add the INR amount
            const inrAmount = transaction.inrAmount || Math.floor(amount * 106);
            newBalance = currentBalance + inrAmount;
          } else if (transaction.type === 'withdrawal') {
            newBalance = Math.max(0, currentBalance - amount);
          }
          
          await updateDoc(userRef, {
            balance: newBalance,
            updatedAt: serverTimestamp()
          });
        }
      }

      await fetchData();
      setSelectedTransaction(null);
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

      await fetchData();
      setSelectedTransaction(null);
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

  // Filter data based on search
  const filteredUsers = users.filter(u => 
    u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.userId?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredTransactions = transactions.filter(t =>
    t.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.userId?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!user || user.email !== ADMIN_EMAIL) {
    return null;
  }

  // Transaction Detail Modal
  const TransactionDetailModal = ({ transaction, onClose }) => {
    const userBalance = getUserBalance(transaction.userId);
    
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-[#12122a] border border-gray-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          onClick={e => e.stopPropagation()}
        >
          <div className="p-6 border-b border-gray-800 flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">Transaction Details</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-white">
              <X className="w-6 h-6" />
            </button>
          </div>
          
          <div className="p-6 space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-gray-400 text-sm mb-1">User ID</p>
                <p className="text-white font-mono">{transaction.userId}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-1">Email</p>
                <p className="text-white">{transaction.email}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-1">Type</p>
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                  transaction.type === 'deposit' 
                    ? 'bg-green-500/20 text-green-400' 
                    : 'bg-red-500/20 text-red-400'
                }`}>
                  {transaction.type === 'deposit' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  {transaction.type?.charAt(0).toUpperCase() + transaction.type?.slice(1)}
                </span>
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-1">Status</p>
                {getStatusBadge(transaction.status)}
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-1">Amount</p>
                <p className="text-white font-bold text-lg">
                  {transaction.type === 'deposit' 
                    ? `${transaction.amount} USDT (${formatCurrency(transaction.inrAmount || transaction.amount * 106)})`
                    : formatCurrency(transaction.amount)
                  }
                </p>
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-1">Current User Balance</p>
                <p className="text-green-400 font-bold text-lg">{formatCurrency(userBalance)}</p>
              </div>
            </div>

            {/* Transaction ID (for deposits) */}
            {transaction.txId && (
              <div>
                <p className="text-gray-400 text-sm mb-1">Transaction ID</p>
                <p className="text-white font-mono text-sm bg-[#0a0a1a] p-3 rounded-lg break-all">
                  {transaction.txId}
                </p>
              </div>
            )}

            {/* Network (for deposits) */}
            {transaction.network && (
              <div>
                <p className="text-gray-400 text-sm mb-1">Network</p>
                <p className="text-white">{transaction.networkName || transaction.network}</p>
              </div>
            )}

            {/* Withdrawal Details */}
            {transaction.withdrawalDetails && (
              <div>
                <p className="text-gray-400 text-sm mb-2">Withdrawal Details</p>
                <div className="bg-[#0a0a1a] p-4 rounded-lg space-y-2">
                  <p className="text-white"><span className="text-gray-400">Account:</span> {transaction.withdrawalDetails.accountName}</p>
                  <p className="text-white"><span className="text-gray-400">Method:</span> {transaction.withdrawalDetails.method}</p>
                  {transaction.withdrawalDetails.upiId && (
                    <p className="text-white"><span className="text-gray-400">UPI ID:</span> {transaction.withdrawalDetails.upiId}</p>
                  )}
                  {transaction.withdrawalDetails.bankName && (
                    <>
                      <p className="text-white"><span className="text-gray-400">Bank:</span> {transaction.withdrawalDetails.bankName}</p>
                      <p className="text-white"><span className="text-gray-400">Account:</span> {transaction.withdrawalDetails.accountNumber}</p>
                      <p className="text-white"><span className="text-gray-400">IFSC:</span> {transaction.withdrawalDetails.ifscCode}</p>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Screenshot (for deposits) */}
            {transaction.screenshotURL && (
              <div>
                <p className="text-gray-400 text-sm mb-2">Payment Screenshot</p>
                <div className="relative">
                  <img 
                    src={transaction.screenshotURL} 
                    alt="Payment Screenshot" 
                    className="w-full max-h-64 object-contain rounded-lg bg-[#0a0a1a] cursor-pointer"
                    onClick={() => setImageModal(transaction.screenshotURL)}
                  />
                  <button
                    onClick={() => setImageModal(transaction.screenshotURL)}
                    className="absolute top-2 right-2 bg-black/50 text-white p-2 rounded-lg hover:bg-black/70 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Timestamp */}
            <div>
              <p className="text-gray-400 text-sm mb-1">Timestamp</p>
              <p className="text-white">{formatDate(transaction.timestamp)}</p>
            </div>

            {/* Action Buttons */}
            {transaction.status?.toLowerCase() === 'pending' && (
              <div className="flex gap-3 pt-4 border-t border-gray-800">
                <button
                  onClick={() => handleApprove(transaction)}
                  disabled={actionLoading === transaction.id}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-xl transition-colors disabled:opacity-50"
                >
                  {actionLoading === transaction.id ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle className="w-4 h-4" />
                  )}
                  Approve
                </button>
                <button
                  onClick={() => handleReject(transaction)}
                  disabled={actionLoading === transaction.id}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-xl transition-colors disabled:opacity-50"
                >
                  {actionLoading === transaction.id ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <XCircle className="w-4 h-4" />
                  )}
                  Reject
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    );
  };

  // User Impersonate View
  const UserImpersonateView = ({ userObj, onClose }) => {
    const userTransactions = transactions.filter(t => t.userId === userObj.userId || t.uid === userObj.id);
    
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-[#0a0a1a] border border-gray-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-6 border-b border-gray-800 flex items-center justify-between sticky top-0 bg-[#0a0a1a] z-10">
            <div className="flex items-center gap-3">
              <button onClick={onClose} className="text-gray-400 hover:text-white">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h2 className="text-xl font-bold text-white">User View: {userObj.name || userObj.email}</h2>
                <p className="text-gray-400 text-sm">{userObj.userId}</p>
              </div>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-white">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* User Info Card */}
            <div className="bg-[#12122a] border border-gray-800 rounded-xl p-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-gray-400 text-sm">Email</p>
                  <p className="text-white font-medium">{userObj.email}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">User ID</p>
                  <p className="text-white font-mono">{userObj.userId}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Balance</p>
                  <p className="text-green-400 font-bold text-xl">{formatCurrency(userObj.balance)}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Joined</p>
                  <p className="text-white">{formatDate(userObj.createdAt)}</p>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <TrendingUp className="w-8 h-8 text-green-400" />
                  <div>
                    <p className="text-gray-400 text-sm">Total Deposits</p>
                    <p className="text-white font-bold text-lg">
                      {userTransactions.filter(t => t.type === 'deposit').length}
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <TrendingDown className="w-8 h-8 text-red-400" />
                  <div>
                    <p className="text-gray-400 text-sm">Total Withdrawals</p>
                    <p className="text-white font-bold text-lg">
                      {userTransactions.filter(t => t.type === 'withdrawal').length}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* User Transactions */}
            <div>
              <h3 className="text-white font-semibold mb-4">Transaction History</h3>
              <div className="bg-[#12122a] border border-gray-800 rounded-xl overflow-hidden">
                {userTransactions.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No transactions found</p>
                ) : (
                  <div className="divide-y divide-gray-800">
                    {userTransactions.map(txn => (
                      <div 
                        key={txn.id} 
                        className="p-4 hover:bg-[#1a1a3a] cursor-pointer transition-colors"
                        onClick={() => {
                          setSelectedUser(null);
                          setSelectedTransaction(txn);
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {txn.type === 'deposit' ? (
                              <div className="p-2 bg-green-500/20 rounded-lg">
                                <TrendingUp className="w-4 h-4 text-green-400" />
                              </div>
                            ) : (
                              <div className="p-2 bg-red-500/20 rounded-lg">
                                <TrendingDown className="w-4 h-4 text-red-400" />
                              </div>
                            )}
                            <div>
                              <p className="text-white font-medium capitalize">{txn.type}</p>
                              <p className="text-gray-400 text-sm">{formatDate(txn.timestamp)}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-white font-bold">{formatCurrency(txn.amount)}</p>
                            {getStatusBadge(txn.status)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    );
  };

  // Image Modal
  const ImageModal = ({ src, onClose }) => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/90 z-[60] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <button 
        onClick={onClose}
        className="absolute top-4 right-4 text-white bg-black/50 p-2 rounded-full hover:bg-black/70"
      >
        <X className="w-6 h-6" />
      </button>
      <img src={src} alt="Full Screenshot" className="max-w-full max-h-full object-contain" />
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-[#0a0a1a] pt-20 pb-24 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between flex-wrap gap-4">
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

        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="mb-6"
        >
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by email or userId..."
              className="w-full bg-[#12122a] border border-gray-800 rounded-xl pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
              data-testid="admin-search-input"
            />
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
                    <th className="text-center text-gray-400 font-medium px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center text-gray-500 py-12">
                        No users found
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((userObj) => (
                      <tr key={userObj.id} className="border-b border-gray-800/50 hover:bg-[#1a1a3a] transition-colors">
                        <td className="px-6 py-4">
                          <span className="text-white">{userObj.email || 'N/A'}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-gray-400 font-mono text-sm">{userObj.userId || userObj.id}</span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="text-green-400 font-medium">{formatCurrency(userObj.balance)}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-gray-400 text-sm">{formatDate(userObj.createdAt)}</span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => setSelectedUser(userObj)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg transition-colors mx-auto"
                            data-testid={`view-user-${userObj.id}`}
                          >
                            <Eye className="w-3 h-3" />
                            View
                          </button>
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
                    <th className="text-left text-gray-400 font-medium px-6 py-4">User</th>
                    <th className="text-left text-gray-400 font-medium px-6 py-4">Type</th>
                    <th className="text-right text-gray-400 font-medium px-6 py-4">Amount</th>
                    <th className="text-left text-gray-400 font-medium px-6 py-4">Status</th>
                    <th className="text-left text-gray-400 font-medium px-6 py-4">Timestamp</th>
                    <th className="text-center text-gray-400 font-medium px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center text-gray-500 py-12">
                        No transactions found
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions.map((transaction) => (
                      <tr 
                        key={transaction.id} 
                        className="border-b border-gray-800/50 hover:bg-[#1a1a3a] transition-colors cursor-pointer"
                        onClick={() => setSelectedTransaction(transaction)}
                      >
                        <td className="px-6 py-4">
                          <div>
                            <p className="text-white text-sm">{transaction.email || 'N/A'}</p>
                            <p className="text-gray-500 font-mono text-xs">{transaction.userId}</p>
                          </div>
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
                        <td className="px-6 py-4 text-center" onClick={e => e.stopPropagation()}>
                          <button
                            onClick={() => setSelectedTransaction(transaction)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg transition-colors mx-auto"
                          >
                            <Eye className="w-3 h-3" />
                            Details
                          </button>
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

      {/* Modals */}
      <AnimatePresence>
        {selectedTransaction && (
          <TransactionDetailModal 
            transaction={selectedTransaction} 
            onClose={() => setSelectedTransaction(null)} 
          />
        )}
        {selectedUser && (
          <UserImpersonateView 
            userObj={selectedUser} 
            onClose={() => setSelectedUser(null)} 
          />
        )}
        {imageModal && (
          <ImageModal src={imageModal} onClose={() => setImageModal(null)} />
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminPanel;
