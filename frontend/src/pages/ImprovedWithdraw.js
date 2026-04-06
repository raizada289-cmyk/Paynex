import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Plus, CheckCircle, Info, Shield } from 'lucide-react';
import { getUser, getAccounts, addAccount, addWithdrawal, getBalance } from '../utils/storage';
import { useToast } from '../components/ToastProvider';

const ImprovedWithdraw = () => {
  const navigate = useNavigate();
  const user = getUser();
  const toast = useToast();
  const [accounts, setAccounts] = useState([]);
  const [showAddAccount, setShowAddAccount] = useState(false);
  const [accountType, setAccountType] = useState('upi');
  const [formData, setFormData] = useState({
    name: '',
    bankName: '',
    accountNumber: '',
    ifsc: '',
    upiId: ''
  });
  const [withdrawalData, setWithdrawalData] = useState({
    accountId: '',
    amount: '',
    method: 'UPI'
  });
  const [showSuccess, setShowSuccess] = useState(false);
  const balance = getBalance();

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else {
      setAccounts(getAccounts());
    }
  }, [user, navigate]);

  if (!user) return null;

  const handleAddAccount = (e) => {
    e.preventDefault();
    const newAccount = addAccount({
      type: accountType,
      ...formData
    });
    setAccounts([...accounts, newAccount]);
    setShowAddAccount(false);
    setFormData({ name: '', bankName: '', accountNumber: '', ifsc: '', upiId: '' });
    toast.success('Account added successfully!');
  };

  const handleWithdrawal = (e) => {
    e.preventDefault();
    const amount = parseFloat(withdrawalData.amount);
    
    if (amount > balance) {
      toast.error('Insufficient balance!');
      return;
    }
    
    addWithdrawal(withdrawalData);
    toast.success('Withdrawal request submitted successfully!');
    setShowSuccess(true);
    setTimeout(() => {
      navigate('/dashboard');
    }, 3000);
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-md w-full text-center"
        >
          <div className="bg-green-500/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="text-green-500" size={48} />
          </div>
          <h2 className="text-2xl font-bold text-white mb-4">Withdrawal Request Submitted</h2>
          <p className="text-slate-300">Your request is being processed.</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate('/dashboard')}
          className="text-slate-400 hover:text-white mb-6 transition-colors"
        >
          ← Back to Dashboard
        </button>

        <h1 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: 'Outfit, sans-serif' }}>
          Withdraw INR
        </h1>
        <div className="flex items-center gap-2 mb-8">
          <Shield className="text-green-400" size={20} />
          <p className="text-slate-400">Fast & Secure Transfers</p>
        </div>

        <div className="mb-8">
          <p className="text-slate-300 mb-2">
            Available Balance:{' '}
            <span className="text-white font-bold text-xl" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              ₹{balance.toLocaleString('en-IN')}
            </span>
          </p>
        </div>

        {/* Withdrawal Rules */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Info className="text-blue-400" size={16} />
              <span className="text-blue-300 font-semibold text-sm">Above 300 USDT</span>
            </div>
            <div className="text-slate-300 text-xs space-y-1">
              <div>• 24/7 Available</div>
              <div>• UPI & IMPS</div>
            </div>
          </div>

          <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Info className="text-orange-400" size={16} />
              <span className="text-orange-300 font-semibold text-sm">Below 300 USDT</span>
            </div>
            <div className="text-slate-300 text-xs space-y-1">
              <div>• 10am - 10pm</div>
              <div>• UPI Only</div>
            </div>
          </div>

          <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Info className="text-purple-400" size={16} />
              <span className="text-purple-300 font-semibold text-sm">CDM</span>
            </div>
            <div className="text-slate-300 text-xs space-y-1">
              <div>• Minimum 500 USDT</div>
              <div>• All times</div>
            </div>
          </div>
        </div>

        {/* Saved Accounts */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">Saved Accounts</h3>
            <button
              onClick={() => setShowAddAccount(!showAddAccount)}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors"
            >
              <Plus size={18} />
              Add Account
            </button>
          </div>

          {accounts.length === 0 && !showAddAccount && (
            <p className="text-slate-400 text-center py-8">No saved accounts. Add one to get started.</p>
          )}

          {accounts.length > 0 && (
            <div className="space-y-3">
              {accounts.map((account) => (
                <div
                  key={account.id}
                  className="bg-slate-950 border border-slate-800 rounded-lg p-4"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-white font-medium">{account.name}</p>
                      {account.bankName && (
                        <p className="text-slate-400 text-sm mt-1">Bank: {account.bankName}</p>
                      )}
                      <p className="text-slate-400 text-sm mt-1">
                        {account.type === 'upi' ? account.upiId : `${account.accountNumber} - ${account.ifsc}`}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      account.type === 'upi' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'
                    }`}>
                      {account.type.toUpperCase()}
                    </span>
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
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="upi"
                        checked={accountType === 'upi'}
                        onChange={(e) => setAccountType(e.target.value)}
                        className="mr-2"
                      />
                      <span className="text-slate-300">UPI</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="bank"
                        checked={accountType === 'bank'}
                        onChange={(e) => setAccountType(e.target.value)}
                        className="mr-2"
                      />
                      <span className="text-slate-300">Bank Account</span>
                    </label>
                  </div>
                </div>

                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Account Holder Name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />

                  {accountType === 'upi' ? (
                    <input
                      type="text"
                      placeholder="UPI ID (e.g., name@upi)"
                      value={formData.upiId}
                      onChange={(e) => setFormData({ ...formData, upiId: e.target.value })}
                      required
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                    />
                  ) : (
                    <>
                      <input
                        type="text"
                        placeholder="Bank Name"
                        value={formData.bankName}
                        onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                        required
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                      />
                      <input
                        type="text"
                        placeholder="Account Number"
                        value={formData.accountNumber}
                        onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                        required
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                      />
                      <input
                        type="text"
                        placeholder="IFSC Code"
                        value={formData.ifsc}
                        onChange={(e) => setFormData({ ...formData, ifsc: e.target.value })}
                        required
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                      />
                    </>
                  )}

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg transition-colors"
                    >
                      Save Account
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddAccount(false)}
                      className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        {/* Withdrawal Form */}
        {accounts.length > 0 && (
          <form onSubmit={handleWithdrawal} className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h3 className="text-white font-semibold mb-4">Withdraw Funds</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-slate-300 mb-2 text-sm font-medium">Select Account</label>
                <select
                  value={withdrawalData.accountId}
                  onChange={(e) => setWithdrawalData({ ...withdrawalData, accountId: e.target.value })}
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="">Choose an account</option>
                  {accounts.map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.name} - {account.type === 'upi' ? account.upiId : account.bankName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 mb-2 text-sm font-medium">Amount (INR)</label>
                <input
                  type="number"
                  value={withdrawalData.amount}
                  onChange={(e) => setWithdrawalData({ ...withdrawalData, amount: e.target.value })}
                  required
                  placeholder="Enter amount"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-2 text-sm font-medium">Method</label>
                <select
                  value={withdrawalData.method}
                  onChange={(e) => setWithdrawalData({ ...withdrawalData, method: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="UPI">UPI</option>
                  <option value="IMPS">IMPS</option>
                  <option value="CDM">CDM</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white py-4 rounded-lg font-bold text-lg transition-all shadow-lg"
              >
                Submit Withdrawal
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ImprovedWithdraw;