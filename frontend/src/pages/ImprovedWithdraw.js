import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Info, Shield, Loader2, AlertCircle } from 'lucide-react';
import { useToast } from '../components/ToastProvider';
import { useAuth } from '../utils/AuthContext';
import { submitWithdrawal, checkBalance } from '../services/withdrawalService';
import { getUserAccounts } from '../services/firebaseService';
import { getRate, WITHDRAWAL_MIN_INR } from '../utils/currency';

const ImprovedWithdraw = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();
  const [accounts, setAccounts] = useState([]);
  const [withdrawalData, setWithdrawalData] = useState({
    accountId: '',
    amount: '',
    method: 'UPI'
  });
  const [showSuccess, setShowSuccess] = useState(false);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const method = withdrawalData.method;
  const minInr = WITHDRAWAL_MIN_INR[method] || 0;
  const rate = getRate(method);
  const amountNum = parseFloat(withdrawalData.amount);
  const belowMin = withdrawalData.amount !== '' && !isNaN(amountNum) && amountNum < minInr;

  // Fetch balance from Firestore (USDT)
  useEffect(() => {
    const fetchBalance = async () => {
      if (!user?.uid) {
        setLoading(false);
        return;
      }
      try {
        const result = await checkBalance(user.uid);
        if (result.success) {
          setBalance(result.balanceUsdt || 0); // Balance is in USDT
        }
      } catch (error) {
        console.error('Error fetching balance:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchBalance();
  }, [user]);

  useEffect(() => {
    if (!user?.uid) return;
    getUserAccounts(user.uid).then(result => {
      if (result.success) setAccounts(result.accounts);
    });
  }, [user]);

  if (!user) return null;

  const getSelectedAccount = () => {
    return accounts.find(a => a.id === withdrawalData.accountId);
  };

  const handleWithdrawal = async (e) => {
    e.preventDefault();
    // User enters amount in INR
    const amountInr = parseFloat(withdrawalData.amount);

    if (amountInr <= 0 || isNaN(amountInr)) {
      toast.error('Please enter a valid amount!');
      return;
    }

    // Enforce per-method minimum withdrawal (INR)
    if (amountInr < minInr) {
      toast.error(`Minimum withdrawal for this method is ₹${minInr}`);
      return;
    }

    // Convert INR to USDT using the selected method's rate
    const amountUsdt = parseFloat((amountInr / rate).toFixed(4));

    // Validate against USDT balance
    if (amountUsdt > balance) {
      const maxInr = parseFloat((balance * rate).toFixed(2));
      toast.error(`Insufficient balance. Maximum available: ${balance.toFixed(2)} USDT (≈ ₹${maxInr.toLocaleString('en-IN')})`);
      return;
    }

    const selectedAccount = getSelectedAccount();
    if (!selectedAccount) {
      toast.error('Please select an account!');
      return;
    }

    setSubmitting(true);

    try {
      // Build withdrawal details object
      const withdrawalDetails = {
        accountName: selectedAccount.name,
        method: withdrawalData.method,
        ...(selectedAccount.type === 'upi'
          ? { upiId: selectedAccount.upiId }
          : {
              bankName: selectedAccount.bankName,
              accountNumber: selectedAccount.accountNumber,
              ifscCode: selectedAccount.ifscCode || selectedAccount.ifsc
            }
        )
      };

      // Submit withdrawal — store both amountUsdt and amountInr
      const result = await submitWithdrawal(user.uid, {
        amountUsdt: amountUsdt,
        amountInr: amountInr,
        amount: amountInr, // Keep for backward compatibility
        withdrawalDetails: withdrawalDetails
      });

      if (!result.success) {
        throw new Error(result.error || 'Failed to submit withdrawal');
      }

      toast.success('Withdrawal request submitted successfully!');
      setShowSuccess(true);
      setTimeout(() => {
        navigate('/');
      }, 3000);
    } catch (error) {
      console.error('Error submitting withdrawal:', error);
      toast.error(error.message || 'Failed to submit withdrawal. Please try again.');
    } finally {
      setSubmitting(false);
    }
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
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8" data-testid="withdraw-page">
      <div className="max-w-4xl mx-auto">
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
            {loading ? (
              <span className="text-slate-400">Loading...</span>
            ) : (
              <span className="text-white font-bold text-xl" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                {balance.toFixed(2)} USDT
              </span>
            )}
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
              <div>24/7 Available</div>
              <div>UPI & IMPS</div>
            </div>
          </div>

          <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Info className="text-orange-400" size={16} />
              <span className="text-orange-300 font-semibold text-sm">Below 300 USDT</span>
            </div>
            <div className="text-slate-300 text-xs space-y-1">
              <div>10am - 10pm</div>
              <div>UPI Only</div>
            </div>
          </div>

          <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Info className="text-purple-400" size={16} />
              <span className="text-purple-300 font-semibold text-sm">CDM</span>
            </div>
            <div className="text-slate-300 text-xs space-y-1">
              <div>Minimum 500 USDT</div>
              <div>All times</div>
            </div>
          </div>
        </div>

        {/* Withdrawal Form */}
        {accounts.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center">
            <p className="text-slate-400 mb-4">No saved accounts found. Please add an account in your Profile first.</p>
            <button
              onClick={() => navigate('/profile')}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg transition-colors"
              data-testid="withdraw-go-to-profile"
            >
              Go to Profile
            </button>
          </div>
        ) : (
          <form onSubmit={handleWithdrawal} className="bg-slate-900 border border-slate-800 rounded-xl p-6" data-testid="withdraw-form">
            <h3 className="text-white font-semibold mb-4">Withdraw Funds</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-slate-300 mb-2 text-sm font-medium">Select Account</label>
                <select
                  value={withdrawalData.accountId}
                  onChange={(e) => setWithdrawalData({ ...withdrawalData, accountId: e.target.value })}
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
                  data-testid="withdraw-select-account"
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
                  onWheel={(e) => e.target.blur()}
                  required
                  placeholder="Enter amount in INR"
                  className={`w-full bg-slate-950 border rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none transition-all ${
                    belowMin
                      ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500'
                      : 'border-slate-800 focus:border-blue-500'
                  }`}
                  data-testid="withdraw-amount-input"
                />
                {belowMin ? (
                  <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1" data-testid="withdraw-min-error">
                    <AlertCircle size={12} /> Minimum withdrawal for this method is ₹{minInr}
                  </p>
                ) : (
                  <p className="text-slate-500 text-xs mt-1.5">
                    Minimum for {method}: ₹{minInr.toLocaleString('en-IN')} · Rate ₹{rate}/USDT
                  </p>
                )}
              </div>

              <div>
                <label className="block text-slate-300 mb-2 text-sm font-medium">Method</label>
                <select
                  value={withdrawalData.method}
                  onChange={(e) => setWithdrawalData({ ...withdrawalData, method: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
                  data-testid="withdraw-method-select"
                >
                  <option value="UPI">UPI</option>
                  <option value="IMPS">IMPS</option>
                  <option value="CDM">CDM</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={submitting || belowMin}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white py-4 rounded-lg font-bold text-lg transition-all shadow-lg flex items-center justify-center gap-2"
                data-testid="withdraw-submit-button"
              >
                {submitting ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Submit Withdrawal'
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ImprovedWithdraw;
