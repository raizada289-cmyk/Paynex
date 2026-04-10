import React, { useState } from 'react';
import { db } from '../lib/firebase';
import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../utils/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Database, Users, ArrowLeftRight, CheckCircle, Loader2, AlertCircle } from 'lucide-react';

const ADMIN_EMAIL = "raizada289@gmail.com";

// Sample users data
const sampleUsers = [
  { id: 'user1', email: 'john@example.com', name: 'John Doe', userId: 'PX10001', balance: 5000 },
  { id: 'user2', email: 'jane@example.com', name: 'Jane Smith', userId: 'PX10002', balance: 12500 },
  { id: 'user3', email: 'mike@example.com', name: 'Mike Wilson', userId: 'PX10003', balance: 3200 },
  { id: 'user4', email: 'sarah@example.com', name: 'Sarah Johnson', userId: 'PX10004', balance: 8750 },
  { id: 'user5', email: 'alex@example.com', name: 'Alex Brown', userId: 'PX10005', balance: 0 },
];

// Sample transactions data
const sampleTransactions = [
  { id: 'txn1', userId: 'PX10001', email: 'john@example.com', type: 'deposit', amount: 50, inrAmount: 5300, status: 'completed', txId: 'TXN123ABC456DEF', network: 'trc20', networkName: 'USDT (TRC20)' },
  { id: 'txn2', userId: 'PX10002', email: 'jane@example.com', type: 'deposit', amount: 150, inrAmount: 15900, status: 'completed', txId: 'TXN456DEF789GHI', network: 'erc20', networkName: 'USDT (ERC20)' },
  { id: 'txn3', userId: 'PX10002', email: 'jane@example.com', type: 'withdrawal', amount: 2500, status: 'completed', withdrawalDetails: { accountName: 'Jane UPI', method: 'UPI', upiId: 'jane@upi' } },
  { id: 'txn4', userId: 'PX10003', email: 'mike@example.com', type: 'deposit', amount: 30, inrAmount: 3180, status: 'pending', txId: 'TXN789GHI012JKL', network: 'bep20', networkName: 'USDT (BEP20)' },
  { id: 'txn5', userId: 'PX10004', email: 'sarah@example.com', type: 'deposit', amount: 100, inrAmount: 10600, status: 'pending', txId: 'TXN012JKL345MNO', network: 'trc20', networkName: 'USDT (TRC20)' },
  { id: 'txn6', userId: 'PX10004', email: 'sarah@example.com', type: 'withdrawal', amount: 1250, status: 'pending', withdrawalDetails: { accountName: 'Sarah Bank', method: 'IMPS', bankName: 'HDFC Bank', accountNumber: '1234567890', ifscCode: 'HDFC0001234' } },
  { id: 'txn7', userId: 'PX10005', email: 'alex@example.com', type: 'deposit', amount: 75, inrAmount: 7950, status: 'pending', txId: 'TXN345MNO678PQR', network: 'sol', networkName: 'USDT (SOL)' },
  { id: 'txn8', userId: 'PX10001', email: 'john@example.com', type: 'withdrawal', amount: 2000, status: 'rejected', withdrawalDetails: { accountName: 'John UPI', method: 'UPI', upiId: 'john@upi' } },
];

const SeedData = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ users: null, transactions: null });
  const [error, setError] = useState(null);

  // Check admin access
  if (!user || user.email !== ADMIN_EMAIL) {
    navigate('/', { replace: true });
    return null;
  }

  const seedUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      for (const userData of sampleUsers) {
        await setDoc(doc(db, 'users', userData.id), {
          ...userData,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
      setStatus(prev => ({ ...prev, users: 'success' }));
    } catch (err) {
      console.error('Error seeding users:', err);
      setError(`Users: ${err.message}`);
      setStatus(prev => ({ ...prev, users: 'error' }));
    }
    setLoading(false);
  };

  const seedTransactions = async () => {
    setLoading(true);
    setError(null);
    try {
      for (const txn of sampleTransactions) {
        await setDoc(doc(db, 'transactions', txn.id), {
          ...txn,
          timestamp: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
      setStatus(prev => ({ ...prev, transactions: 'success' }));
    } catch (err) {
      console.error('Error seeding transactions:', err);
      setError(`Transactions: ${err.message}`);
      setStatus(prev => ({ ...prev, transactions: 'error' }));
    }
    setLoading(false);
  };

  const seedAll = async () => {
    setLoading(true);
    setError(null);
    try {
      // Seed users
      for (const userData of sampleUsers) {
        await setDoc(doc(db, 'users', userData.id), {
          ...userData,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
      setStatus(prev => ({ ...prev, users: 'success' }));

      // Seed transactions
      for (const txn of sampleTransactions) {
        await setDoc(doc(db, 'transactions', txn.id), {
          ...txn,
          timestamp: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
      setStatus(prev => ({ ...prev, transactions: 'success' }));
    } catch (err) {
      console.error('Error seeding data:', err);
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0a1a] pt-20 pb-24 px-4">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <Database className="w-8 h-8 text-green-500" />
            <h1 className="text-3xl font-bold text-white">Seed Firestore Data</h1>
          </div>
          <p className="text-gray-400">Add sample users and transactions to Firestore</p>
        </motion.div>

        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-xl"
          >
            <div className="flex items-center gap-2 text-red-400">
              <AlertCircle className="w-5 h-5" />
              <span className="font-medium">Error:</span>
            </div>
            <p className="mt-2 text-red-300 text-sm">{error}</p>
            <p className="mt-2 text-red-300 text-xs">
              Make sure Firestore rules are configured. Go to Firebase Console → Firestore → Rules
            </p>
          </motion.div>
        )}

        <div className="space-y-4">
          {/* Seed Users */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-[#12122a] border border-gray-800 rounded-xl p-6"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500/20 rounded-lg">
                  <Users className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h3 className="text-white font-medium">Sample Users</h3>
                  <p className="text-gray-400 text-sm">{sampleUsers.length} users will be added</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {status.users === 'success' && (
                  <CheckCircle className="w-5 h-5 text-green-400" />
                )}
                <button
                  onClick={seedUsers}
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Seed Users'}
                </button>
              </div>
            </div>
          </motion.div>

          {/* Seed Transactions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-[#12122a] border border-gray-800 rounded-xl p-6"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-500/20 rounded-lg">
                  <ArrowLeftRight className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <h3 className="text-white font-medium">Sample Transactions</h3>
                  <p className="text-gray-400 text-sm">{sampleTransactions.length} transactions (4 pending)</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {status.transactions === 'success' && (
                  <CheckCircle className="w-5 h-5 text-green-400" />
                )}
                <button
                  onClick={seedTransactions}
                  disabled={loading}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Seed Transactions'}
                </button>
              </div>
            </div>
          </motion.div>

          {/* Seed All */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-r from-green-600/20 to-blue-600/20 border border-green-500/30 rounded-xl p-6"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-500/20 rounded-lg">
                  <Database className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <h3 className="text-white font-medium">Seed All Data</h3>
                  <p className="text-gray-400 text-sm">Add all users and transactions at once</p>
                </div>
              </div>
              <button
                onClick={seedAll}
                disabled={loading}
                className="px-6 py-2.5 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white rounded-lg font-medium transition-all disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Seed All'}
              </button>
            </div>
          </motion.div>

          {/* Back to Admin */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-center pt-4"
          >
            <button
              onClick={() => navigate('/admin')}
              className="text-blue-400 hover:text-blue-300 font-medium transition-colors"
            >
              ← Back to Admin Panel
            </button>
          </motion.div>
        </div>

        {/* Instructions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl"
        >
          <h4 className="text-yellow-400 font-medium mb-2">⚠️ Before seeding data:</h4>
          <ol className="text-yellow-200/80 text-sm space-y-1 list-decimal list-inside">
            <li>Go to Firebase Console → Firestore Database → Rules</li>
            <li>Replace the rules with:
              <pre className="mt-2 p-2 bg-black/30 rounded text-xs overflow-x-auto">
{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}`}
              </pre>
            </li>
            <li>Click "Publish" to save the rules</li>
            <li>Come back here and click "Seed All"</li>
          </ol>
        </motion.div>
      </div>
    </div>
  );
};

export default SeedData;
