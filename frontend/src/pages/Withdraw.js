import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, CheckCircle } from 'lucide-react';
import { getUser, getAccounts, addAccount, getWithdrawals, addWithdrawal, getBalance } from '../utils/storage';
import { useToast } from '../components/ToastProvider';

const Withdraw = () => {
  const navigate = useNavigate();
  const user = getUser();
  const toast = useToast();
  const [accounts, setAccounts] = useState([]);
  const [showAddAccount, setShowAddAccount] = useState(false);
  const [accountType, setAccountType] = useState('upi');
  const [formData, setFormData] = useState({
    name: '',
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
    setFormData({ name: '', accountNumber: '', ifsc: '', upiId: '' });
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
      <div className="min-h-screen flex items-center justify-center px-4" data-testid="withdraw-success">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-md w-full text-center"
        >
          <div className="bg-green-500/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="text-green-500" size={48} />
          </div>
          <h2 className="text-2xl font-bold text-white mb-4" data-testid="success-heading">
            Withdrawal Request Submitted
          </h2>
          <p className="text-slate-300">
            Your withdrawal is being processed. Status: Pending
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8" data-testid="withdraw-page">
      <div className="max-w-4xl mx-auto">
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
            className="text-3xl font-bold text-white mb-2"
            style={{ fontFamily: 'Outfit, sans-serif' }}
            data-testid="withdraw-heading"
          >
            Withdraw INR
          </h1>
          <p className="text-slate-400 mb-8">
            Available Balance:{' '}
            <span className="text-white font-semibold" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              ₹{balance.toLocaleString('en-IN')}
            </span>
          </p>

          {/* Saved Accounts */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-semibold">Saved Accounts</h3>
              <button
                onClick={() => setShowAddAccount(!showAddAccount)}
                data-testid="add-account-button"
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors"
              >
                <Plus size={18} />
                Add Account
              </button>
            </div>

            {accounts.length === 0 && !showAddAccount && (
              <p className="text-slate-400 text-center py-8" data-testid="no-accounts-message">
                No saved accounts. Add one to get started.
              </p>
            )}

            {accounts.length > 0 && (
              <div className="space-y-3" data-testid="accounts-list">
                {accounts.map((account) => (
                  <div
                    key={account.id}
                    className="bg-slate-950 border border-slate-800 rounded-lg p-4 flex justify-between items-center"
                    data-testid={`account-item-${account.id}`}
                  >
                    <div>
                      <p className="text-white font-medium">{account.name}</p>
                      <p className="text-slate-400 text-sm">
                        {account.type === 'upi' ? account.upiId : `${account.accountNumber} - ${account.ifsc}`}
                      </p>
                      <span className="inline-block mt-1 bg-blue-500/20 text-blue-400 text-xs px-2 py-1 rounded">
                        {account.type.toUpperCase()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add Account Form */}
            {showAddAccount && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                onSubmit={handleAddAccount}
                className="mt-4 bg-slate-950 border border-slate-800 rounded-lg p-4"
                data-testid="add-account-form"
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
                        data-testid="account-type-upi"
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
                        data-testid="account-type-bank"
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
                    data-testid="account-name-input"
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />

                  {accountType === 'upi' ? (
                    <input
                      type="text"
                      placeholder="UPI ID (e.g., name@upi)"
                      value={formData.upiId}
                      onChange={(e) => setFormData({ ...formData, upiId: e.target.value })}
                      required
                      data-testid="upi-id-input"
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                    />
                  ) : (
                    <>
                      <input
                        type="text"
                        placeholder="Account Number"
                        value={formData.accountNumber}
                        onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                        required
                        data-testid="account-number-input"
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                      />
                      <input
                        type="text"
                        placeholder="IFSC Code"
                        value={formData.ifsc}
                        onChange={(e) => setFormData({ ...formData, ifsc: e.target.value })}
                        required
                        data-testid="ifsc-input"
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                      />
                    </>
                  )}

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      data-testid="save-account-button"
                      className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg transition-colors"
                    >
                      Save Account
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddAccount(false)}
                      data-testid="cancel-account-button"
                      className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </motion.form>
            )}
          </div>

          {/* Withdrawal Form */}
          {accounts.length > 0 && (
            <form onSubmit={handleWithdrawal} className="bg-slate-900 border border-slate-800 rounded-xl p-6" data-testid="withdraw-form">
              <h3 className="text-white font-semibold mb-4">Withdraw Funds</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-slate-300 mb-2 text-sm font-medium">Select Account</label>
                  <select
                    value={withdrawalData.accountId}
                    onChange={(e) => setWithdrawalData({ ...withdrawalData, accountId: e.target.value })}
                    required
                    data-testid="withdraw-account-select"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="">Choose an account</option>
                    {accounts.map((account) => (
                      <option key={account.id} value={account.id}>
                        {account.name} - {account.type === 'upi' ? account.upiId : account.accountNumber}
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
                    data-testid="withdraw-amount-input"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 mb-2 text-sm font-medium">Method</label>
                  <select
                    value={withdrawalData.method}
                    onChange={(e) => setWithdrawalData({ ...withdrawalData, method: e.target.value })}
                    data-testid="withdraw-method-select"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="UPI">UPI</option>
                    <option value="CDM">CDM</option>
                  </select>
                </div>

                <button
                  type="submit"
                  data-testid="withdraw-submit-button"
                  className="w-full bg-green-500 hover:bg-green-600 text-white py-3 rounded-lg font-semibold transition-all"
                >
                  Submit Withdrawal
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Withdraw;